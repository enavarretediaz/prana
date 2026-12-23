import { ArrowLeft } from 'lucide-react';
import { BookCover3D } from './BookCover3D';
import {
  type LocalizedContent,
  SITE_DATA,
  type ThemeMode,
} from '../data/siteData';

interface BookPageProps {
  theme: ThemeMode;
  copy: LocalizedContent;
  onGoHome: () => void;
  onGoAuthor: () => void;
}

/**
 * Dedicated Obras / Books page (/libros/la-clave-de-la-vibracion/) showcasing
 * Erick Navarrete's published book with BookCover3D, grounded synopsis, and
 * configurable purchase link without inventing placeholder titles.
 */
export function BookPage({
  theme,
  copy,
  onGoHome,
  onGoAuthor,
}: BookPageProps) {
  const page = copy.pages.bookLanding;

  return (
    <main className="relative z-10 pt-[118px] sm:pt-[140px] pb-[96px] px-[6vw]">
      <div className="w-full max-w-[1160px] mx-auto text-layer">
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
            {page.breadcrumb}
          </span>
        </nav>

        {/* Obras Section Intro */}
        <header
          className="pb-12 mb-14 border-b max-w-[840px]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.eyebrow}</span>
          <h1
            className="title-shadow text-[clamp(2.45rem,5.4vw,4.5rem)] font-black leading-[1.04] tracking-[-0.03em] mb-5"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.pageTitleStart}
            <span className="accent-it">{page.pageTitleAccent}</span>
          </h1>
          <p
            className="body-shadow text-[clamp(1.04rem,1.7vw,1.22rem)] font-light leading-[1.72]"
            style={{ color: 'var(--text-body)' }}
          >
            {page.pageLead}
          </p>
        </header>

        {/* Published Work: La clave de la vibración */}
        <section
          className="grid grid-cols-1 lg:grid-cols-[345px_1fr] gap-12 lg:gap-16 items-center text-center lg:text-left pb-16 sm:pb-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <BookCover3D
              theme={theme}
              ariaLabel={copy.book.coverAria}
              imageSrc={SITE_DATA.assets.bookCover}
              imageAlt={copy.book.coverAlt}
              href={SITE_DATA.links.amazonBook}
            />
          </div>

          <div>
            <span className="eyebrow mb-3">{page.authorLabel}</span>
            <h2
              className="title-shadow text-[clamp(2.2rem,4.6vw,3.8rem)] font-black leading-[1.06] tracking-[-0.03em] mb-3"
              style={{ color: 'var(--text-primary)' }}
            >
              {page.titleStart}
              <span className="accent-it">{page.titleAccent}</span>
            </h2>
            <p
              className="body-shadow text-[0.82rem] font-bold uppercase tracking-[0.18em] mb-6"
              style={{ color: 'var(--text-secondary)' }}
            >
              {page.subtitle}
            </p>
            <p
              className="body-shadow text-[clamp(1.06rem,1.7vw,1.22rem)] font-light leading-[1.72] max-w-[600px] mx-auto lg:mx-0 mb-9"
              style={{ color: 'var(--text-body)' }}
            >
              {page.lead}
            </p>
            <div className="flex flex-wrap gap-3.5 items-center justify-center lg:justify-start">
              <a
                href={SITE_DATA.links.amazonBook}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pu btn-pu-primary"
              >
                {page.ctaBuy}
              </a>
              <a
                href="/sobre-erick/"
                onClick={(e) => {
                  e.preventDefault();
                  onGoAuthor();
                }}
                className="btn-pu btn-pu-ghost"
              >
                {page.ctaAuthor}
              </a>
            </div>
          </div>
        </section>

        {/* Full Synopsis & Core Thesis */}
        <section
          className="py-16 sm:py-20 border-b max-w-[820px]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.synopsisEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.8vw,3rem)] font-black tracking-[-0.025em] leading-[1.1] mb-8"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.synopsisTitle}
          </h2>
          <div className="space-y-5">
            {page.synopsisParagraphs.map((p, idx) => (
              <p
                key={idx}
                className="body-shadow text-[1.06rem] sm:text-[1.13rem] font-light leading-[1.84]"
                style={{ color: 'var(--text-body)' }}
              >
                {p}
              </p>
            ))}
          </div>
          <blockquote
            className="mt-11 py-8 border-y text-[clamp(1.3rem,2.5vw,1.75rem)] italic font-light leading-[1.48] title-shadow"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            “{page.synopsisQuote}”
          </blockquote>
        </section>

        {/* Reading Focus */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.forWhoEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.6vw,2.85rem)] font-black tracking-[-0.025em] leading-[1.1] mb-10 max-w-[720px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.forWhoTitle}
          </h2>

          <ul
            className="list-none border-t max-w-[820px]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {page.forWhoItems.map((item, idx) => (
              <li
                key={idx}
                className="flex items-baseline gap-6 py-6 border-b text-[1.06rem] sm:text-[1.12rem] font-light leading-[1.7] body-shadow"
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

        {/* Themes */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.insideEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.6vw,2.85rem)] font-black tracking-[-0.025em] leading-[1.1] mb-12 max-w-[720px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.insideTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10">
            {page.insideItems.map((item) => (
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
                  className="title-shadow text-[1.28rem] font-bold tracking-[-0.015em] mb-2.5"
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

        {/* Upcoming Works Note */}
        <section
          className="py-14 border-b max-w-[760px]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-3">{page.upcomingEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.5rem,3vw,2.2rem)] font-black tracking-[-0.02em] mb-3"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.upcomingTitle}
          </h2>
          <p
            className="body-shadow text-[1rem] font-light leading-[1.74]"
            style={{ color: 'var(--text-body)' }}
          >
            {page.upcomingCopy}
          </p>
        </section>

        {/* Closing Purchase CTA */}
        <section className="pt-16 text-center max-w-[740px] mx-auto">
          <h2
            className="title-shadow text-[clamp(2rem,4.4vw,3.3rem)] font-black tracking-[-0.03em] leading-[1.08] mb-5"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.closingTitle}
          </h2>
          <p
            className="body-shadow text-[1.06rem] sm:text-[1.15rem] font-light leading-[1.72] mb-9"
            style={{ color: 'var(--text-body)' }}
          >
            {page.closingCopy}
          </p>
          <div className="flex flex-wrap gap-4 items-center justify-center">
            <a
              href={SITE_DATA.links.amazonBook}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pu btn-pu-primary"
            >
              {page.closingCta}
            </a>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onGoHome();
              }}
              className="btn-pu btn-pu-ghost"
            >
              <ArrowLeft size={14} strokeWidth={1.8} />
              <span>{copy.blog.backToHome}</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
