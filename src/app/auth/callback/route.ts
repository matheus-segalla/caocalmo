import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const ALLOWED_OTP_TYPES: readonly EmailOtpType[] = [
  'magiclink',
  'email',
  'signup',
  'recovery',
  'invite',
  'email_change',
];

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value !== null && (ALLOWED_OTP_TYPES as readonly string[]).includes(value);
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');

  const supabase = await createSupabaseServerClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(`${origin}/login?error=auth_callback`);
    }
  } else if (tokenHash && isEmailOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) {
      return NextResponse.redirect(`${origin}/login?error=auth_callback`);
    }
  } else {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback`);
  }

  const { data: entitlement } = await supabase
    .from('entitlements')
    .select('has_core')
    .eq('user_id', user.id)
    .maybeSingle<{ has_core: boolean }>();

  if (!entitlement?.has_core) {
    return NextResponse.redirect(`${origin}/sem-acesso`);
  }

  const { data: dogs } = await supabase
    .from('dogs')
    .select('id')
    .eq('user_id', user.id)
    .limit(1);

  if (!dogs || dogs.length === 0) {
    return NextResponse.redirect(`${origin}/app/onboarding`);
  }

  return NextResponse.redirect(`${origin}/app/hoje`);
}
