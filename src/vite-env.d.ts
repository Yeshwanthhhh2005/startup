/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL, e.g. https://abcd1234.supabase.co (see PORTAL_SETUP.md) */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase anon (public) key. Safe for the browser; data is protected by RLS. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
