import { supabase } from '@/lib/supabase';
import { createSupabaseBackend } from '@/lib/portal/supabaseBackend';
import { previewBackend } from '@/lib/portal/previewBackend';
import type { PortalBackend } from '@/lib/portal/types';

let cached: PortalBackend | null | undefined;

/**
 * Supabase when configured; the sample-data preview in local development;
 * otherwise null, and the portal shows a "being set up" notice.
 */
export function getPortalBackend(): PortalBackend | null {
  if (cached === undefined) {
    cached = supabase ? createSupabaseBackend(supabase) : import.meta.env.DEV ? previewBackend : null;
  }
  return cached;
}
