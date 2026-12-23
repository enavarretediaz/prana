import { type FormEvent, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import {
  type Language,
  type LocalizedContent,
  SITE_DATA,
  WEB3FORMS_ACCESS_KEY,
} from '../data/siteData';

interface CommunityPageProps {
  lang: Language;
  copy: LocalizedContent;
  onGoHome: () => void;
  onGoBlog: () => void;
  onGoPrivacy: () => void;
}

const TOTAL_STEPS = 4;

/**
 * Dedicated multi-step community waitlist page (/comunidad/) integrated with
 * Web3Forms (POST https://api.web3forms.com/submit). Features 4 fluid steps,
 * per-step validation, top progress bar, required RGPD consent linking to
 * /politica-de-privacidad/, and clean sending/success/error states.
 */
export function CommunityPage({
  lang,
  copy,
  onGoHome,
  onGoBlog,
  onGoPrivacy,
}: CommunityPageProps) {
  const page = copy.pages.communityPage;

  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState<string[]>([]);
  const [format, setFormat] = useState('');
  const [topic, setTopic] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const toggleInterest = (option: string) => {
    setErrorMsg(null);
    setInterests((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const handleNext = () => {
    setErrorMsg(null);
    if (step === 1 && interests.length === 0) {
      setErrorMsg(page.step1.errorRequired);
      return;
    }
    if (step === 2 && !format) {
      setErrorMsg(page.step2.errorRequired);
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setErrorMsg(null);
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (step < TOTAL_STEPS) {
      handleNext();
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setErrorMsg(page.step4.errorName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg(page.step4.errorEmail);
      return;
    }
    if (!consent) {
      setErrorMsg(page.step4.errorConsent);
      return;
    }

    const trimmedKey = (WEB3FORMS_ACCESS_KEY || '').trim();
    if (!trimmedKey || trimmedKey === 'TU_ACCESS_KEY_DE_WEB3FORMS') {
      setStatus('error');
      setErrorMsg(
        lang === 'es'
          ? `Falta configurar tu clave de Web3Forms en src/data/siteData.ts (WEB3FORMS_ACCESS_KEY). Mientras tanto puedes escribirnos a ${SITE_DATA.email}.`
          : `Your Web3Forms key is not configured yet in src/data/siteData.ts (WEB3FORMS_ACCESS_KEY). In the meantime, write to ${SITE_DATA.email}.`
      );
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: trimmedKey,
          subject: `Nueva solicitud Comunidad — ${SITE_DATA.brandName}`,
          from_name: SITE_DATA.brandName,
          name: cleanName,
          email: cleanEmail,
          intereses: interests.join(', '),
          formato_preferido: format,
          tema_o_pregunta: topic.trim() || '(Sin respuesta)',
          consentimiento_rgpd: 'Sí — Política de Privacidad aceptada',
          idioma: lang,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (
        response.status === 429 ||
        (data?.message && /rate/i.test(data.message))
      ) {
        setStatus('error');
        setErrorMsg(
          lang === 'es'
            ? `Se ha superado temporalmente el límite de envíos. Espera unos minutos e inténtalo de nuevo o escríbenos a ${SITE_DATA.email}.`
            : `The submission rate limit was temporarily reached. Please wait a few minutes and try again, or write to ${SITE_DATA.email}.`
        );
        return;
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Request failed');
      }

      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg(page.errorSubmit);
    }
  };

  const progressPercent = status === 'success' ? 100 : (step / TOTAL_STEPS) * 100;

  return (
    <main className="relative z-10 pt-[118px] sm:pt-[140px] pb-[96px] px-[6vw] min-h-[82vh]">
      <div className="w-full max-w-[760px] mx-auto text-layer">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-10 flex flex-wrap items-center gap-2.5 text-[0.76rem] font-bold uppercase tracking-[0.16em] body-shadow"
          style={{ color: 'var(--text-secondary)' }}
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
            className="footer-link-pu"
          >
            {copy.blog.breadcrumbHome}
          </a>
          <span aria-hidden="true" className="opacity-45">
            /
          </span>
          <span aria-current="page" style={{ color: 'var(--text-primary)' }}>
            {copy.nav.community}
          </span>
        </nav>

        {/* Page Hero */}
        <header className="mb-11">
          <span className="eyebrow mb-4">{page.eyebrow}</span>
          <h1
            className="title-shadow text-[clamp(2.35rem,5.2vw,4.2rem)] font-black leading-[1.06] tracking-[-0.03em] mb-5"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.titleStart}
            <span className="accent-it">{page.titleAccent}</span>
          </h1>
          <p
            className="body-shadow text-[clamp(1.02rem,1.65vw,1.18rem)] font-light leading-[1.72] max-w-[640px]"
            style={{ color: 'var(--text-body)' }}
          >
            {page.lead}
          </p>
        </header>

        {/* Top Progress Bar */}
        <div className="mb-10">
          <div
            className="flex items-center justify-between text-[0.72rem] font-bold uppercase tracking-[0.18em] mb-3 tabular-nums body-shadow"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>
              {status === 'success'
                ? page.success.eyebrow
                : `${page.stepLabel} ${step} ${page.ofLabel} ${TOTAL_STEPS}`}
            </span>
            <span>{Math.round(progressPercent)}%</span>
          </div>
          <div
            className="h-[2px] w-full overflow-hidden"
            style={{ background: 'var(--border-subtle)' }}
          >
            <div
              className="h-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                width: `${progressPercent}%`,
                background: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        {status === 'success' ? (
          <section
            aria-live="polite"
            className="blog-stage-enter py-12 border-y"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div
              className="inline-flex items-center justify-center w-11 h-11 rounded-full border mb-6"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <Check size={20} strokeWidth={2} />
            </div>
            <h2
              className="title-shadow text-[clamp(1.75rem,3.6vw,2.65rem)] font-black tracking-[-0.025em] leading-[1.12] mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              {page.success.title}
            </h2>
            <p
              className="body-shadow text-[1.06rem] font-light leading-[1.75] max-w-[580px] mb-9"
              style={{ color: 'var(--text-body)' }}
            >
              {page.success.message}
            </p>
            <div className="flex flex-wrap gap-3.5 items-center">
              <a
                href="/blog/"
                onClick={(e) => {
                  e.preventDefault();
                  onGoBlog();
                }}
                className="btn-pu btn-pu-primary btn-pu-sm"
              >
                {page.success.goBlog}
              </a>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome();
                }}
                className="btn-pu btn-pu-ghost btn-pu-sm"
              >
                <ArrowLeft size={14} strokeWidth={1.8} />
                <span>{page.success.backHome}</span>
              </a>
            </div>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="pt-8 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {/* STEP 1 — Multi-select interests */}
            {step === 1 && (
              <fieldset key="step-1" className="blog-stage-enter border-0 p-0 m-0">
                <legend className="sr-only">{page.step1.title}</legend>
                <span className="eyebrow mb-3">{page.step1.eyebrow}</span>
                <h2
                  className="title-shadow text-[clamp(1.5rem,3vw,2.15rem)] font-black tracking-[-0.02em] leading-[1.18] mb-2.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {page.step1.title}
                </h2>
                <p
                  className="body-shadow text-[0.95rem] font-light mb-7"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {page.step1.hint}
                </p>

                <div className="grid gap-3">
                  {page.step1.options.map((option) => {
                    const checked = interests.includes(option);
                    return (
                      <label
                        key={option}
                        className="flex items-center justify-between gap-4 px-5 py-4 border rounded-[10px] cursor-pointer transition-all duration-300"
                        style={{
                          borderColor: checked
                            ? 'var(--text-primary)'
                            : 'var(--border-subtle)',
                          background: checked
                            ? 'var(--bg-surface-alt)'
                            : 'transparent',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInterest(option)}
                          className="sr-only"
                        />
                        <span className="text-[0.98rem] sm:text-[1.02rem] font-normal leading-[1.4]">
                          {option}
                        </span>
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-250"
                          style={{
                            borderColor: checked
                              ? 'var(--text-primary)'
                              : 'var(--border-strong)',
                            background: checked
                              ? 'var(--btn-primary-bg)'
                              : 'transparent',
                            color: checked ? 'var(--btn-primary-fg)' : 'transparent',
                          }}
                        >
                          <Check size={12} strokeWidth={2.6} />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* STEP 2 — Single-select format */}
            {step === 2 && (
              <fieldset key="step-2" className="blog-stage-enter border-0 p-0 m-0">
                <legend className="sr-only">{page.step2.title}</legend>
                <span className="eyebrow mb-3">{page.step2.eyebrow}</span>
                <h2
                  className="title-shadow text-[clamp(1.5rem,3vw,2.15rem)] font-black tracking-[-0.02em] leading-[1.18] mb-2.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {page.step2.title}
                </h2>
                <p
                  className="body-shadow text-[0.95rem] font-light mb-7"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {page.step2.hint}
                </p>

                <div className="grid gap-3">
                  {page.step2.options.map((option) => {
                    const selected = format === option;
                    return (
                      <label
                        key={option}
                        className="flex items-center justify-between gap-4 px-5 py-4 border rounded-[10px] cursor-pointer transition-all duration-300"
                        style={{
                          borderColor: selected
                            ? 'var(--text-primary)'
                            : 'var(--border-subtle)',
                          background: selected
                            ? 'var(--bg-surface-alt)'
                            : 'transparent',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <input
                          type="radio"
                          name="community-format"
                          value={option}
                          checked={selected}
                          onChange={() => {
                            setFormat(option);
                            setErrorMsg(null);
                          }}
                          className="sr-only"
                        />
                        <span className="text-[0.98rem] sm:text-[1.02rem] font-normal leading-[1.4]">
                          {option}
                        </span>
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-250"
                          style={{
                            borderColor: selected
                              ? 'var(--text-primary)'
                              : 'var(--border-strong)',
                          }}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full transition-transform duration-200"
                            style={{
                              background: 'var(--text-primary)',
                              transform: selected ? 'scale(1)' : 'scale(0)',
                            }}
                          />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* STEP 3 — Optional open textarea */}
            {step === 3 && (
              <div key="step-3" className="blog-stage-enter">
                <div className="flex items-center gap-3 mb-3">
                  <span className="eyebrow">{page.step3.eyebrow}</span>
                  <span
                    className="text-[0.65rem] font-bold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full border"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {page.step3.optionalTag}
                  </span>
                </div>
                <label
                  htmlFor="community-topic"
                  className="block title-shadow text-[clamp(1.5rem,3vw,2.15rem)] font-black tracking-[-0.02em] leading-[1.18] mb-2.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {page.step3.title}
                </label>
                <p
                  className="body-shadow text-[0.95rem] font-light mb-6"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {page.step3.hint}
                </p>

                <textarea
                  id="community-topic"
                  rows={5}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder={page.step3.placeholder}
                  className="waitlist-input w-full px-5 py-4 rounded-[12px] text-[0.98rem] font-light leading-[1.65] outline-none resize-y"
                />
              </div>
            )}

            {/* STEP 4 — Contact details + Required RGPD consent */}
            {step === 4 && (
              <div key="step-4" className="blog-stage-enter space-y-6">
                <div>
                  <span className="eyebrow mb-3">{page.step4.eyebrow}</span>
                  <h2
                    className="title-shadow text-[clamp(1.5rem,3vw,2.15rem)] font-black tracking-[-0.02em] leading-[1.18]"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {page.step4.title}
                  </h2>
                </div>

                <div>
                  <label
                    htmlFor="community-name"
                    className="block text-[0.76rem] font-bold uppercase tracking-[0.16em] mb-2.5 body-shadow"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {page.step4.nameLabel} *
                  </label>
                  <input
                    id="community-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={page.step4.namePlaceholder}
                    className="waitlist-input w-full px-5 py-3.5 rounded-full text-[0.96rem] outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="community-email"
                    className="block text-[0.76rem] font-bold uppercase tracking-[0.16em] mb-2.5 body-shadow"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {page.step4.emailLabel} *
                  </label>
                  <input
                    id="community-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={page.step4.emailPlaceholder}
                    className="waitlist-input w-full px-5 py-3.5 rounded-full text-[0.96rem] outline-none"
                  />
                </div>

                <label
                  className="flex items-start gap-3.5 pt-3 cursor-pointer select-none"
                  style={{ color: 'var(--text-body)' }}
                >
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className="mt-1 w-4 h-4 shrink-0 accent-current cursor-pointer"
                  />
                  <span className="text-[0.88rem] font-light leading-[1.6] body-shadow">
                    {page.step4.consentPrefix}
                    <a
                      href="/politica-de-privacidad/"
                      onClick={(e) => {
                        e.preventDefault();
                        onGoPrivacy();
                      }}
                      className="underline underline-offset-4 font-normal"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {page.step4.consentLink}
                    </a>
                    {page.step4.consentSuffix}
                  </span>
                </label>
              </div>
            )}

            {/* Inline Validation / Network Error Feedback */}
            <div
              role="alert"
              aria-live="polite"
              className="mt-6 min-h-[22px] text-[0.9rem] font-normal body-shadow"
              style={{ color: 'var(--error-text)' }}
            >
              {errorMsg || ''}
            </div>

            {/* Wizard Navigation Controls */}
            <div
              className="mt-6 pt-7 border-t flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={status === 'submitting'}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  {page.prev}
                </button>
              ) : (
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoHome();
                  }}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  <ArrowLeft size={14} strokeWidth={1.8} />
                  <span>{copy.blog.backToHome}</span>
                </a>
              )}

              {step < TOTAL_STEPS ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-pu btn-pu-primary btn-pu-sm"
                >
                  {page.next}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="btn-pu btn-pu-primary btn-pu-sm disabled:opacity-60"
                >
                  {status === 'submitting' ? page.submitting : page.submit}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
