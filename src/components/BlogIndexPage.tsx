import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import {
  getPostPath,
  type LocalizedContent,
  type PostItem,
  SITE_DATA,
} from '../data/siteData';

interface BlogIndexPageProps {
  posts: PostItem[];
  copy: LocalizedContent;
  initialCategory?: string | null;
  onGoHome: () => void;
  onSelectPost: (postId: string) => void;
}

/**
 * Dedicated SEO-friendly editorial library (/blog/) with:
 * - Instant keyword search across titles, excerpts, tags, and content
 * - Category filter tabs (Percepción, Consciencia, Existencia)
 * - Chronological sort toggle (newest / oldest)
 * - Featured essay stage at top and editorial rows underneath
 */
export function BlogIndexPage({
  posts,
  copy,
  initialCategory = null,
  onGoHome,
  onSelectPost,
}: BlogIndexPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory || '__all__'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      setSpotlightId(null);
    }
  }, [initialCategory]);

  const sortedPosts = useMemo(
    () =>
      [...posts].sort((a, b) =>
        sortOrder === 'newest'
          ? b.publishedAt.localeCompare(a.publishedAt)
          : a.publishedAt.localeCompare(b.publishedAt)
      ),
    [posts, sortOrder]
  );

  const categories = useMemo(
    () => Array.from(new Set(posts.map((p) => p.category))),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedPosts.filter((post) => {
      const matchesCat =
        selectedCategory === '__all__' || post.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const inTitle = post.title.toLowerCase().includes(q);
      const inSub = post.subtitle.toLowerCase().includes(q);
      const inTags = post.tags.some((t) => t.toLowerCase().includes(q));
      const inConcepts = post.relatedConcepts.some((c) =>
        c.toLowerCase().includes(q)
      );
      const inCat = post.category.toLowerCase().includes(q);
      return inTitle || inSub || inTags || inConcepts || inCat;
    });
  }, [sortedPosts, selectedCategory, searchQuery]);

  const defaultFeatured = filteredPosts[0] ?? null;
  const restPosts = filteredPosts.slice(1);

  const spotlightPost = useMemo(() => {
    if (spotlightId) {
      const match = filteredPosts.find((p) => p.id === spotlightId);
      if (match) return match;
    }
    return defaultFeatured;
  }, [spotlightId, filteredPosts, defaultFeatured]);

  const isPreviewing =
    Boolean(spotlightPost) &&
    Boolean(defaultFeatured) &&
    spotlightId !== null &&
    spotlightPost!.id !== defaultFeatured!.id;

  return (
    <main className="relative z-10 pt-[118px] sm:pt-[140px] pb-[96px] px-[6vw]">
      <div className="w-full max-w-[1220px] mx-auto text-layer">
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
          <span aria-current="page" style={{ color: 'var(--text-primary)' }}>
            {copy.blog.breadcrumbBlog}
          </span>
        </nav>

        {/* Archive Header */}
        <header
          className="pb-10 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-5">{copy.blog.archiveEyebrow}</span>
          <h1
            className="title-shadow text-[clamp(2.4rem,5.2vw,4.4rem)] font-black leading-[1.06] tracking-[-0.025em] mb-5"
            style={{ color: 'var(--text-primary)' }}
          >
            {copy.blog.archiveTitleStart}
            <span className="accent-it">{copy.blog.archiveTitleAccent}</span>
          </h1>
          <p
            className="body-shadow text-[clamp(1.02rem,1.6vw,1.18rem)] max-w-[680px] font-light leading-[1.72]"
            style={{ color: 'var(--text-body)' }}
          >
            {copy.blog.archiveLead}
          </p>

          {/* Search & Chronological Sort Controls */}
          <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-[460px]">
              <Search
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 opacity-60"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSpotlightId(null);
                }}
                placeholder={copy.blog.searchPlaceholder}
                aria-label={copy.blog.searchAria}
                className="waitlist-input w-full pl-10 pr-5 py-2.5 rounded-full text-[0.9rem] outline-none"
              />
            </div>

            <div
              role="group"
              aria-label={copy.blog.sortAria}
              className="flex items-center gap-5 text-[0.74rem] font-bold uppercase tracking-[0.14em]"
            >
              <button
                type="button"
                onClick={() => setSortOrder('newest')}
                aria-pressed={sortOrder === 'newest'}
                className={`nav-link-pu bg-transparent border-0 cursor-pointer ${
                  sortOrder === 'newest' ? 'active' : ''
                }`}
              >
                {copy.blog.sortNewest}
              </button>
              <button
                type="button"
                onClick={() => setSortOrder('oldest')}
                aria-pressed={sortOrder === 'oldest'}
                className={`nav-link-pu bg-transparent border-0 cursor-pointer ${
                  sortOrder === 'oldest' ? 'active' : ''
                }`}
              >
                {copy.blog.sortOldest}
              </button>
            </div>
          </div>

          {/* Quiet Category Filter Tabs */}
          <div
            role="group"
            aria-label={copy.blog.breadcrumbBlog}
            className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3"
          >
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
              {copy.blog.allCategories}
              <span className="ml-1.5 opacity-60 tabular-nums">
                ({posts.length})
              </span>
            </button>

            {categories.map((category) => {
              const count = posts.filter((p) => p.category === category).length;
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    setSpotlightId(null);
                  }}
                  aria-pressed={isActive}
                  className={`nav-link-pu bg-transparent border-0 cursor-pointer ${
                    isActive ? 'active' : ''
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

          <p
            className="mt-5 text-[0.78rem] font-light italic body-shadow"
            style={{ color: 'var(--text-secondary)' }}
          >
            {copy.blog.demoNote}
          </p>
        </header>

        {!spotlightPost ? (
          <p
            className="py-16 text-[1.05rem] font-light body-shadow"
            style={{ color: 'var(--text-secondary)' }}
          >
            {copy.blog.emptyCategory}
          </p>
        ) : (
          <>
            {/* 1. FEATURED BLOG STAGE */}
            <article
              onMouseLeave={() => setSpotlightId(null)}
              className="py-12 sm:py-14 border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div
                key={spotlightPost.id}
                className="blog-stage-enter grid grid-cols-1 lg:grid-cols-[1.28fr_1fr] gap-8 lg:gap-12 items-center"
              >
                <a
                  href={getPostPath(spotlightPost.id)}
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
                    fetchPriority="high"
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
                      {isPreviewing
                        ? copy.blog.previewLabel
                        : copy.blog.featuredLabel}
                    </span>
                    <span>{spotlightPost.category}</span>
                    <span aria-hidden="true" className="opacity-45">
                      ·
                    </span>
                    <time dateTime={spotlightPost.publishedAt}>
                      {spotlightPost.displayDate}
                    </time>
                    <span aria-hidden="true" className="opacity-45">
                      ·
                    </span>
                    <span>{spotlightPost.readTime}</span>
                  </div>

                  <a
                    href={getPostPath(spotlightPost.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectPost(spotlightPost.id);
                    }}
                    className="no-underline group block"
                  >
                    <h2
                      className="title-shadow text-[clamp(1.75rem,3.1vw,2.75rem)] font-black leading-[1.12] tracking-[-0.025em] mb-4 transition-opacity duration-300 group-hover:opacity-82"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {spotlightPost.title}
                    </h2>
                  </a>

                  <p
                    className="body-shadow text-[1rem] sm:text-[1.08rem] font-light leading-[1.72] mb-4 max-w-[540px]"
                    style={{ color: 'var(--text-body)' }}
                  >
                    {spotlightPost.subtitle}
                  </p>

                  {/* Thematic tags */}
                  <div
                    className="flex flex-wrap gap-x-3 gap-y-1 mb-6 text-[0.7rem] uppercase tracking-[0.14em] body-shadow"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {spotlightPost.tags.map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>

                  <a
                    href={getPostPath(spotlightPost.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectPost(spotlightPost.id);
                    }}
                    className="btn-pu btn-pu-primary btn-pu-sm"
                  >
                    <span>{copy.blog.readEssay}</span>
                    <ArrowRight size={14} strokeWidth={2} />
                  </a>
                </div>
              </div>
            </article>

            {/* 2. REST OF THE ESSAYS BELOW */}
            {restPosts.length > 0 && (
              <section aria-label={copy.blog.breadcrumbBlog}>
                {restPosts.map((post) => {
                  const href = getPostPath(post.id);
                  const isSpotlight = spotlightPost.id === post.id;
                  return (
                    <article
                      key={post.id}
                      onMouseEnter={() => setSpotlightId(post.id)}
                      onFocus={() => setSpotlightId(post.id)}
                      className="py-10 sm:py-12 border-b transition-opacity duration-300"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectPost(post.id);
                        }}
                        className="blog-archive-row group grid grid-cols-1 md:grid-cols-[320px_1fr] lg:grid-cols-[380px_1fr] gap-7 lg:gap-11 items-center no-underline"
                      >
                        <div
                          className="blog-cover-frame relative overflow-hidden aspect-[16/9] border"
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
                            width={640}
                            height={360}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                          />
                        </div>

                        <div className="min-w-0">
                          <div
                            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-3.5 text-[0.72rem] font-bold uppercase tracking-[0.18em] body-shadow tabular-nums"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <span>{post.category}</span>
                            <span aria-hidden="true" className="opacity-45">
                              ·
                            </span>
                            <time dateTime={post.publishedAt}>
                              {post.displayDate}
                            </time>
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

                          <h3
                            className="title-shadow text-[clamp(1.4rem,2.5vw,2.15rem)] font-black leading-[1.18] tracking-[-0.02em] mb-3.5 transition-opacity duration-300 group-hover:opacity-85"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {post.title}
                          </h3>

                          <p
                            className="body-shadow text-[0.98rem] sm:text-[1.04rem] font-light leading-[1.7] mb-4 max-w-[600px]"
                            style={{ color: 'var(--text-body)' }}
                          >
                            {post.subtitle}
                          </p>

                          <div
                            className="flex flex-wrap gap-x-3 gap-y-1 mb-5 text-[0.7rem] uppercase tracking-[0.14em] body-shadow"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {post.tags.map((tag) => (
                              <span key={tag}>#{tag}</span>
                            ))}
                          </div>

                          <span
                            className="inline-flex items-center gap-2 text-[0.78rem] font-bold uppercase tracking-[0.15em] body-shadow transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            <span>{copy.blog.readEssay}</span>
                            <ArrowRight size={14} strokeWidth={2} />
                          </span>
                        </div>
                      </a>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}

        {/* Quiet Bottom Navigation */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4">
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

          <a
            href={SITE_DATA.links.amazonBook}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            {copy.book.cta}
          </a>
        </div>
      </div>
    </main>
  );
}
