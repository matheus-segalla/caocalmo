/**
 * SERVER-ONLY MODULE
 * NEVER import this file in Client Components or expose SUPABASE_SERVICE_ROLE_KEY
 * with the NEXT_PUBLIC_ prefix.
 */
import { createClient } from '@supabase/supabase-js';

export function createSupabaseAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error(
      'createSupabaseAdminClient() must only be called on the server.',
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.',
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
