import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { normalizePaymentWebhook } from '@/lib/payments/adapter';
import type { EntitlementFlag } from '@/lib/schemas/webhook';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

function safeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function verifyWebhookAuth(request: NextRequest, rawBody: string): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return false;
  }

  // 1. Direct shared-secret header verification
  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : null;

  const directCandidates = [
    request.headers.get('x-webhook-secret'),
    request.headers.get('x-hubla-token'),
    request.headers.get('x-cartpanda-token'),
    request.headers.get('x-kiwify-token'),
    bearerToken,
  ].filter((v): v is string => Boolean(v && v.trim()));

  for (const candidate of directCandidates) {
    if (safeEquals(candidate.trim(), secret)) {
      return true;
    }
  }

  // 2. HMAC-SHA256 signature verification over raw body
  const signatureCandidates = [
    request.headers.get('x-webhook-signature'),
    request.headers.get('x-kiwify-signature'),
    request.headers.get('x-hubla-signature'),
    request.headers.get('x-cartpanda-signature'),
    request.headers.get('x-signature'),
  ].filter((v): v is string => Boolean(v && v.trim()));

  if (signatureCandidates.length > 0) {
    const expectedHex = createHmac('sha256', secret)
      .update(rawBody, 'utf8')
      .digest('hex');

    for (const rawSig of signatureCandidates) {
      const cleaned = rawSig.trim().replace(/^sha256=/i, '');
      if (safeEquals(cleaned.toLowerCase(), expectedHex.toLowerCase())) {
        return true;
      }
    }
  }

  return false;
}

async function findUserIdByEmail(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  email: string,
): Promise<string | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const { data: profile } = await admin
    .from('profiles')
    .select('id')
    .ilike('email', normalizedEmail)
    .maybeSingle<{ id: string }>();

  if (profile?.id) {
    return profile.id;
  }

  // Fallback lookup in Supabase Auth users list
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error || !data?.users?.length) {
      break;
    }

    const match = data.users.find(
      (u) => u.email?.toLowerCase() === normalizedEmail,
    );
    if (match?.id) {
      return match.id;
    }

    if (data.users.length < 200) {
      break;
    }
  }

  return null;
}

async function findOrCreateAuthUser(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  params: { email: string; fullName?: string; phone?: string },
): Promise<string> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const existingId = await findUserIdByEmail(admin, normalizedEmail);
  if (existingId) {
    return existingId;
  }

  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: normalizedEmail,
      email_confirm: true,
      user_metadata: {
        full_name: params.fullName ?? null,
        phone: params.phone ?? null,
      },
    });

  if (createError || !created.user?.id) {
    // Handle race condition if user was created concurrently
    const retryId = await findUserIdByEmail(admin, normalizedEmail);
    if (retryId) {
      return retryId;
    }
    throw new Error(
      createError?.message ?? 'Falha ao criar usuário no Supabase Auth.',
    );
  }

  return created.user.id;
}

async function updateEntitlementFlag(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  userId: string,
  flag: EntitlementFlag,
  value: boolean,
): Promise<void> {
  const { data: existing } = await admin
    .from('entitlements')
    .select('has_core, has_bump_toys, has_upsell_chef')
    .eq('user_id', userId)
    .maybeSingle<{
      has_core: boolean;
      has_bump_toys: boolean;
      has_upsell_chef: boolean;
    }>();

  if (existing) {
    const { error } = await admin
      .from('entitlements')
      .update({ [flag]: value })
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Falha ao atualizar entitlements: ${error.message}`);
    }
    return;
  }

  const initialRow = {
    user_id: userId,
    has_core: flag === 'has_core' ? value : false,
    has_bump_toys: flag === 'has_bump_toys' ? value : false,
    has_upsell_chef: flag === 'has_upsell_chef' ? value : false,
  };

  const { error } = await admin.from('entitlements').insert(initialRow);
  if (error) {
    // Handle concurrent insert for the same user (e.g., Core + Order Bump arriving together)
    if (error.code === '23505') {
      const { error: retryUpdateError } = await admin
        .from('entitlements')
        .update({ [flag]: value })
        .eq('user_id', userId);

      if (retryUpdateError) {
        throw new Error(
          `Falha ao atualizar entitlements após conflito concorrente: ${retryUpdateError.message}`,
        );
      }
      return;
    }

    throw new Error(`Falha ao criar entitlements: ${error.message}`);
  }
}

async function rollbackWebhookEvent(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  insertedEventId: string | null,
): Promise<void> {
  if (!insertedEventId) {
    return;
  }

  try {
    const { error } = await admin
      .from('webhook_events')
      .delete()
      .eq('id', insertedEventId);

    if (error) {
      console.error(
        '[webhook/payment] Failed to rollback webhook_events row:',
        error.message,
      );
    }
  } catch (err) {
    console.error(
      '[webhook/payment] Unexpected error rolling back webhook_events row:',
      err instanceof Error ? err.message : 'unknown error',
    );
  }
}

async function dispatchWhatsAppAccessLink(params: {
  email: string;
  name?: string;
  phone?: string;
  magicLink: string;
  productKey: string;
}): Promise<void> {
  const dispatchUrl = process.env.WHATSAPP_DISPATCH_URL?.trim();
  if (!dispatchUrl) {
    return;
  }

  try {
    await fetch(dispatchUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: params.email,
        name: params.name ?? null,
        phone: params.phone ?? null,
        magicLink: params.magicLink,
        product: params.productKey,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch (err) {
    // Non-blocking: never fail webhook response to prevent gateway retry loops
    console.error(
      '[webhook/payment] WhatsApp dispatch failed (non-blocking):',
      err instanceof Error ? err.message : 'unknown error',
    );
  }
}

export async function POST(request: NextRequest) {
  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { error: 'Não foi possível ler o corpo da requisição.' },
      { status: 400 },
    );
  }

  // 1. Validate webhook secret / HMAC signature
  if (!verifyWebhookAuth(request, rawBody)) {
    return NextResponse.json(
      { error: 'Assinatura ou segredo do webhook inválido.' },
      { status: 401 },
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: 'Payload JSON inválido.' },
      { status: 400 },
    );
  }

  // 2. Normalize payload across Kiwify, Hubla, and Cartpanda
  const providerHint =
    request.headers.get('x-payment-provider') ??
    request.nextUrl.searchParams.get('provider');

  const normalizedResult = normalizePaymentWebhook(parsedJson, providerHint);
  if (!normalizedResult.ok) {
    if (normalizedResult.kind === 'ignored') {
      return NextResponse.json(
        { ok: true, ignored: true, reason: normalizedResult.reason },
        { status: 200 },
      );
    }
    return NextResponse.json(
      { error: normalizedResult.reason },
      { status: 400 },
    );
  }

  const { event, productKey } = normalizedResult;
  const admin = createSupabaseAdminClient();

  // 3. Record webhook event FIRST for idempotency (UNIQUE on provider_event_id)
  const { data: insertedEvent, error: insertEventError } = await admin
    .from('webhook_events')
    .insert({
      provider: event.provider,
      provider_event_id: event.providerEventId,
      event_type: event.eventType,
      product_sku: event.productSku,
      payload: event.rawPayload,
    })
    .select('id')
    .single<{ id: string }>();

  if (insertEventError) {
    if (insertEventError.code === '23505') {
      return NextResponse.json(
        { ok: true, duplicate: true },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { error: 'Erro ao registrar evento de webhook.' },
      { status: 500 },
    );
  }

  const insertedEventId = insertedEvent?.id ?? null;

  // 4. Apply entitlement rules
  if (event.eventType === 'purchase_approved') {
    try {
      const userId = await findOrCreateAuthUser(admin, {
        email: event.customerEmail,
        fullName: event.customerName,
        phone: event.customerPhone,
      });

      const profilePayload: {
        id: string;
        email: string;
        full_name?: string;
        phone?: string;
      } = {
        id: userId,
        email: event.customerEmail,
      };
      if (event.customerName) {
        profilePayload.full_name = event.customerName;
      }
      if (event.customerPhone) {
        profilePayload.phone = event.customerPhone;
      }

      const { error: profileError } = await admin
        .from('profiles')
        .upsert(profilePayload, { onConflict: 'id' });

      if (profileError) {
        console.error(
          '[webhook/payment] Failed to upsert profile:',
          profileError.message,
        );
      }

      // Additive entitlement update: only sets the purchased product flag to true
      await updateEntitlementFlag(admin, userId, event.entitlementFlag, true);

      // Generate Supabase Magic Link pointing to /auth/callback
      const appUrl = (
        process.env.NEXT_PUBLIC_APP_URL?.trim() || 'http://localhost:3000'
      ).replace(/\/+$/, '');

      const { data: linkData, error: linkError } =
        await admin.auth.admin.generateLink({
          type: 'magiclink',
          email: event.customerEmail,
          options: {
            redirectTo: `${appUrl}/auth/callback`,
          },
        });

      const magicLink = linkData?.properties?.action_link;
      if (linkError || !magicLink) {
        console.error(
          '[webhook/payment] Failed to generate Magic Link:',
          linkError?.message ?? 'missing action_link',
        );
      } else {
        await dispatchWhatsAppAccessLink({
          email: event.customerEmail,
          name: event.customerName,
          phone: event.customerPhone,
          magicLink,
          productKey,
        });
      }

      return NextResponse.json(
        {
          ok: true,
          eventType: event.eventType,
          product: productKey,
          userId,
        },
        { status: 200 },
      );
    } catch (err) {
      await rollbackWebhookEvent(admin, insertedEventId);
      console.error(
        '[webhook/payment] Error processing purchase_approved:',
        err instanceof Error ? err.message : 'unknown error',
      );
      return NextResponse.json(
        { error: 'Falha ao processar liberação de acesso.' },
        { status: 500 },
      );
    }
  }

  // refund or chargeback: deactivate ONLY the refunded SKU flag
  try {
    const userId = await findUserIdByEmail(admin, event.customerEmail);
    if (!userId) {
      return NextResponse.json(
        {
          ok: true,
          eventType: event.eventType,
          product: productKey,
          userFound: false,
        },
        { status: 200 },
      );
    }

    await updateEntitlementFlag(admin, userId, event.entitlementFlag, false);

    return NextResponse.json(
      {
        ok: true,
        eventType: event.eventType,
        product: productKey,
        userId,
      },
      { status: 200 },
    );
  } catch (err) {
    await rollbackWebhookEvent(admin, insertedEventId);
    console.error(
      '[webhook/payment] Error processing refund/chargeback:',
      err instanceof Error ? err.message : 'unknown error',
    );
    return NextResponse.json(
      { error: 'Falha ao atualizar revogação de acesso.' },
      { status: 500 },
    );
  }
}
