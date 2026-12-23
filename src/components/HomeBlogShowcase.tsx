import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  getPostPath,
  type LocalizedContent,
  type PostItem,
} from '../data/siteData';

interface HomeBlogShowcaseProps {
  posts: PostItem[];
  copy: LocalizedContent['blog'];
  onSelectPost: (postId: string) => void;
  onGoBlog: () => void;
}

/**
 * High-impact interactive blog showcase for the Home page (#blog):
 * - 1 monumental Featured Essay stage (smoothly swaps on hover/focus of the tiles below)
 * - 5 visually weighted essay tiles underneath with monochrome 16:9 covers,
 *   category, read time, title, and brief excerpt
 * - Quiet category underline filters for instant client-side exploration
 */
export function HomeBlogShowcase({
  posts,
  copy,
  onSelectPost,
  onGoBlog,
}: HomeBlogShowcaseProps) {
  const sortedPosts = useMemo(
    () =>
      [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [posts]
  );

  const defaultFeatured = sortedPosts[0];
  const [selectedCategory, setSelectedCategory] = useState<string>('__all__');
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(sortedPosts.map((p) => p.category))),
    [sortedPosts]
  );

  const secondaryPosts = useMemo(() => {
    if (selectedCategory === '__all__') {
      return sortedPosts.slice(1, 6);
    }
    return sortedPosts.filter((p) => p.category === selectedCategory);
  }, [sortedPosts, selectedCategory]);

  const spotlightPost = useMemo(() => {
    if (spotlightId) {
      const found = sortedPosts.find((p) => p.id === spotlightId);
      if (found) return found;
    }
    if (selectedCategory !== '__all__') {
      return secondaryPosts[0] ?? defaultFeatured;
    }
    return defaultFeatured;
  }, [spotlightId, selectedCategory, secondaryPosts, defaultFeatured, sortedPosts]);

  const isPreviewing = spotlightId !== null && spotlightId !== defaultFeatured.id;
  const spotlightHref = getPostPath(spotlightPost.id);

  const gridColsClass =
    secondaryPosts.length <= 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : secondaryPosts.length === 3
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5';

  return (
    <div className="w-full max-w-[1300px] mx-auto text-layer">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="eyebrow reveal mb-4">{copy.eyebrow}</span>
          <h2 className="reveal delay-1 title-shadow text-[clamp(2.2rem,4.4vw,3.6rem)] font-black tracking-[-0.025em] leading-[1.06] mb-3">
            {copy.titleStart}
            <span className="accent-it">{copy.titleAccent}</span>
          </h2>
          <p
            className="reveal delay-1 body-shadow max-w-[630px] font-light leading-[1.68]"
            style={{ color: 'var(--text-body)' }}
          >
            {copy.lead}
          </p>
        </div>

        <div className="reveal delay-2 shrink-0 flex flex-col sm:flex-row sm:items-center gap-4">
          <a
            href="/blog/"
            onClick={(e) => {
              e.preventDefault();
              onGoBlog();
            }}
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            <span>
              {copy.viewAll} ({posts.length})
            </span>
            <ArrowRight size={14} strokeWidth={2} />
          </a>
        </div>
      </div>

      {/* 1. FEATURED ESSAY STAGE (Interactive preview target) */}
      <article
        onMouseLeave={() => setSpotlightId(null)}
        className="reveal delay-2 pb-10 mb-8 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div
          key={spotlightPost.id}
          className="blog-stage-enter grid grid-cols-1 lg:grid-cols-[1.28fr_1fr] gap-7 lg:gap-12 items-center"
        >
          <a
            href={spotlightHref}
            onClick={(e) => {
              e.preventDefault();
              onSelectPost(spotlightPost.id);
            }}
            className="blog-cover-frame group relative block overflow-hidden aspect-[16/9] border"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-surface)',
            }}
          >
            <img
              src={spotlightPost.coverImage}
              alt={spotlightPost.coverAlt}
              width={960}
              height={540}
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          </a>

          <div className="min-w-0">
            <div
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 mb-4 text-[0.72rem] font-bold uppercase tracking-[0.18em] body-shadow tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span
                className="px-2.5 py-0.5 border rounded-full tracking-[0.16em]"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {isPreviewing ? copy.previewLabel : copy.featuredLabel}
              </span>
              <span>{spotlightPost.category}</span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span>{spotlightPost.readTime}</span>
              {spotlightPost.isDemo && (
                <>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span className="opacity-75">{copy.demoBadge}</span>
                </>
              )}
            </div>

            <a
              href={spotlightHref}
              onClick={(e) => {
                e.preventDefault();
                onSelectPost(spotlightPost.id);
              }}
              className="no-underline group block"
            >
              <h3
                className="title-shadow text-[clamp(1.65rem,3vw,2.65rem)] font-black leading-[1.12] tracking-[-0.025em] mb-4 transition-opacity duration-300 group-hover:opacity-82"
                style={{ color: 'var(--text-primary)' }}
              >
                {spotlightPost.title}
              </h3>
            </a>

            <p
              className="body-shadow text-[1rem] sm:text-[1.07rem] font-light leading-[1.72] mb-7 max-w-[540px]"
              style={{ color: 'var(--text-body)' }}
            >
              {spotlightPost.subtitle}
            </p>

            <a
              href={spotlightHref}
              onClick={(e) => {
                e.preventDefault();
                onSelectPost(spotlightPost.id);
              }}
              className="btn-pu btn-pu-primary btn-pu-sm"
            >
              <span>{copy.readEssay}</span>
              <ArrowRight size={14} strokeWidth={2} />
            </a>
          </div>
        </div>
      </article>

      {/* Quiet Category Underline Filter Tabs */}
      <div
        role="group"
        aria-label={copy.breadcrumbBlog}
        className="reveal delay-3 flex flex-wrap items-center justify-between gap-4 mb-6"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('__all__');
              setSpotlightId(null);
            }}
            aria-pressed={selectedCategory === '__all__'}
            className={`nav-link-pu bg-transparent border-0 cursor-pointer ${
              selectedCategory === '__all__' ? 'active' : ''
            }`}
          >
            {copy.allCategories}
            <span className="ml-1.5 opacity-60 tabular-nums">
              ({posts.length})
            </span>
          </button>

          {categories.map((category) => {
            const count = sortedPosts.filter((p) => p.category === category).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setSpotlightId(null);
                }}
                aria-pressed={active}
                className={`nav-link-pu bg-transparent border-0 cursor-pointer ${
                  active ? 'active' : ''
                }`}
              >
                {category}
                <span className="ml-1.5 opacity-60 tabular-nums">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <span
          className="hidden sm:inline text-[0.72rem] font-light tracking-[0.06em] body-shadow"
          style={{ color: 'var(--text-secondary)' }}
        >
          {secondaryPosts.length} {copy.archiveCountLabel}
        </span>
      </div>

      {/* 2. FIVE SECONDARY ESSAYS BELOW (Interactive hover/focus spotlight + real links) */}
      <div className={`reveal delay-3 grid ${gridColsClass} gap-6 lg:gap-5`}>
        {secondaryPosts.map((post, idx) => {
          const href = getPostPath(post.id);
          const isSpotlight = spotlightPost.id === post.id;
          const displayIndex =
            selectedCategory === '__all__'
              ? String(idx + 2).padStart(2, '0')
              : String(idx + 1).padStart(2, '0');

          return (
            <article
              key={post.id}
              onMouseEnter={() => setSpotlightId(post.id)}
              onFocus={() => setSpotlightId(post.id)}
              className={`blog-tile-pu pt-4 ${isSpotlight ? 'is-spotlight' : ''}`}
            >
              <a
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectPost(post.id);
                }}
                className="group block no-underline h-full"
              >
                <div
                  className="blog-cover-frame relative overflow-hidden aspect-[16/9] border mb-3.5"
                  style={{
                    borderColor: isSpotlight
                      ? 'var(--border-strong)'
                      : 'var(--border-subtle)',
                    background: 'var(--bg-surface)',
                  }}
                >
                  <img
                    src={post.coverImage}
                    alt={post.coverAlt}
                    width={480}
                    height={270}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover block transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] ${
                      isSpotlight ? 'opacity-100' : 'opacity-82 group-hover:opacity-100'
                    }`}
                  />
                </div>

                <div
                  className="flex items-center justify-between gap-2 mb-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] body-shadow tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="truncate">{post.category}</span>
                  <span className="shrink-0 opacity-75">
                    {displayIndex} · {post.readTime}
                  </span>
                </div>

                <h4
                  className="title-shadow text-[0.98rem] lg:text-[0.94rem] xl:text-[1rem] font-bold leading-[1.3] tracking-[-0.012em] mb-2 transition-opacity duration-300 group-hover:opacity-82"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {post.title}
                </h4>

                <p
                  className="body-shadow text-[0.82rem] font-light leading-[1.52] line-clamp-2 opacity-80"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {post.subtitle}
                </p>
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
