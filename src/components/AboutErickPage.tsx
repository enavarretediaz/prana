import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AuthorIsotipoFrame } from './PercepcionLogo';
import {
  type LocalizedContent,
  SITE_DATA,
  type ThemeMode,
} from '../data/siteData';

interface AboutErickPageProps {
  theme: ThemeMode;
  copy: LocalizedContent;
  onGoHome: () => void;
  onGoBlog: () => void;
  onGoEditorial: () => void;
  onGoBook: () => void;
  onGoCommunity: () => void;
}

/**
 * Dedicated author page (/sobre-erick/) presenting Erick Navarrete, origin &
 * motivation, investigated themes, four differentiated perspectives, guiding
 * principles, and the editorial manifesto ("Una invitación a observar").
 */
export function AboutErickPage({
  theme,
  copy,
  onGoHome,
  onGoBlog,
  onGoEditorial,
  onGoBook,
  onGoCommunity,
}: AboutErickPageProps) {
  const page = copy.pages.aboutErick;

  return (
    <main className="relative z-10 pt-[118px] sm:pt-[140px] pb-[96px] px-[6vw]">
      <div className="w-full max-w-[1120px] mx-auto text-layer">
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
            {copy.nav.aboutErick}
          </span>
        </nav>

        {/* 1. Editorial Hero & Personal Introduction */}
        <header
          className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-12 lg:gap-16 items-center text-center lg:text-left pb-16 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <AuthorIsotipoFrame theme={theme} alt={page.portraitAlt} />
            <p
              className="mt-4 text-center text-[0.72rem] font-light tracking-[0.06em] body-shadow"
              style={{ color: 'var(--text-secondary)' }}
            >
              {page.portraitNote}
            </p>
          </div>

          <div>
            <span className="eyebrow mb-4">{page.eyebrow}</span>
            <h1
              className="title-shadow text-[clamp(2.4rem,5.4vw,4.5rem)] font-black leading-[1.04] tracking-[-0.03em] mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              {page.titleStart}
              <span className="accent-it">{page.titleAccent}</span>
            </h1>
            <p
              className="body-shadow text-[0.8rem] font-bold uppercase tracking-[0.18em] mb-6"
              style={{ color: 'var(--text-secondary)' }}
            >
              {page.role}
            </p>
            <p
              className="body-shadow text-[clamp(1.06rem,1.8vw,1.28rem)] font-light leading-[1.72] max-w-[640px] mx-auto lg:mx-0 mb-5"
              style={{ color: 'var(--text-primary)' }}
            >
              {page.subtitle}
            </p>
            <div className="space-y-4 max-w-[640px] mx-auto lg:mx-0 mb-8">
              {page.introParagraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="body-shadow text-[1.02rem] font-light leading-[1.76]"
                  style={{ color: 'var(--text-body)' }}
                >
                  {p}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap gap-3.5 items-center justify-center lg:justify-start">
              <a
                href={SITE_DATA.links.amazonAuthor}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pu btn-pu-primary btn-pu-sm"
              >
                {copy.author.ctaAuthor}
              </a>
              <a
                href={SITE_DATA.links.authorSite}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pu btn-pu-ghost btn-pu-sm"
              >
                {copy.author.ctaSite}
              </a>
            </div>
          </div>
        </header>

        {/* 2. Origin & Motivation */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.trajectoryEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.8vw,3.1rem)] font-black tracking-[-0.025em] leading-[1.1] mb-12 max-w-[740px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.trajectoryTitle}
          </h2>

          <div className="border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {page.trajectory.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 md:gap-10 py-9 border-b"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span
                  className="body-shadow text-[0.74rem] font-bold uppercase tracking-[0.2em] pt-1 tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {String(idx + 1).padStart(2, '0')} · {item.period}
                </span>
                <div>
                  <h3
                    className="title-shadow text-[clamp(1.25rem,2.2vw,1.65rem)] font-bold tracking-[-0.015em] mb-3"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.heading}
                  </h3>
                  <p
                    className="body-shadow text-[1.03rem] font-light leading-[1.8] max-w-[660px]"
                    style={{ color: 'var(--text-body)' }}
                  >
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Themes Investigated */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.themesEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.6vw,2.9rem)] font-black tracking-[-0.025em] leading-[1.1] mb-12 max-w-[720px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.themesTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {page.themes.map((item) => (
              <div
                key={item.num}
                className="pt-6 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span
                  className="body-shadow block text-[0.72rem] font-bold tracking-[0.22em] mb-3 tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.num}
                </span>
                <h3
                  className="title-shadow text-[1.32rem] font-bold tracking-[-0.015em] mb-2.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.title}
                </h3>
                <p
                  className="body-shadow text-[0.99rem] font-light leading-[1.72]"
                  style={{ color: 'var(--text-body)' }}
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Perspectives Connected (4 distinct lenses) */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.perspectivesEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.6vw,2.9rem)] font-black tracking-[-0.025em] leading-[1.1] mb-4 max-w-[760px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.perspectivesTitle}
          </h2>
          <p
            className="body-shadow text-[1.03rem] font-light leading-[1.74] mb-12 max-w-[680px]"
            style={{ color: 'var(--text-body)' }}
          >
            {page.perspectivesLead}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10">
            {page.perspectives.map((persp) => (
              <div
                key={persp.label}
                className="pt-6 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <h3
                  className="title-shadow text-[1.18rem] font-bold tracking-[0.04em] uppercase mb-2.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {persp.label}
                </h3>
                <p
                  className="body-shadow text-[1rem] font-light leading-[1.74]"
                  style={{ color: 'var(--text-body)' }}
                >
                  {persp.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Guiding Principles */}
        <section
          className="py-16 sm:py-20 border-b max-w-[840px]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.principlesEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.6vw,2.9rem)] font-black tracking-[-0.025em] leading-[1.1] mb-9"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.principlesTitle}
          </h2>

          <ul
            className="list-none border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {page.principles.map((item, idx) => (
              <li
                key={idx}
                className="flex items-baseline gap-6 py-5 border-b text-[1.04rem] sm:text-[1.1rem] font-light leading-[1.72] body-shadow"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-body)',
                }}
              >
                <span
                  className="text-[0.74rem] font-bold tracking-[0.2em] shrink-0 tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. Editorial Manifesto: Una invitación a observar */}
        <section
          className="py-16 sm:py-20 border-b max-w-[820px]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.manifestoEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.8vw,3.1rem)] font-black tracking-[-0.025em] leading-[1.1] mb-8"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.manifestoTitle}
          </h2>
          <div className="space-y-5 mb-8">
            {page.manifestoParagraphs.map((p, idx) => (
              <p
                key={idx}
                className="body-shadow text-[1.06rem] sm:text-[1.12rem] font-light leading-[1.82]"
                style={{ color: 'var(--text-body)' }}
              >
                {p}
              </p>
            ))}
          </div>
          <blockquote
            className="my-10 py-7 border-y text-[clamp(1.25rem,2.4vw,1.65rem)] italic font-light leading-[1.52] title-shadow"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            “{page.philosophyQuote}”
          </blockquote>
          <a
            href="/blog/"
            onClick={(e) => {
              e.preventDefault();
              onGoBlog();
            }}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            <span>{page.ctaBlog}</span>
          </a>
        </section>

        {/* 7. Social Ecosystem Callout */}
        <section
          className="py-16 sm:py-20 border-b text-center max-w-[820px] mx-auto"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-5">{page.socialEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(2rem,4.6vw,3.6rem)] font-black tracking-[-0.03em] leading-[1.08] mb-6"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.socialTitleStart}
            <span className="accent-it">{page.socialTitleAccent}</span>
          </h2>
          <p
            className="body-shadow text-[clamp(1.02rem,1.7vw,1.2rem)] font-light leading-[1.75] mb-9 max-w-[650px] mx-auto"
            style={{ color: 'var(--text-body)' }}
          >
            {page.socialCopy}
          </p>
          <a
            href={SITE_DATA.links.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pu btn-pu-ghost"
          >
            {page.socialCta}
          </a>
        </section>

        {/* Cross-navigation links */}
        <div className="pt-14 flex flex-wrap items-center justify-between gap-4">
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

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/sobre-percepcion/"
              onClick={(e) => {
                e.preventDefault();
                onGoEditorial();
              }}
              className="btn-pu btn-pu-ghost btn-pu-sm"
            >
              {page.linkEditorial}
            </a>
            <a
              href="/libros/la-clave-de-la-vibracion/"
              onClick={(e) => {
                e.preventDefault();
                onGoBook();
              }}
              className="btn-pu btn-pu-ghost btn-pu-sm"
            >
              {page.linkBook}
            </a>
            <a
              href="/comunidad/"
              onClick={(e) => {
                e.preventDefault();
                onGoCommunity();
              }}
              className="btn-pu btn-pu-primary btn-pu-sm"
            >
              <span>{page.linkCommunity.replace(' →', '')}</span>
              <ArrowRight size={14} strokeWidth={2} />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
