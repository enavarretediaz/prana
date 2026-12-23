import { useEffect, useRef, useState } from 'react';
import {
  type LegalDocument,
  type LocalizedContent,
  type PostItem,
  SITE_DATA,
} from '../data/siteData';

export type DrawerState =
  | { type: 'closed' }
  | { type: 'post'; postId: string }
  | { type: 'legal'; docId: LegalDocument['id'] };

interface EditorialDrawerProps {
  state: DrawerState;
  onClose: () => void;
  onSelectPost: (post: PostItem) => void;
  allPosts: PostItem[];
  legalDocs: Record<LegalDocument['id'], LegalDocument>;
  copy: LocalizedContent['drawer'];
}

export function EditorialDrawer({
  state,
  onClose,
  onSelectPost,
  allPosts,
  legalDocs,
  copy,
}: EditorialDrawerProps) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const isOpen = state.type !== 'closed';

  const activePost =
    state.type === 'post'
      ? allPosts.find((p) => p.id === state.postId) ?? null
      : null;
  const activeDoc = state.type === 'legal' ? legalDocs[state.docId] : null;

  useEffect(() => {
    if (!isOpen) return;
    if (drawerRef.current) {
      drawerRef.current.scrollTop = 0;
    }
    setProgress(0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, state, onClose]);

  const handleScroll = () => {
    const el = drawerRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 100);
  };

  const nextPost = activePost
    ? allPosts[(allPosts.findIndex((p) => p.id === activePost.id) + 1) % allPosts.length]
    : null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-[90] backdrop-blur-sm transition-opacity duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{ background: 'var(--drawer-backdrop)' }}
      />

      {/* Lateral Editorial Reader Drawer */}
      <aside
        ref={drawerRef}
        onScroll={handleScroll}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label={
          activePost ? activePost.title : activeDoc ? activeDoc.title : copy.readerAria
        }
        className={`drawer-scroll fixed top-0 right-0 h-screen w-[min(94vw,680px)] border-l z-[100] overflow-y-auto px-[22px] sm:px-[42px] py-[36px] sm:py-[48px] transition-transform duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          background: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Sticky top progress hairline */}
        <div
          aria-hidden="true"
          className="sticky -top-[36px] sm:-top-[48px] -mx-[22px] sm:-mx-[42px] mb-9 h-[2px]"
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

        <button
          type="button"
          onClick={onClose}
          className="btn-pu btn-pu-ghost btn-pu-sm mb-8"
        >
          {copy.close}
        </button>

        {activePost && (
          <article>
            <span className="eyebrow mb-4">
              {activePost.category} · {activePost.readTime}
            </span>
            <h2
              className="text-[clamp(1.85rem,3.8vw,2.55rem)] font-black leading-[1.15] tracking-[-0.02em] mb-6"
              style={{ color: 'var(--text-primary)' }}
            >
              {activePost.title}
            </h2>
            <p
              className="text-[1.08rem] font-normal leading-[1.68] mb-6"
              style={{ color: 'var(--text-primary)' }}
            >
              {activePost.subtitle}
            </p>
            <div className="space-y-4">
              {activePost.content.map((block, idx) => {
                if (block.type === 'heading') {
                  return (
                    <h3
                      key={idx}
                      className="text-[1.15rem] font-bold pt-4 pb-1"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.type === 'quote') {
                  return (
                    <blockquote
                      key={idx}
                      className="my-7 py-5 border-y text-[1.2rem] italic font-light leading-[1.55]"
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
                    <figure key={idx} className="my-6">
                      <img
                        src={block.src}
                        alt={block.alt}
                        width={block.width ?? 1200}
                        height={block.height ?? 675}
                        loading="lazy"
                        className="w-full h-auto object-cover block border"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      />
                      {block.caption && (
                        <figcaption
                          className="mt-2 text-[0.8rem] italic font-light"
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
                      className="pl-5 list-disc space-y-2 text-[1.02rem] font-light leading-[1.75]"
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
                    className="text-[1.02rem] font-light leading-[1.8]"
                    style={{ color: 'var(--text-body)' }}
                  >
                    {block.text}
                  </p>
                );
              })}
            </div>

            <div
              className="mt-10 pt-6 border-t"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <p
                className="text-[1rem] font-bold mb-4"
                style={{ color: 'var(--text-primary)' }}
              >
                {copy.interestedTitle}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={SITE_DATA.links.amazonBook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pu btn-pu-primary btn-pu-sm"
                >
                  {copy.readBookCta}
                </a>
                {nextPost && (
                  <button
                    type="button"
                    onClick={() => onSelectPost(nextPost)}
                    className="btn-pu btn-pu-ghost btn-pu-sm"
                  >
                    {copy.nextEssay}
                  </button>
                )}
              </div>
            </div>
          </article>
        )}

        {activeDoc && (
          <article>
            <span className="eyebrow mb-4">
              {activeDoc.eyebrow} · {activeDoc.updatedAt}
            </span>
            <h2
              className="text-[clamp(1.85rem,3.8vw,2.55rem)] font-black leading-[1.15] tracking-[-0.02em] mb-6"
              style={{ color: 'var(--text-primary)' }}
            >
              {activeDoc.title}
            </h2>
            <div className="space-y-6">
              {activeDoc.sections.map((section, idx) => (
                <section key={idx}>
                  <h3
                    className="text-[1.15rem] font-bold mb-2.5"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {section.heading}
                  </h3>
                  {section.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[1.02rem] font-light leading-[1.8] mb-3.5"
                      style={{ color: 'var(--text-body)' }}
                    >
                      {p}
                    </p>
                  ))}
                  {section.list && (
                    <ul
                      className="pl-5 list-disc space-y-2 mb-4 text-[1.02rem] font-light leading-[1.75]"
                      style={{ color: 'var(--text-body)' }}
                    >
                      {section.list.map((item, lIdx) => (
                        <li key={lIdx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </article>
        )}
      </aside>
    </>
  );
}
