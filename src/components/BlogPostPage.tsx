import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  getPostPath,
  type LocalizedContent,
  type PostItem,
} from '../data/siteData';

interface BlogPostPageProps {
  post: PostItem;
  allPosts: PostItem[];
  copy: LocalizedContent;
  onGoHome: () => void;
  onGoBlog: () => void;
  onGoExperiments?: () => void;
  onSelectPost: (postId: string) => void;
}

/**
 * Reusable SEO-friendly article page (/blog/<slug>/) supporting rich text
 * blocks, author attribution, related concepts, and recommended essays.
 */
export function BlogPostPage({
  post,
  allPosts,
  copy,
  onGoHome,
  onGoBlog,
  onGoExperiments,
  onSelectPost,
}: BlogPostPageProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [post.id]);

  // Recommend up to 2 related essays (same category first, then others)
  const recommendedPosts = allPosts
    .filter((p) => p.id !== post.id)
    .sort((a, b) => {
      const aMatch = a.category === post.category ? 0 : 1;
      const bMatch = b.category === post.category ? 0 : 1;
      return aMatch - bMatch;
    })
    .slice(0, 2);

  return (
    <main className="relative z-10 pt-[118px] sm:pt-[140px] pb-[96px] px-[6vw]">
      {/* Fixed thin reading progress bar beneath header */}
      <div
        aria-hidden="true"
        className="fixed top-[72px] lg:top-[78px] left-0 right-0 h-[2px] z-40 pointer-events-none"
        style={{ background: 'var(--border-subtle)' }}
      >
        <div
          className="h-full transition-[width] duration-100 ease-out"
          style={{
            width: `${progress}%`,
            background: 'var(--text-primary)',
          }}
        />
      </div>

      <article className="w-full max-w-[960px] mx-auto text-layer">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-9 flex flex-wrap items-center gap-2.5 text-[0.76rem] font-bold uppercase tracking-[0.16em] body-shadow"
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
          <a
            href="/blog/"
            onClick={(e) => {
              e.preventDefault();
              onGoBlog();
            }}
            className="footer-link-pu"
          >
            {copy.blog.breadcrumbBlog}
          </a>
          <span aria-hidden="true" className="opacity-45">
            /
          </span>
          <span style={{ color: 'var(--text-primary)' }}>{post.category}</span>
        </nav>

        {/* Article Header */}
        <header className="max-w-[820px] mx-auto text-center pb-10 sm:pb-12">
          <div
            className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mb-6 text-[0.74rem] font-bold uppercase tracking-[0.2em] body-shadow tabular-nums"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>{post.category}</span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>
              {copy.blog.authorPrefix} {post.author}
            </span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <time dateTime={post.publishedAt}>{post.displayDate}</time>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{post.readTime}</span>
            {post.isDemo && (
              <>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span className="opacity-75">{copy.blog.demoBadge}</span>
              </>
            )}
          </div>

          <h1
            className="title-shadow text-[clamp(2.1rem,5vw,3.95rem)] font-black leading-[1.09] tracking-[-0.025em] mb-7"
            style={{ color: 'var(--text-primary)' }}
          >
            {post.title}
          </h1>

          <p
            className="body-shadow text-[clamp(1.08rem,1.9vw,1.32rem)] font-light leading-[1.68] max-w-[680px] mx-auto"
            style={{ color: 'var(--text-body)' }}
          >
            {post.subtitle}
          </p>
        </header>

        {/* Featured 16:9 Cover Image */}
        <figure className="mb-12 sm:mb-16">
          <div
            className="overflow-hidden aspect-[16/9] border"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-surface)',
            }}
          >
            <img
              src={post.coverImage}
              alt={post.coverAlt}
              width={1280}
              height={720}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover block"
            />
          </div>
          {post.coverCaption && (
            <figcaption
              className="mt-3.5 text-center text-[0.82rem] font-light italic body-shadow"
              style={{ color: 'var(--text-secondary)' }}
            >
              {post.coverCaption}
            </figcaption>
          )}
        </figure>

        {/* Reading Column — supports paragraph, heading, quote, image, list */}
        <div className="max-w-[720px] mx-auto space-y-6">
          {post.content.map((block, idx) => {
            if (block.type === 'heading') {
              return (
                <h2
                  key={idx}
                  className="title-shadow text-[clamp(1.45rem,2.8vw,1.95rem)] font-black tracking-[-0.02em] leading-[1.24] pt-7 pb-1"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {block.text}
                </h2>
              );
            }

            if (block.type === 'quote') {
              return (
                <blockquote
                  key={idx}
                  className="my-10 py-7 border-y text-center text-[clamp(1.25rem,2.3vw,1.55rem)] italic font-light leading-[1.52] title-shadow"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  “{block.text}”
                </blockquote>
              );
            }

            if (block.type === 'image') {
              return (
                <figure key={idx} className="my-10 -mx-0 sm:-mx-8">
                  <div
                    className="overflow-hidden border"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      background: 'var(--bg-surface)',
                    }}
                  >
                    <img
                      src={block.src}
                      alt={block.alt}
                      width={block.width ?? 1200}
                      height={block.height ?? 675}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-cover block"
                    />
                  </div>
                  {block.caption && (
                    <figcaption
                      className="mt-3 text-center text-[0.82rem] font-light italic body-shadow"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }

            if (block.type === 'list') {
              return (
                <ul
                  key={idx}
                  className="pl-6 list-disc space-y-3 text-[1.06rem] sm:text-[1.1rem] font-light leading-[1.78] body-shadow"
                  style={{ color: 'var(--text-body)' }}
                >
                  {block.items.map((item, lIdx) => (
                    <li key={lIdx}>{item}</li>
                  ))}
                </ul>
              );
            }

            return (
              <p
                key={idx}
                className="body-shadow text-[1.07rem] sm:text-[1.12rem] font-light leading-[1.86]"
                style={{ color: 'var(--text-body)' }}
              >
                {block.text}
              </p>
            );
          })}
        </div>

        {/* Related Concepts & Recommended Essays */}
        <div
          className="max-w-[720px] mx-auto mt-16 pt-10 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {post.relatedConcepts.length > 0 && (
            <div className="mb-10">
              <span className="eyebrow mb-3">{copy.blog.relatedConceptsTitle}</span>
              <div className="flex flex-wrap gap-2.5">
                {post.relatedConcepts.map((concept) => (
                  <span
                    key={concept}
                    className="px-3.5 py-1.5 rounded-full border text-[0.78rem] font-light body-shadow"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-body)',
                    }}
                  >
                    {concept}
                  </span>
                ))}
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-1.5 rounded-full border text-[0.74rem] uppercase tracking-[0.12em] body-shadow"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div
            className="pt-8 border-t mb-10"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <p
              className="title-shadow text-[1.2rem] font-black mb-2.5"
              style={{ color: 'var(--text-primary)' }}
            >
              {copy.drawer.interestedTitle}
            </p>
            <p
              className="body-shadow text-[0.98rem] font-light leading-[1.68] mb-6 max-w-[560px]"
              style={{ color: 'var(--text-body)' }}
            >
              {copy.blog.archiveLead}
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="/blog/"
                onClick={(e) => {
                  e.preventDefault();
                  onGoBlog();
                }}
                className="btn-pu btn-pu-primary btn-pu-sm"
              >
                <ArrowLeft size={14} strokeWidth={1.8} />
                <span>{copy.blog.backToBlog}</span>
              </a>
              {onGoExperiments && (
                <a
                  href="/experimentos/"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoExperiments();
                  }}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  {copy.experimentsSection.cta}
                </a>
              )}
            </div>
          </div>

          {recommendedPosts.length > 0 && (
            <div
              className="pt-8 border-t"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span className="eyebrow mb-4">{copy.blog.recommendedTitle}</span>
              <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {recommendedPosts.map((rec) => {
                  const recHref = getPostPath(rec.id);
                  return (
                    <a
                      key={rec.id}
                      href={recHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectPost(rec.id);
                      }}
                      className="group flex items-baseline justify-between gap-6 no-underline py-4 border-b last:border-b-0"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="min-w-0">
                        <span
                          className="block text-[0.68rem] font-bold uppercase tracking-[0.16em] mb-1"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {rec.category} · {rec.readTime}
                        </span>
                        <span
                          className="title-shadow text-[clamp(1.15rem,2.1vw,1.5rem)] font-bold leading-[1.28] tracking-[-0.015em] transition-opacity duration-300 group-hover:opacity-80"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {rec.title}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className="shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <ArrowRight size={18} strokeWidth={1.8} />
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </article>
    </main>
  );
}
