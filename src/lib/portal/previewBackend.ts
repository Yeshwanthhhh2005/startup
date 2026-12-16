/**
 * Development-only stand-in used when Supabase isn't configured, so the portal
 * can be explored locally. Every record here is invented sample data and is
 * labelled as such in the UI. It is never used in a production build.
 */
import type {
  Invoice,
  PortalBackend,
  PortalFile,
  Project,
  SupportRequest,
} from '@/lib/portal/types';

const SESSION_KEY = 'portal-preview-email';
const NAME_KEY = 'portal-preview-name';

function day(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function at(offset: number): string {
  return new Date(Date.now() + offset * 86_400_000).toISOString();
}

const PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Customer Support Assistant',
    service: 'AI & Intelligent Systems',
    phase: 'Development & Integration',
    status: 'active',
    progress: 62,
    summary: 'Retrieval-augmented assistant grounded in the help centre, with human handoff.',
    started_on: day(-54),
    target_date: day(38),
    updated_at: at(-1),
    milestones: [
      { id: 'm1', title: 'Discovery workshop', due_date: day(-48), completed_at: at(-49), position: 1 },
      { id: 'm2', title: 'Architecture sign-off', due_date: day(-30), completed_at: at(-31), position: 2 },
      { id: 'm3', title: 'Working prototype', due_date: day(-9), completed_at: at(-10), position: 3 },
      { id: 'm4', title: 'Help-centre integration', due_date: day(4), completed_at: null, position: 4 },
      { id: 'm5', title: 'Evaluation report', due_date: day(18), completed_at: null, position: 5 },
      { id: 'm6', title: 'Production launch', due_date: day(38), completed_at: null, position: 6 },
    ],
  },
  {
    id: 'p2',
    name: 'Campaign Content Engine',
    service: 'AI Marketing',
    phase: 'Prototype & Validation',
    status: 'active',
    progress: 35,
    summary: 'On-brand content generation for regional campaigns, with review workflow.',
    started_on: day(-21),
    target_date: day(70),
    updated_at: at(-3),
    milestones: [
      { id: 'm7', title: 'Brand voice guidelines captured', due_date: day(-12), completed_at: at(-12), position: 1 },
      { id: 'm8', title: 'First content pipeline demo', due_date: day(9), completed_at: null, position: 2 },
      { id: 'm9', title: 'Pilot campaign', due_date: day(40), completed_at: null, position: 3 },
    ],
  },
  {
    id: 'p3',
    name: 'Invoice Processing Automation',
    service: 'Automation & Agentic Solutions',
    phase: 'Ongoing Support & Optimization',
    status: 'completed',
    progress: 100,
    summary: 'Automated extraction and routing of supplier invoices.',
    started_on: day(-160),
    target_date: day(-60),
    updated_at: at(-20),
    milestones: [
      { id: 'm10', title: 'Pipeline in production', due_date: day(-62), completed_at: at(-61), position: 1 },
      { id: 'm11', title: 'Handover documentation', due_date: day(-55), completed_at: at(-56), position: 2 },
    ],
  },
];

const FILES: PortalFile[] = [
  { id: 'f1', name: 'Technical architecture.pdf', storage_path: 'preview/architecture.pdf', size_bytes: 2_480_000, uploaded_at: at(-30), project_id: 'p1' },
  { id: 'f2', name: 'Prototype evaluation results.xlsx', storage_path: 'preview/evaluation.xlsx', size_bytes: 386_000, uploaded_at: at(-9), project_id: 'p1' },
  { id: 'f3', name: 'Brand voice guidelines.pdf', storage_path: 'preview/brand-voice.pdf', size_bytes: 1_120_000, uploaded_at: at(-12), project_id: 'p2' },
  { id: 'f4', name: 'Handover documentation.zip', storage_path: 'preview/handover.zip', size_bytes: 14_600_000, uploaded_at: at(-56), project_id: 'p3' },
];

const INVOICES: Invoice[] = [
  { id: 'i1', number: 'INV-2041', amount_cents: 1_850_000, currency: 'USD', issued_on: day(-6), due_on: day(24), status: 'open', project_id: 'p1', pdf_path: null },
  { id: 'i2', number: 'INV-2033', amount_cents: 920_000, currency: 'USD', issued_on: day(-40), due_on: day(-10), status: 'open', project_id: 'p2', pdf_path: null },
  { id: 'i3', number: 'INV-2017', amount_cents: 1_850_000, currency: 'USD', issued_on: day(-36), due_on: day(-6), status: 'paid', project_id: 'p1', pdf_path: null },
  { id: 'i4', number: 'INV-1988', amount_cents: 2_400_000, currency: 'USD', issued_on: day(-90), due_on: day(-60), status: 'paid', project_id: 'p3', pdf_path: null },
];

let SUPPORT: SupportRequest[] = [
  {
    id: 's1',
    topic: 'Technical issue',
    subject: 'Assistant answers are missing the new returns policy',
    message: 'The staging assistant still quotes the old 14-day returns window. The help-centre article was updated last week.',
    status: 'in_progress',
    project_id: 'p1',
    created_at: at(-2),
    updated_at: at(-1),
  },
  {
    id: 's2',
    topic: 'Billing & invoices',
    subject: 'PO number on INV-2017',
    message: 'Could you add our purchase order number PO-7731 to invoice INV-2017?',
    status: 'resolved',
    project_id: null,
    created_at: at(-30),
    updated_at: at(-28),
  },
];

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const delay = <T,>(value: T, ms = 350) => new Promise<T>((r) => window.setTimeout(() => r(value), ms));

function signIn(email: string, after = 300) {
  window.localStorage.setItem(SESSION_KEY, email);
  window.setTimeout(notify, after);
}

export const previewBackend: PortalBackend = {
  mode: 'preview',

  async getUser() {
    const email = window.localStorage.getItem(SESSION_KEY);
    if (!email) return delay(null, 150);
    const fullName = window.localStorage.getItem(NAME_KEY) || 'Sample Client';
    return delay({ id: 'preview-user', email, fullName, clientName: 'Example Co. (sample)', linked: true }, 150);
  },

  onAuthChange(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  },

  // Every sign-in method is simulated: any email and password signs straight in.
  async signInWithPassword(email) {
    signIn(email);
    return delay({ ok: true as const });
  },

  async signUp({ email, fullName }) {
    window.localStorage.setItem(NAME_KEY, fullName);
    signIn(email);
    return delay({ ok: true as const, needsConfirmation: false });
  },

  async requestSignInLink(email) {
    signIn(email, 600);
    return delay({ ok: true as const });
  },

  requestPasswordReset: () => delay({ ok: true as const }),
  updatePassword: () => delay({ ok: true as const }),
  resendConfirmation: () => delay({ ok: true as const }),

  async signOut() {
    window.localStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(NAME_KEY);
    notify();
  },

  listProjects: () => delay(PROJECTS),
  listFiles: () => delay(FILES),

  async getDownloadUrl(_path, fileName) {
    const blob = new Blob(
      [`"${fileName}" is a sample file from the client portal preview.\nConnect Supabase Storage to share real files.`],
      { type: 'text/plain' }
    );
    return delay(URL.createObjectURL(blob), 200);
  },

  listInvoices: () => delay(INVOICES),
  listSupportRequests: () => delay(SUPPORT),

  async createSupportRequest(input) {
    const now = new Date().toISOString();
    const created: SupportRequest = { id: `s${Date.now()}`, status: 'open', created_at: now, updated_at: now, ...input };
    SUPPORT = [created, ...SUPPORT];
    return delay(created, 600);
  },
};
