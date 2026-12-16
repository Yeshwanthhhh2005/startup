/** Shapes returned to the portal UI. Mirrors supabase/migrations/0001_client_portal.sql. */

export type PortalSection = 'overview' | 'projects' | 'files' | 'invoices' | 'support';

export type PortalUser = {
  id: string;
  email: string;
  fullName: string | null;
  clientName: string | null;
  /** False when the user can sign in but has no profile linking them to a client yet. */
  linked: boolean;
};

export type ProjectStatus = 'active' | 'on_hold' | 'completed';

export type Milestone = {
  id: string;
  title: string;
  due_date: string | null;
  completed_at: string | null;
  position: number;
};

export type Project = {
  id: string;
  name: string;
  service: string | null;
  phase: string;
  status: ProjectStatus;
  progress: number;
  summary: string | null;
  started_on: string | null;
  target_date: string | null;
  updated_at: string;
  milestones: Milestone[];
};

export type PortalFile = {
  id: string;
  name: string;
  storage_path: string;
  size_bytes: number | null;
  uploaded_at: string;
  project_id: string | null;
};

export type InvoiceStatus = 'open' | 'paid' | 'overdue' | 'void';

export type Invoice = {
  id: string;
  number: string;
  amount_cents: number;
  currency: string;
  issued_on: string;
  due_on: string | null;
  status: InvoiceStatus;
  project_id: string | null;
  pdf_path: string | null;
};

export type SupportStatus = 'open' | 'in_progress' | 'resolved';

export type SupportRequest = {
  id: string;
  topic: string;
  subject: string;
  message: string;
  status: SupportStatus;
  project_id: string | null;
  created_at: string;
  updated_at: string;
};

export type NewSupportRequest = {
  topic: string;
  subject: string;
  message: string;
  project_id: string | null;
};

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'rate_limited'
  | 'weak_password'
  | 'same_password'
  | 'signup_disabled'
  | 'unknown';

export type AuthResult = { ok: true } | { ok: false; message: string; code: AuthErrorCode };

export type SignUpResult =
  | { ok: true; /** True when the user must click a confirmation email before signing in. */ needsConfirmation: boolean }
  | { ok: false; message: string; code: AuthErrorCode };

export type NewAccount = { email: string; password: string; fullName: string; company: string | null };

/** Everything the portal UI needs from a data source. */
export interface PortalBackend {
  mode: 'supabase' | 'preview';
  getUser(): Promise<PortalUser | null>;
  /** Subscribe to sign-in / sign-out. Returns an unsubscribe function. */
  onAuthChange(callback: () => void): () => void;
  signInWithPassword(email: string, password: string): Promise<AuthResult>;
  signUp(account: NewAccount): Promise<SignUpResult>;
  /** Passwordless sign-in for existing accounts only. */
  requestSignInLink(email: string): Promise<AuthResult>;
  requestPasswordReset(email: string): Promise<AuthResult>;
  /** Sets a new password for the signed-in user (after a reset or invite link). */
  updatePassword(password: string): Promise<AuthResult>;
  resendConfirmation(email: string): Promise<AuthResult>;
  signOut(): Promise<void>;
  listProjects(): Promise<Project[]>;
  listFiles(): Promise<PortalFile[]>;
  getDownloadUrl(storagePath: string, fileName: string): Promise<string>;
  listInvoices(): Promise<Invoice[]>;
  listSupportRequests(): Promise<SupportRequest[]>;
  createSupportRequest(input: NewSupportRequest): Promise<SupportRequest>;
}
