import { ArrowLeft, ArrowRight } from 'lucide-react';
import { type LocalizedContent } from '../data/siteData';

interface EditorialPageProps {
  copy: LocalizedContent;
  onGoHome: () => void;
  onGoAuthor: () => void;
  onGoBook: () => void;
  onGoCommunity: () => void;
}

/**
 * Dedicated project/editorial page (/sobre-percepcion/) presenting the
 * manifesto ("Una invitación a observar"), the three exploration areas,
 * four differentiated perspectives, and cross-links.
 */
export function EditorialPage({
  copy,
  onGoHome,
  onGoAuthor,
  onGoBook,
  onGoCommunity,
}: EditorialPageProps) {
  const page = copy.pages.editorial;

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
            {copy.nav.aboutEditorial}
          </span>
        </nav>

        {/* Hero */}
        <header
          className="pb-14 sm:pb-16 border-b max-w-[900px]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-5">{page.eyebrow}</span>
          <h1
            className="title-shadow text-[clamp(2.4rem,5.4vw,4.5rem)] font-black leading-[1.05] tracking-[-0.03em] mb-6"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.titleStart}
            <span className="accent-it">{page.titleAccent}</span>
          </h1>
          <p
            className="body-shadow text-[clamp(1.06rem,1.8vw,1.3rem)] font-light leading-[1.7] max-w-[700px]"
            style={{ color: 'var(--text-body)' }}
          >
            {page.subtitle}
          </p>
        </header>

        {/* Manifesto */}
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
          <div className="space-y-5">
            {page.manifestoParagraphs.map((p, idx) => (
              <p
                key={idx}
                className="body-shadow text-[1.06rem] sm:text-[1.14rem] font-light leading-[1.82]"
                style={{ color: 'var(--text-body)' }}
              >
                {p}
              </p>
            ))}
          </div>
          <blockquote
            className="mt-11 py-8 border-y text-[clamp(1.4rem,2.8vw,2rem)] italic font-light leading-[1.45] title-shadow"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            “{page.manifestoQuote}”
          </blockquote>
        </section>

        {/* Three Exploration Areas */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.pillarsEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.9rem,3.8vw,3.1rem)] font-black tracking-[-0.025em] leading-[1.1] mb-12 max-w-[740px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.pillarsTitle}
          </h2>

          <div className="border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {page.pillars.map((pillar) => (
              <article
                key={pillar.num}
                className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-4 md:gap-10 py-11 border-b items-start"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span
                  className="body-shadow text-[0.82rem] font-bold tracking-[0.22em] pt-1.5 tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {pillar.num}
                </span>
                <div className="max-w-[720px]">
                  <h3
                    className="title-shadow text-[clamp(1.8rem,3.6vw,2.75rem)] font-black tracking-[-0.028em] leading-[1.08] mb-3"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {pillar.title}
                    <span className="accent-it">.</span>
                  </h3>
                  <p
                    className="body-shadow text-[1.12rem] font-normal leading-[1.6] mb-3.5"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {pillar.lead}
                  </p>
                  <p
                    className="body-shadow text-[1.02rem] font-light leading-[1.8]"
                    style={{ color: 'var(--text-body)' }}
                  >
                    {pillar.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Four Differentiated Perspectives */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-4">{page.perspectivesEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.85rem,3.5vw,2.8rem)] font-black tracking-[-0.025em] leading-[1.1] mb-4 max-w-[720px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.perspectivesTitle}
          </h2>
          <p
            className="body-shadow text-[1.02rem] font-light leading-[1.72] mb-10 max-w-[680px]"
            style={{ color: 'var(--text-body)' }}
          >
            {page.perspectivesNote}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {page.perspectives.map((p, idx) => (
              <div
                key={p.name}
                className="pt-5 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span
                  className="body-shadow block text-[0.7rem] font-bold tracking-[0.2em] mb-2 tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3
                  className="title-shadow text-[1.18rem] font-bold mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {p.name}
                </h3>
                <p
                  className="body-shadow text-[0.95rem] font-light leading-[1.68]"
                  style={{ color: 'var(--text-body)' }}
                >
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Cross-links */}
        <section className="pt-16">
          <span className="eyebrow mb-4">{page.nextStepsEyebrow}</span>
          <h2
            className="title-shadow text-[clamp(1.65rem,3vw,2.4rem)] font-black tracking-[-0.02em] mb-10"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.nextStepsTitle}
          </h2>

          <div className="border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {[
              {
                href: '/sobre-erick/',
                title: page.linkAuthorTitle,
                desc: page.linkAuthorDesc,
                onClick: onGoAuthor,
              },
              {
                href: '/libros/la-clave-de-la-vibracion/',
                title: page.linkBookTitle,
                desc: page.linkBookDesc,
                onClick: onGoBook,
              },
              {
                href: '/comunidad/',
                title: page.linkCommunityTitle,
                desc: page.linkCommunityDesc,
                onClick: onGoCommunity,
              },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  item.onClick();
                }}
                className="blog-row-pu grid grid-cols-1 md:grid-cols-[280px_1fr_auto] gap-3 md:gap-8 items-baseline py-8 px-2 border-b no-underline"
              >
                <span
                  className="title-shadow text-[clamp(1.2rem,2vw,1.55rem)] font-bold tracking-[-0.015em]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.title}
                </span>
                <span
                  className="body-shadow text-[0.98rem] font-light leading-[1.65]"
                  style={{ color: 'var(--text-body)' }}
                >
                  {item.desc}
                </span>
                <span
                  aria-hidden="true"
                  className="blog-arrow-pu inline-flex justify-self-end transition-all duration-350"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <ArrowRight size={18} strokeWidth={1.8} />
                </span>
              </a>
            ))}
          </div>

          <div className="mt-12">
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
          </div>
        </section>
      </div>
    </main>
  );
}
