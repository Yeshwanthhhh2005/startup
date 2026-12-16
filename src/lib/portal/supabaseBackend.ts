import type { AuthError, SupabaseClient } from '@supabase/supabase-js';
import type {
  AuthResult,
  Invoice,
  NewSupportRequest,
  PortalBackend,
  PortalFile,
  PortalUser,
  Project,
  SupportRequest,
} from '@/lib/portal/types';

const FILES_BUCKET = 'client-files';

function fail(error: { message: string } | null, fallback: string): never {
  throw new Error(error?.message || fallback);
}

/** Maps Supabase auth errors to friendly, non-technical messages. */
function authFailure(error: AuthError): Extract<AuthResult, { ok: false }> {
  const code = error.code ?? '';
  if (error.status === 429 || code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') {
    return { ok: false, code: 'rate_limited', message: 'Too many attempts. Please wait a minute and try again.' };
  }
  switch (code) {
    case 'invalid_credentials':
      return { ok: false, code: 'invalid_credentials', message: 'Incorrect email or password.' };
    case 'email_not_confirmed':
      return {
        ok: false,
        code: 'email_not_confirmed',
        message: 'Please confirm your email address first. Check your inbox for the confirmation link.',
      };
    case 'weak_password':
      return {
        ok: false,
        code: 'weak_password',
        message: 'That password is too weak. Use at least 8 characters with letters and numbers.',
      };
    case 'same_password':
      return { ok: false, code: 'same_password', message: 'Your new password must be different from your current one.' };
    case 'signup_disabled':
      return { ok: false, code: 'signup_disabled', message: 'New accounts are not being accepted right now.' };
    default:
      return { ok: false, code: 'unknown', message: error.message || 'Something went wrong. Please try again.' };
  }
}

const origin = () => window.location.origin;

export function createSupabaseBackend(supabase: SupabaseClient): PortalBackend {
  return {
    mode: 'supabase',

    async getUser(): Promise<PortalUser | null> {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      const user = data.user;

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, clients ( name )')
        .eq('id', user.id)
        .maybeSingle();

      const client = profile?.clients as { name: string } | { name: string }[] | null | undefined;
      const clientName = Array.isArray(client) ? client[0]?.name ?? null : client?.name ?? null;

      const metadataName = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : null;

      return {
        id: user.id,
        email: user.email ?? '',
        fullName: (profile?.full_name as string | null) ?? metadataName,
        clientName,
        linked: Boolean(profile),
      };
    },

    onAuthChange(callback) {
      // Supabase advises against calling other Supabase methods inside this
      // callback (it can deadlock), so defer the work to the next tick.
      const { data } = supabase.auth.onAuthStateChange(() => {
        window.setTimeout(callback, 0);
      });
      return () => data.subscription.unsubscribe();
    },

    async signInWithPassword(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? authFailure(error) : { ok: true };
    },

    async signUp({ email, password, fullName, company }) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${origin()}/portal`,
          data: { full_name: fullName, company },
        },
      });
      if (error) return authFailure(error);
      // With email confirmation on (Supabase's default) there is no session yet.
      return { ok: true, needsConfirmation: !data.session };
    },

    async requestSignInLink(email) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          // The email-link option signs in existing accounts; new accounts use "Create account".
          shouldCreateUser: false,
          emailRedirectTo: `${origin()}/portal`,
        },
      });
      const failure = error ? authFailure(error) : null;
      if (failure?.code === 'rate_limited') return failure;
      // Any other outcome (including "no such user") shows the same neutral
      // message, so the form can't be used to discover who has an account.
      return { ok: true };
    },

    async requestPasswordReset(email) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin()}/reset-password`,
      });
      const failure = error ? authFailure(error) : null;
      if (failure?.code === 'rate_limited') return failure;
      return { ok: true }; // neutral, as above
    },

    async updatePassword(password) {
      const { error } = await supabase.auth.updateUser({ password });
      return error ? authFailure(error) : { ok: true };
    },

    async resendConfirmation(email) {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: `${origin()}/portal` },
      });
      const failure = error ? authFailure(error) : null;
      if (failure?.code === 'rate_limited') return failure;
      return { ok: true };
    },

    async signOut() {
      await supabase.auth.signOut();
    },

    async listProjects(): Promise<Project[]> {
      const { data, error } = await supabase
        .from('projects')
        .select('*, milestones ( * )')
        .order('updated_at', { ascending: false });
      if (error) fail(error, 'Could not load projects.');
      return (data as Project[]).map((p) => ({
        ...p,
        milestones: [...(p.milestones ?? [])].sort((a, b) => a.position - b.position),
      }));
    },

    async listFiles(): Promise<PortalFile[]> {
      const { data, error } = await supabase
        .from('files')
        .select('id, name, storage_path, size_bytes, uploaded_at, project_id')
        .order('uploaded_at', { ascending: false });
      if (error) fail(error, 'Could not load files.');
      return data as PortalFile[];
    },

    async getDownloadUrl(storagePath, fileName) {
      const { data, error } = await supabase.storage
        .from(FILES_BUCKET)
        .createSignedUrl(storagePath, 60, { download: fileName });
      if (error || !data) fail(error, 'Could not prepare the download.');
      return data.signedUrl;
    },

    async listInvoices(): Promise<Invoice[]> {
      const { data, error } = await supabase
        .from('invoices')
        .select('id, number, amount_cents, currency, issued_on, due_on, status, project_id, pdf_path')
        .neq('status', 'draft')
        .order('issued_on', { ascending: false });
      if (error) fail(error, 'Could not load invoices.');
      return data as Invoice[];
    },

    async listSupportRequests(): Promise<SupportRequest[]> {
      const { data, error } = await supabase
        .from('support_requests')
        .select('id, topic, subject, message, status, project_id, created_at, updated_at')
        .order('created_at', { ascending: false });
      if (error) fail(error, 'Could not load support requests.');
      return data as SupportRequest[];
    },

    async createSupportRequest(input: NewSupportRequest): Promise<SupportRequest> {
      // client_id and created_by are filled in by column defaults and checked by RLS.
      const { data, error } = await supabase
        .from('support_requests')
        .insert(input)
        .select('id, topic, subject, message, status, project_id, created_at, updated_at')
        .single();
      if (error || !data) fail(error, 'Could not send your request.');
      return data as SupportRequest;
    },
  };
}
