import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CircleHelp,
  LifeBuoy,
  LoaderCircle,
  type LucideIcon,
} from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/PageHero';
import { Aurora } from '@/components/Aurora';
import { Field, FormError, Honeypot, Select } from '@/components/FormFields';
import { submitProjectInquiry } from '@/lib/api';
import { inputClass } from '@/lib/formStyles';
import { SERVICE_CATEGORIES } from '@/lib/content';
import { navigate } from '@/lib/router';
import { CONTACT_SUPPORT_PATH, RESPONSE_TIME } from '@/lib/contact';

// Derived from the service catalogue so the options always match the Services page.
const SERVICE_OPTIONS: { label: string; icon: LucideIcon }[] = [
  ...SERVICE_CATEGORIES.map((c) => ({ label: c.title, icon: c.icon })),
  { label: 'Not sure yet? Help me figure it out', icon: CircleHelp },
];

const BUDGET_OPTIONS = [
  'Under $25k',
  '$25k – $75k',
  '$75k – $150k',
  '$150k – $350k',
  '$350k+',
  'Prefer not to say',
];

const TIMELINE_OPTIONS = [
  'ASAP',
  '1–3 months',
  '3–6 months',
  '6+ months',
  'Flexible',
];

const MIN_DESCRIPTION = 20;

type FormData = {
  fullName: string;
  email: string;
  company: string;
  country: string;
  service: string;
  budget: string;
  timeline: string;
  description: string;
};

type Errors = Partial<Record<keyof FormData, string>>;

const EMPTY: FormData = {
  fullName: '',
  email: '',
  company: '',
  country: '',
  service: '',
  budget: '',
  timeline: '',
  description: '',
};

export function StartProjectPage() {
  const [data, setData] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!data.fullName.trim()) e.fullName = 'Please enter your name.';
    if (!data.email.trim()) e.email = 'Please enter your work email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = 'Please enter a valid email.';
    if (!data.company.trim()) e.company = 'Please enter your organization.';
    if (!data.country.trim()) e.country = 'Please enter your country.';
    if (!data.service) e.service = 'Please select a service.';
    if (!data.description.trim()) e.description = 'Please tell us a little about the project.';
    else if (data.description.trim().length < MIN_DESCRIPTION) e.description = 'A few more details would help.';
    return e;
  }

  function scrollToFirstError() {
    // After React renders the error state.
    window.requestAnimationFrame(() =>
      document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    );
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (submitting) return;
    const e = validate();
    setErrors(e);
    setSendError(null);
    if (Object.keys(e).length > 0) {
      scrollToFirstError();
      return;
    }
    setSubmitting(true);
    const result = await submitProjectInquiry(data, honeypot);
    setSubmitting(false);
    if (result.ok) {
      setSubmitted(true);
      return;
    }
    if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) {
      setErrors(result.fieldErrors as Errors);
      scrollToFirstError();
    } else {
      setSendError(result.message);
    }
  }

  function reset() {
    setData(EMPTY);
    setErrors({});
    setSendError(null);
    setSubmitted(false);
  }

  // Rough completeness indicator for the required fields
  const required: (keyof FormData)[] = ['fullName', 'email', 'company', 'country', 'service', 'description'];
  const filled = required.filter((k) =>
    k === 'description' ? data.description.trim().length >= MIN_DESCRIPTION : data[k].trim() !== ''
  ).length;
  const completion = filled / required.length;
  const descLen = data.description.trim().length;

  return (
    <>
      <PageHero
        eyebrow="Start a Project"
        title={
          <>
            Let&apos;s build something <span className="text-gradient">meaningful.</span>
          </>
        }
        description={`Tell us about your project. We read every inquiry and respond within ${RESPONSE_TIME}, with a real answer, not a sales script.`}
        meta={[
          { label: 'AVAILABILITY', value: 'Worldwide' },
          { label: 'RESPONSE', value: RESPONSE_TIME },
        ]}
      />

      <section className="relative">
        <div className="pointer-events-none absolute inset-0 grid-bg-fine mask-fade-b opacity-70" />
        <div className="container-edge relative py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Form */}
            <div className="lg:col-span-7">
              {submitted ? (
                <Reveal>
                  <SuccessState onReset={reset} name={data.fullName} />
                </Reveal>
              ) : (
                <Reveal>
                  <form
                    onSubmit={onSubmit}
                    noValidate
                    className="relative overflow-hidden rounded-3xl border border-line bg-paper-card p-6 shadow-[0_30px_80px_-50px_rgba(23,23,23,0.35)] sm:p-10"
                  >
                    {/* Completion bar */}
                    <div className="absolute inset-x-0 top-0 h-[3px] bg-line/60">
                      <div
                        className="h-full origin-left bg-gradient-to-r from-accent via-accent-violet to-accent-cyan transition-transform duration-700 ease-out"
                        style={{ transform: `scaleX(${completion})` }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="eyebrow">Project inquiry</p>
                      <p className="font-mono text-2xs tracking-wider text-ink-faint">
                        {filled}/{required.length} REQUIRED
                      </p>
                    </div>

                    <div className="mt-10 space-y-10">
                      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                        <Field label="Full Name" required error={errors.fullName}>
                          <input
                            type="text"
                            value={data.fullName}
                            onChange={(e) => update('fullName', e.target.value)}
                            placeholder="Jane Doe"
                            autoComplete="name"
                            className={inputClass(!!errors.fullName)}
                            data-invalid={!!errors.fullName}
                          />
                        </Field>

                        <Field label="Work Email" required error={errors.email}>
                          <input
                            type="email"
                            value={data.email}
                            onChange={(e) => update('email', e.target.value)}
                            placeholder="jane@company.com"
                            autoComplete="email"
                            className={inputClass(!!errors.email)}
                            data-invalid={!!errors.email}
                          />
                        </Field>

                        <Field label="Company / Organization" required error={errors.company}>
                          <input
                            type="text"
                            value={data.company}
                            onChange={(e) => update('company', e.target.value)}
                            placeholder="Company Inc."
                            autoComplete="organization"
                            className={inputClass(!!errors.company)}
                            data-invalid={!!errors.company}
                          />
                        </Field>

                        <Field label="Country" required error={errors.country}>
                          <input
                            type="text"
                            value={data.country}
                            onChange={(e) => update('country', e.target.value)}
                            placeholder="United States"
                            autoComplete="country-name"
                            className={inputClass(!!errors.country)}
                            data-invalid={!!errors.country}
                          />
                        </Field>
                      </div>

                      <Field as="div" label="Service Required" required error={errors.service}>
                        <div className="flex flex-wrap gap-2" data-invalid={!!errors.service}>
                          {SERVICE_OPTIONS.map(({ label, icon: Icon }) => {
                            const active = data.service === label;
                            return (
                              <button
                                key={label}
                                type="button"
                                onClick={() => update('service', label)}
                                aria-pressed={active}
                                className={`group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all duration-300 ${
                                  active
                                    ? 'border-transparent bg-ink text-paper shadow-[0_10px_24px_-12px_rgba(124,58,237,0.6)]'
                                    : 'border-line-strong bg-paper text-ink-soft hover:-translate-y-0.5 hover:border-ink hover:text-ink'
                                }`}
                              >
                                {active ? (
                                  <Check className="h-3.5 w-3.5 animate-pop-in" strokeWidth={2.5} />
                                ) : (
                                  <Icon className="h-3.5 w-3.5 text-ink-faint transition-colors group-hover:text-accent" strokeWidth={2} />
                                )}
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </Field>

                      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                        <Field label="Estimated Project Budget" optional>
                          <Select
                            value={data.budget}
                            onChange={(v) => update('budget', v)}
                            placeholder="Select a range"
                            options={BUDGET_OPTIONS}
                          />
                        </Field>

                        <Field label="Project Timeline" optional>
                          <Select
                            value={data.timeline}
                            onChange={(v) => update('timeline', v)}
                            placeholder="Select a timeline"
                            options={TIMELINE_OPTIONS}
                          />
                        </Field>
                      </div>

                      <Field
                        label="Project Description"
                        required
                        error={errors.description}
                        hint={
                          <span className={descLen >= MIN_DESCRIPTION ? 'text-emerald-600' : 'text-ink-faint'}>
                            {descLen >= MIN_DESCRIPTION ? '✓ Looks good' : `${descLen}/${MIN_DESCRIPTION} min`}
                          </span>
                        }
                      >
                        <textarea
                          value={data.description}
                          onChange={(e) => update('description', e.target.value)}
                          placeholder="What are you trying to build, and what problem does it solve? Any context about your team, stack, or constraints is helpful."
                          rows={6}
                          className={`${inputClass(!!errors.description)} resize-none`}
                          data-invalid={!!errors.description}
                        />
                      </Field>

                      <Honeypot value={honeypot} onChange={setHoneypot} />
                      {sendError && <FormError message={sendError} />}

                      <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
                        <p className="flex items-center gap-2 text-2xs uppercase tracking-[0.16em] text-ink-faint">
                          <span className="live-dot bg-emerald-500" />
                          We respond within {RESPONSE_TIME}
                        </p>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="btn-primary disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {submitting ? (
                            <>
                              <LoaderCircle className="h-4 w-4 animate-spin" />
                              Sending…
                            </>
                          ) : (
                            <>
                              Send Project Inquiry
                              <ArrowUpRight className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>
                </Reveal>
              )}
            </div>

            {/* Aside */}
            <aside className="lg:col-span-4 lg:col-start-9 lg:self-start lg:sticky lg:top-28">
              <Reveal delay={1}>
                <div className="space-y-5">
                  <div className="rounded-3xl border border-line bg-paper-card p-8">
                    <p className="eyebrow">What happens next</p>
                    <ol className="relative mt-6 space-y-5">
                      <span className="absolute bottom-3 left-[11px] top-3 w-px bg-gradient-to-b from-accent via-accent-violet to-accent-cyan opacity-30" />
                      {[
                        `We review your inquiry and reply within ${RESPONSE_TIME}.`,
                        'A short call to understand context, goals, and constraints.',
                        'A written assessment of feasibility, approach, and rough scope.',
                        'A proposal if we are the right fit. No pressure if not.',
                      ].map((step, i) => (
                        <li key={i} className="group relative flex gap-4">
                          <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-paper font-mono text-[10px] font-medium text-ink-soft transition-all duration-300 group-hover:border-transparent group-hover:bg-ink group-hover:text-paper">
                            {i + 1}
                          </span>
                          <span className="text-sm leading-relaxed text-ink-soft">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Contact details live only on the Contact & Support page */}
                  <div className="relative overflow-hidden rounded-3xl bg-ink p-8 text-paper">
                    <Aurora variant="dark" className="opacity-70" />
                    <div className="relative">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 ring-1 ring-inset ring-white/10">
                        <LifeBuoy className="h-5 w-5 text-blue-300" />
                      </span>
                      <p className="mt-5 font-display text-lg font-semibold tracking-tightish">
                        Have a question, not a project?
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-white/60">
                        Find our email, quick answers, and the support form in one place.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(CONTACT_SUPPORT_PATH)}
                        className="btn-light mt-6 px-5 py-2.5"
                      >
                        Contact &amp; Support
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

function SuccessState({ onReset, name }: { onReset: () => void; name: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-paper-card p-10 text-center lg:p-16">
      <Aurora />
      <div className="relative">
        <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-[pulse-ring_2.4s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-accent-violet/30" />
          <span className="relative flex h-16 w-16 animate-pop-in items-center justify-center rounded-full bg-gradient-to-br from-accent via-accent-violet to-accent-cyan text-white shadow-[0_16px_40px_-12px_rgba(124,58,237,0.6)]">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="24"
                strokeDashoffset="24"
                style={{ animation: 'draw 0.6s 0.35s cubic-bezier(0.65,0,0.35,1) forwards' }}
              />
            </svg>
          </span>
        </div>
        <h2 className="mt-8 h-section text-3xl text-balance">
          Thank you{name ? `, ${name.split(' ')[0]}` : ''}.
        </h2>
        <p className="mx-auto mt-4 max-w-md lead text-pretty">
          Your inquiry has been received. We&apos;ll review the details and get back to you within one
          to two business days.
        </p>
        <button onClick={onReset} className="btn-secondary mt-8">
          Send another inquiry
        </button>
      </div>
    </div>
  );
}
