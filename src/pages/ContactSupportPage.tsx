import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Globe,
  KeyRound,
  LifeBuoy,
  LoaderCircle,
  Mail,
  Rocket,
  Send,
} from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/PageHero';
import { SectionHeading } from '@/components/SectionHeading';
import { Aurora } from '@/components/Aurora';
import { Field, FormError, Honeypot } from '@/components/FormFields';
import { submitSupportMessage } from '@/lib/api';
import { inputClass } from '@/lib/formStyles';
import { navigate } from '@/lib/router';
import { HUES, glowStyle } from '@/lib/hues';
import { CONTACT_EMAIL, RESPONSE_TIME } from '@/lib/contact';
import { MIN_SUPPORT_MESSAGE, SUPPORT_TOPICS } from '@/lib/support';

// Answers restate facts published elsewhere on the site (About, Approach, Services).
const FAQ = [
  {
    q: 'How quickly will I hear back?',
    a: `We reply to every message within ${RESPONSE_TIME}, with a real answer from the people doing the work.`,
  },
  {
    q: 'Do you support systems after launch?',
    a: 'Yes. Ongoing support and optimization is the final phase of our lifecycle: we observe real usage, improve quality, and evolve the system as your needs change.',
  },
  {
    q: 'How can we work together?',
    a: 'Engagements are flexible: a defined project, an ongoing retainer, or an embedded team.',
  },
  {
    q: 'Where are you based?',
    a: 'We are remote-first and work with teams worldwide, using time-zone-aware handoffs for continuous progress.',
  },
];

type SupportData = { name: string; email: string; topic: string; message: string };
type SupportErrors = Partial<Record<keyof SupportData, string>>;
const EMPTY: SupportData = { name: '', email: '', topic: '', message: '' };

export function ContactSupportPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact & Support"
        title={
          <>
            Get in touch. <span className="text-gradient">We&apos;re here to help.</span>
          </>
        }
        description={`Reach us directly, find quick answers, or send a message about an existing project. The right person will get back to you within ${RESPONSE_TIME}.`}
      >
        <Reveal delay={3}>
          <button
            type="button"
            onClick={() => navigate('/about')}
            className="touch-target group mt-10 inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to About
          </button>
        </Reveal>
      </PageHero>
      <ContactDetails />
      <ClientPortalBanner />
      <SupportForm />
    </>
  );
}

/* ───────────────────────── Existing clients → portal ───────────────────────── */

function ClientPortalBanner() {
  return (
    <section className="pb-16 lg:pb-20">
      <div className="container-edge">
        <Reveal>
          <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl bg-ink p-8 text-paper sm:flex-row sm:items-center sm:p-10">
            <Aurora variant="dark" className="opacity-70" />
            <div className="relative flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 ring-1 ring-inset ring-white/10">
                <KeyRound className="h-5 w-5 text-blue-300" />
              </span>
              <div>
                <p className="font-display text-xl font-semibold tracking-tightish">Existing client?</p>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-white/60">
                  Log in to the client portal to follow your projects, download files, check invoices and track
                  your support requests.
                </p>
              </div>
            </div>
            <button type="button" onClick={() => navigate('/login')} className="btn-light relative shrink-0">
              Log in to the portal
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── Contact details ───────────────────────── */

function ContactDetails() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  }

  const card =
    'spotlight group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-paper-card p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(23,23,23,0.22)]';

  return (
    <section>
      <div className="container-edge py-20 lg:py-24">
        <SectionHeading eyebrow="Contact" title="Reach us directly." />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Email */}
          <Reveal delay={1} className="sm:col-span-2 lg:col-span-1">
            <div style={glowStyle('blue')} className={card}>
              <span className={`icon-tile ${HUES.blue.tile}`}>
                <Mail className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-6 text-sm text-ink-muted">Email</p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-1 break-all font-display text-lg font-semibold tracking-tightish text-ink transition-colors hover:text-accent"
              >
                {CONTACT_EMAIL}
              </a>
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <a href={`mailto:${CONTACT_EMAIL}`} className="btn-primary px-4 py-2 text-xs touch:py-2.5">
                  Email us
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-xs font-medium text-ink-soft touch:py-2.5 transition-all hover:border-ink hover:text-ink"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </Reveal>

          {/* Response time */}
          <Reveal delay={2}>
            <div style={glowStyle('violet')} className={card}>
              <span className={`icon-tile ${HUES.violet.tile}`}>
                <Clock className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-6 text-sm text-ink-muted">Response time</p>
              <p className="mt-1 font-display text-lg font-semibold tracking-tightish text-ink">{RESPONSE_TIME}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Every message gets a real answer from the people doing the work.
              </p>
            </div>
          </Reveal>

          {/* Availability */}
          <Reveal delay={3}>
            <div style={glowStyle('cyan')} className={card}>
              <span className={`icon-tile ${HUES.cyan.tile}`}>
                <Globe className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-6 text-sm text-ink-muted">Availability</p>
              <p className="mt-1 font-display text-lg font-semibold tracking-tightish text-ink">Worldwide, remote-first</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Time-zone-aware handoffs keep work moving across regions.
              </p>
            </div>
          </Reveal>

          {/* New project */}
          <Reveal delay={4}>
            <button
              type="button"
              onClick={() => navigate('/start-project')}
              style={glowStyle('emerald')}
              className={`${card} w-full text-left`}
            >
              <span className={`icon-tile ${HUES.emerald.tile} ${HUES.emerald.tileHover}`}>
                <Rocket className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-6 text-sm text-ink-muted">Planning something new?</p>
              <p className="mt-1 font-display text-lg font-semibold tracking-tightish text-ink">Start a Project</p>
              <span className={`mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium ${HUES.emerald.text}`}>
                Tell us about it
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Support: FAQ + form ───────────────────────── */

function SupportForm() {
  const [data, setData] = useState<SupportData>(EMPTY);
  const [errors, setErrors] = useState<SupportErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');

  function update<K extends keyof SupportData>(key: K, value: SupportData[K]) {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): SupportErrors {
    const e: SupportErrors = {};
    if (!data.name.trim()) e.name = 'Please enter your name.';
    if (!data.email.trim()) e.email = 'Please enter your email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = 'Please enter a valid email.';
    if (!data.topic) e.topic = 'Please choose a topic.';
    if (!data.message.trim()) e.message = 'Please describe your question.';
    else if (data.message.trim().length < MIN_SUPPORT_MESSAGE) e.message = 'A few more details would help us answer.';
    return e;
  }

  function scrollToFirstError() {
    window.requestAnimationFrame(() =>
      document.querySelector('#support [data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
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
    const result = await submitSupportMessage(data, honeypot);
    setSubmitting(false);
    if (result.ok) {
      setSubmitted(true);
      return;
    }
    if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) {
      setErrors(result.fieldErrors as SupportErrors);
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

  const msgLen = data.message.trim().length;

  return (
    <section id="support" className="relative scroll-mt-24 border-t border-line bg-paper-warm/50">
      <div className="pointer-events-none absolute inset-0 grid-bg-fine mask-fade-b" />
      <div className="container-edge relative py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Intro + FAQ */}
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Support"
              title={
                <>
                  Questions? <span className="text-gradient">Ask us anything.</span>
                </>
              }
              description="Already working with us, or have a question about how we work? Check the quick answers below or send a message, and the right person will get back to you."
            />

            <Reveal delay={2}>
              <div className="mt-10 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper-card">
                {FAQ.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-[15px] font-medium text-ink transition-colors hover:bg-paper [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <ChevronDown className="h-4 w-4 shrink-0 text-ink-faint transition-transform duration-300 group-open:rotate-180" />
                    </summary>
                    <p className="animate-fade-up px-6 pb-5 text-sm leading-relaxed text-ink-muted">{item.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Form */}
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal delay={1}>
              {submitted ? (
                <div className="relative overflow-hidden rounded-3xl border border-line bg-paper-card p-10 text-center lg:p-14">
                  <Aurora />
                  <div className="relative">
                    <span className="mx-auto flex h-14 w-14 animate-pop-in items-center justify-center rounded-full bg-gradient-to-br from-accent via-accent-violet to-accent-cyan text-white shadow-[0_16px_40px_-12px_rgba(124,58,237,0.6)]">
                      <Check className="h-6 w-6" strokeWidth={2.5} />
                    </span>
                    <h3 className="mt-7 h-section text-2xl text-balance">
                      Thanks{data.name ? `, ${data.name.split(' ')[0]}` : ''}. We&apos;ve got your message.
                    </h3>
                    <p className="mx-auto mt-3 max-w-sm body-soft text-pretty">
                      We&apos;ll reply to {data.email || 'your email'} within {RESPONSE_TIME}.
                    </p>
                    <button type="button" onClick={reset} className="btn-secondary mt-8">
                      Ask another question
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  noValidate
                  className="rounded-3xl border border-line bg-paper-card p-6 shadow-[0_30px_80px_-50px_rgba(23,23,23,0.35)] sm:p-10"
                >
                  <div className="flex items-center gap-3">
                    <span className="icon-tile h-10 w-10 bg-blue-50 text-accent ring-1 ring-inset ring-blue-100">
                      <LifeBuoy className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="font-display text-base font-semibold tracking-tightish text-ink">Support request</p>
                      <p className="text-xs text-ink-muted">We reply within {RESPONSE_TIME}</p>
                    </div>
                  </div>

                  <div className="mt-8 space-y-8">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <Field label="Name" required error={errors.name}>
                        <input
                          type="text"
                          value={data.name}
                          onChange={(e) => update('name', e.target.value)}
                          placeholder="Jane Doe"
                          autoComplete="name"
                          className={inputClass(!!errors.name)}
                          data-invalid={!!errors.name}
                        />
                      </Field>
                      <Field label="Email" required error={errors.email}>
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
                    </div>

                    <Field as="div" label="Topic" required error={errors.topic}>
                      <div className="flex flex-wrap gap-2" data-invalid={!!errors.topic}>
                        {SUPPORT_TOPICS.map(({ label, icon: Icon }) => {
                          const active = data.topic === label;
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() => update('topic', label)}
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

                    <Field
                      label="How can we help?"
                      required
                      error={errors.message}
                      hint={
                        <span className={msgLen >= MIN_SUPPORT_MESSAGE ? 'text-emerald-600' : 'text-ink-faint'}>
                          {msgLen >= MIN_SUPPORT_MESSAGE ? '✓ Looks good' : `${msgLen}/${MIN_SUPPORT_MESSAGE} min`}
                        </span>
                      }
                    >
                      <textarea
                        value={data.message}
                        onChange={(e) => update('message', e.target.value)}
                        placeholder="Describe your question or issue. If it relates to an existing project, include the project name and what you're seeing."
                        rows={5}
                        className={`${inputClass(!!errors.message)} resize-none`}
                        data-invalid={!!errors.message}
                      />
                    </Field>

                    <Honeypot value={honeypot} onChange={setHoneypot} />
                    {sendError && <FormError message={sendError} />}

                    <div className="flex justify-end border-t border-line pt-6">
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
                            Send support request
                            <Send className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
