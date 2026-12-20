import type { User } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface UserEntitlements {
  hasCore: boolean;
  hasBumpToys: boolean;
  hasUpsellChef: boolean;
}

export interface ServerSession {
  user: User;
  entitlements: UserEntitlements;
}

const EMPTY_ENTITLEMENTS: UserEntitlements = {
  hasCore: false,
  hasBumpToys: false,
  hasUpsellChef: false,
};

interface EntitlementsRow {
  has_core: boolean;
  has_bump_toys: boolean;
  has_upsell_chef: boolean;
}

export async function getServerSession(): Promise<ServerSession | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: entitlementRow } = await supabase
    .from('entitlements')
    .select('has_core, has_bump_toys, has_upsell_chef')
    .eq('user_id', user.id)
    .maybeSingle<EntitlementsRow>();

  const entitlements: UserEntitlements = entitlementRow
    ? {
        hasCore: Boolean(entitlementRow.has_core),
        hasBumpToys: Boolean(entitlementRow.has_bump_toys),
        hasUpsellChef: Boolean(entitlementRow.has_upsell_chef),
      }
    : EMPTY_ENTITLEMENTS;

  return {
    user,
    entitlements,
  };
}

export async function requireAuth(): Promise<ServerSession> {
  const session = await getServerSession();
  if (!session) {
    redirect('/login');
  }
  return session;
}

export async function requireCoreAccess(): Promise<ServerSession> {
  const session = await requireAuth();
  if (!session.entitlements.hasCore) {
    redirect('/sem-acesso');
  }
  return session;
}

export type ApiCoreSessionResult =
  | {
      ok: true;
      user: User;
      entitlements: UserEntitlements;
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
    }
  | {
      ok: false;
      status: 401 | 403;
      error: string;
    };

export async function getApiCoreSession(): Promise<ApiCoreSessionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      ok: false,
      status: 401,
      error: 'Autenticação necessária.',
    };
  }

  const { data: entitlementRow } = await supabase
    .from('entitlements')
    .select('has_core, has_bump_toys, has_upsell_chef')
    .eq('user_id', user.id)
    .maybeSingle<EntitlementsRow>();

  const entitlements: UserEntitlements = entitlementRow
    ? {
        hasCore: Boolean(entitlementRow.has_core),
        hasBumpToys: Boolean(entitlementRow.has_bump_toys),
        hasUpsellChef: Boolean(entitlementRow.has_upsell_chef),
      }
    : EMPTY_ENTITLEMENTS;

  if (!entitlements.hasCore) {
    return {
      ok: false,
      status: 403,
      error: 'Acesso ao plano principal não liberado para esta conta.',
    };
  }

  return {
    ok: true,
    user,
    entitlements,
    supabase,
  };
}
