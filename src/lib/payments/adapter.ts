/**
 * SERVER-ONLY MODULE
 * Normalizes payment webhook payloads from Kiwify, Hubla, and Cartpanda into
 * WebhookEventNormalized and maps product SKUs to entitlement flags via env vars.
 */
import {
  WebhookEventNormalizedSchema,
  type EntitlementFlag,
  type WebhookEventNormalized,
  type WebhookEventType,
  type WebhookProvider,
} from '@/lib/schemas/webhook';

export type ProductKey = 'core' | 'bump_toys' | 'upsell_chef';

export interface MappedSku {
  productKey: ProductKey;
  entitlementFlag: EntitlementFlag;
}

export type NormalizeWebhookResult =
  | { ok: true; event: WebhookEventNormalized; productKey: ProductKey }
  | { ok: false; kind: 'ignored'; reason: string }
  | { ok: false; kind: 'invalid'; reason: string };

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getNested(obj: JsonRecord, path: readonly string[]): unknown {
  let current: unknown = obj;
  for (const key of path) {
    if (!isRecord(current)) {
      return undefined;
    }
    current = current[key];
  }
  return current;
}

function pickString(
  obj: JsonRecord,
  paths: ReadonlyArray<readonly string[]>,
): string | undefined {
  for (const path of paths) {
    const val = getNested(obj, path);
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      return String(val);
    }
  }
  return undefined;
}

function normalizeIsoTimestamp(raw: string | undefined): string {
  if (!raw) {
    return new Date().toISOString();
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

export function mapSkuToProduct(sku: string): MappedSku | null {
  const normalizedSku = sku.trim().toLowerCase();
  if (!normalizedSku) {
    return null;
  }

  const skuCore = process.env.SKU_CORE?.trim().toLowerCase();
  const skuBump = process.env.SKU_BUMP_TOYS?.trim().toLowerCase();
  const skuUpsell = process.env.SKU_UPSELL_CHEF?.trim().toLowerCase();

  if (skuCore && normalizedSku === skuCore) {
    return { productKey: 'core', entitlementFlag: 'has_core' };
  }
  if (skuBump && normalizedSku === skuBump) {
    return { productKey: 'bump_toys', entitlementFlag: 'has_bump_toys' };
  }
  if (skuUpsell && normalizedSku === skuUpsell) {
    return { productKey: 'upsell_chef', entitlementFlag: 'has_upsell_chef' };
  }

  return null;
}

function detectProvider(
  payload: JsonRecord,
  hint?: string | null,
): WebhookProvider | null {
  const normalizedHint = hint?.trim().toLowerCase();
  if (
    normalizedHint === 'kiwify' ||
    normalizedHint === 'hubla' ||
    normalizedHint === 'cartpanda'
  ) {
    return normalizedHint;
  }

  const explicitProvider = pickString(payload, [['provider']])?.toLowerCase();
  if (
    explicitProvider === 'kiwify' ||
    explicitProvider === 'hubla' ||
    explicitProvider === 'cartpanda'
  ) {
    return explicitProvider;
  }

  // Kiwify signature fields
  if (
    'order_id' in payload ||
    'webhook_event_type' in payload ||
    'Customer' in payload ||
    'Product' in payload
  ) {
    return 'kiwify';
  }

  // Hubla signature fields
  if (
    'event' in payload &&
    isRecord(payload.event) &&
    ('user' in payload.event || 'product' in payload.event)
  ) {
    return 'hubla';
  }
  if (
    typeof payload.type === 'string' &&
    (payload.type.startsWith('invoice.') ||
      payload.type.startsWith('sale.') ||
      payload.type.startsWith('subscription.'))
  ) {
    return 'hubla';
  }

  // Cartpanda signature fields
  if (
    'order' in payload ||
    'cartpanda_order_id' in payload ||
    (typeof payload.event === 'string' && payload.event.startsWith('order.'))
  ) {
    return 'cartpanda';
  }

  return null;
}

function mapRawEventType(
  rawStatusOrEvent: string | undefined,
): WebhookEventType | 'ignored' | null {
  if (!rawStatusOrEvent) {
    return null;
  }

  const normalized = rawStatusOrEvent.trim().toLowerCase();

  // Approved purchase variants across Kiwify, Hubla, Cartpanda
  if (
    normalized === 'purchase_approved' ||
    normalized === 'order_approved' ||
    normalized === 'paid' ||
    normalized === 'approved' ||
    normalized === 'completed' ||
    normalized === 'invoice.payment_succeeded' ||
    normalized === 'sale.approved' ||
    normalized === 'sale.completed' ||
    normalized === 'order.paid' ||
    normalized === 'order.approved'
  ) {
    return 'purchase_approved';
  }

  // Refund variants
  if (
    normalized === 'refund' ||
    normalized === 'refunded' ||
    normalized === 'order_refunded' ||
    normalized === 'invoice.refunded' ||
    normalized === 'sale.refunded' ||
    normalized === 'order.refunded'
  ) {
    return 'refund';
  }

  // Chargeback variants
  if (
    normalized === 'chargeback' ||
    normalized === 'chargedback' ||
    normalized === 'dispute' ||
    normalized === 'invoice.chargeback' ||
    normalized === 'sale.chargeback' ||
    normalized === 'order.chargeback'
  ) {
    return 'chargeback';
  }

  // Non-actionable statuses (pending payment, abandoned cart, etc.)
  if (
    normalized.includes('waiting') ||
    normalized.includes('pending') ||
    normalized.includes('abandoned') ||
    normalized.includes('created') ||
    normalized.includes('billet') ||
    normalized.includes('pix_generated') ||
    normalized.includes('refused')
  ) {
    return 'ignored';
  }

  return null;
}

interface ExtractedFields {
  providerEventId?: string;
  rawEvent?: string;
  productSku?: string;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  occurredAt?: string;
}

function extractKiwify(payload: JsonRecord): ExtractedFields {
  return {
    providerEventId: pickString(payload, [
      ['provider_event_id'],
      ['event_id'],
      ['webhook_event_id'],
      ['order_id'],
      ['order_ref'],
    ]),
    rawEvent: pickString(payload, [
      ['webhook_event_type'],
      ['order_status'],
      ['event_type'],
      ['event'],
    ]),
    productSku: pickString(payload, [
      ['product_sku'],
      ['Product', 'product_id'],
      ['Product', 'sku'],
      ['product', 'id'],
      ['product', 'sku'],
      ['product_id'],
    ]),
    customerEmail: pickString(payload, [
      ['Customer', 'email'],
      ['customer', 'email'],
      ['customer_email'],
    ]),
    customerName: pickString(payload, [
      ['Customer', 'full_name'],
      ['Customer', 'name'],
      ['customer', 'full_name'],
      ['customer', 'name'],
      ['customer_name'],
    ]),
    customerPhone: pickString(payload, [
      ['Customer', 'mobile'],
      ['Customer', 'phone'],
      ['customer', 'mobile'],
      ['customer', 'phone'],
      ['customer_phone'],
    ]),
    occurredAt: pickString(payload, [
      ['approved_date'],
      ['updated_at'],
      ['created_at'],
      ['occurred_at'],
    ]),
  };
}

function extractHubla(payload: JsonRecord): ExtractedFields {
  return {
    providerEventId: pickString(payload, [
      ['id'],
      ['event_id'],
      ['provider_event_id'],
      ['event', 'invoice', 'id'],
      ['event', 'id'],
    ]),
    rawEvent: pickString(payload, [
      ['type'],
      ['event_type'],
      ['event', 'status'],
      ['status'],
    ]),
    productSku: pickString(payload, [
      ['product_sku'],
      ['event', 'product', 'id'],
      ['event', 'product', 'sku'],
      ['event', 'products', '0', 'id'],
      ['product', 'id'],
      ['product', 'sku'],
    ]),
    customerEmail: pickString(payload, [
      ['event', 'user', 'email'],
      ['event', 'payer', 'email'],
      ['customer', 'email'],
      ['customer_email'],
    ]),
    customerName: pickString(payload, [
      ['event', 'user', 'firstName'],
      ['event', 'user', 'name'],
      ['event', 'payer', 'name'],
      ['customer', 'name'],
      ['customer_name'],
    ]),
    customerPhone: pickString(payload, [
      ['event', 'user', 'phone'],
      ['event', 'payer', 'phone'],
      ['customer', 'phone'],
      ['customer_phone'],
    ]),
    occurredAt: pickString(payload, [
      ['timestamp'],
      ['created_at'],
      ['event', 'createdAt'],
      ['occurred_at'],
    ]),
  };
}

function extractCartpanda(payload: JsonRecord): ExtractedFields {
  const orderItems = getNested(payload, ['order', 'line_items']);
  const firstItem =
    Array.isArray(orderItems) && isRecord(orderItems[0]) ? orderItems[0] : null;

  const firstItemSku = firstItem
    ? pickString(firstItem, [['sku'], ['product_id'], ['variant_id']])
    : undefined;

  return {
    providerEventId: pickString(payload, [
      ['event_id'],
      ['provider_event_id'],
      ['id'],
      ['order', 'id'],
      ['cartpanda_order_id'],
    ]),
    rawEvent: pickString(payload, [
      ['event'],
      ['event_type'],
      ['order', 'financial_status'],
      ['order', 'status'],
      ['status'],
    ]),
    productSku:
      firstItemSku ??
      pickString(payload, [
        ['product_sku'],
        ['order', 'product_sku'],
        ['order', 'sku'],
        ['product_id'],
        ['sku'],
      ]),
    customerEmail: pickString(payload, [
      ['order', 'customer', 'email'],
      ['order', 'email'],
      ['customer', 'email'],
      ['customer_email'],
    ]),
    customerName: pickString(payload, [
      ['order', 'customer', 'name'],
      ['order', 'customer', 'first_name'],
      ['customer', 'name'],
      ['customer_name'],
    ]),
    customerPhone: pickString(payload, [
      ['order', 'customer', 'phone'],
      ['order', 'phone'],
      ['customer', 'phone'],
      ['customer_phone'],
    ]),
    occurredAt: pickString(payload, [
      ['occurred_at'],
      ['order', 'updated_at'],
      ['order', 'created_at'],
      ['created_at'],
    ]),
  };
}

export function normalizePaymentWebhook(
  rawBody: unknown,
  providerHint?: string | null,
): NormalizeWebhookResult {
  if (!isRecord(rawBody)) {
    return {
      ok: false,
      kind: 'invalid',
      reason: 'Payload do webhook deve ser um objeto JSON.',
    };
  }

  const provider = detectProvider(rawBody, providerHint);
  if (!provider) {
    return {
      ok: false,
      kind: 'invalid',
      reason:
        'Não foi possível identificar o gateway de pagamento (kiwify, hubla ou cartpanda).',
    };
  }

  const extracted =
    provider === 'kiwify'
      ? extractKiwify(rawBody)
      : provider === 'hubla'
        ? extractHubla(rawBody)
        : extractCartpanda(rawBody);

  const mappedEventType = mapRawEventType(extracted.rawEvent);
  if (mappedEventType === 'ignored') {
    return {
      ok: false,
      kind: 'ignored',
      reason: `Evento ignorado (${extracted.rawEvent ?? 'desconhecido'}).`,
    };
  }
  if (!mappedEventType) {
    return {
      ok: false,
      kind: 'invalid',
      reason: `Tipo de evento não suportado (${extracted.rawEvent ?? 'ausente'}).`,
    };
  }

  if (!extracted.productSku) {
    return {
      ok: false,
      kind: 'invalid',
      reason: 'SKU/ID do produto ausente no payload.',
    };
  }

  const mappedSku = mapSkuToProduct(extracted.productSku);
  if (!mappedSku) {
    return {
      ok: false,
      kind: 'invalid',
      reason: `SKU não mapeado nas variáveis de ambiente (${extracted.productSku}).`,
    };
  }

  const providerEventId = extracted.providerEventId
    ? `${provider}:${extracted.providerEventId}:${mappedEventType}`
    : '';

  const candidate = {
    provider,
    providerEventId,
    eventType: mappedEventType,
    productSku: extracted.productSku,
    entitlementFlag: mappedSku.entitlementFlag,
    customerEmail: extracted.customerEmail?.toLowerCase() ?? '',
    customerName: extracted.customerName,
    customerPhone: extracted.customerPhone,
    occurredAt: normalizeIsoTimestamp(extracted.occurredAt),
    rawPayload: rawBody,
  };

  const parsed = WebhookEventNormalizedSchema.safeParse(candidate);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    return {
      ok: false,
      kind: 'invalid',
      reason: `Payload inválido após normalização (${details}).`,
    };
  }

  return {
    ok: true,
    event: parsed.data,
    productKey: mappedSku.productKey,
  };
}
