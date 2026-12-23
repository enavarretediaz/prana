import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { PerceptionLens } from './PerceptionLens';
import { type Language, type LocalizedContent } from '../data/siteData';

interface ExperimentsPageProps {
  lang: Language;
  copy: LocalizedContent;
  onGoHome: () => void;
  onGoBlog: () => void;
  onGoEditorial: () => void;
}

/**
 * Dedicated interactive Experiments page (/experimentos/) presenting 5 thematic
 * categories and 3 fully functional cognitive/perceptual experiments:
 * 1. Optical illusions & visual perception (PerceptionLens)
 * 2. Selective attention & stimulus interference
 * 3. Constructive memory (DRM associative recognition)
 */
export function ExperimentsPage({
  lang,
  copy,
  onGoHome,
  onGoBlog,
  onGoEditorial,
}: ExperimentsPageProps) {
  const page = copy.pages.experiments;
  const [selectedCatId, setSelectedCatId] = useState<string>(
    page.categories[0].id
  );

  const activeCategory =
    page.categories.find((c) => c.id === selectedCatId) ?? page.categories[0];

  // Experiment 02 state — Selective attention count
  const [attStarted, setAttStarted] = useState(false);
  const [attAnswer, setAttAnswer] = useState<number | null>(null);
  const targetCount = page.attentionTest.items.filter((i) => i.countTarget).length;

  // Experiment 03 state — Constructive memory
  const [memPhase, setMemPhase] = useState<'study' | 'recall' | 'result'>('study');
  const [memPicked, setMemPicked] = useState<string[]>([]);

  const toggleMemWord = (word: string) => {
    setMemPicked((prev) =>
      prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]
    );
  };

  const resetMemory = () => {
    setMemPhase('study');
    setMemPicked([]);
  };

  const caughtLure = page.memoryTest.testWords.some(
    (item) => item.isLure && memPicked.includes(item.word)
  );

  const exactHits = page.memoryTest.testWords.filter(
    (item) => item.wasInList && memPicked.includes(item.word)
  ).length;
  const totalInList = page.memoryTest.testWords.filter((i) => i.wasInList).length;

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

        {/* Page Hero */}
        <header
          className="pb-12 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="eyebrow mb-5">{page.eyebrow}</span>
          <h1
            className="title-shadow text-[clamp(2.5rem,5.6vw,4.6rem)] font-black leading-[1.05] tracking-[-0.03em] mb-5"
            style={{ color: 'var(--text-primary)' }}
          >
            {page.titleStart}
            <span className="accent-it">{page.titleAccent}</span>
          </h1>
          <p
            className="body-shadow text-[clamp(1.04rem,1.7vw,1.22rem)] max-w-[680px] font-light leading-[1.72]"
            style={{ color: 'var(--text-body)' }}
          >
            {page.lead}
          </p>

          {/* 5 Categories Filter */}
          <div
            role="group"
            aria-label={page.categoriesLabel}
            className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3"
          >
            {page.categories.map((cat) => {
              const active = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCatId(cat.id)}
                  aria-pressed={active}
                  className={`nav-link-pu bg-transparent border-0 cursor-pointer ${
                    active ? 'active' : ''
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <p
            className="mt-5 body-shadow text-[0.95rem] font-light leading-[1.65] max-w-[660px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            {activeCategory.summary}
          </p>
        </header>

        {/* Active Interactive Experiment Stage */}
        <section
          className="py-16 sm:py-20 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {activeCategory.experimentKey === 'optical' && (
            <PerceptionLens lang={lang} />
          )}

          {activeCategory.experimentKey === 'attention' && (
            <div className="w-full max-w-[780px] mx-auto text-center flex flex-col items-center">
              <span className="eyebrow mb-4">{page.attentionTest.eyebrow}</span>
              <h2
                className="title-shadow text-[clamp(1.85rem,3.6vw,2.75rem)] font-black tracking-[-0.025em] leading-[1.12] mb-4"
                style={{ color: 'var(--text-primary)' }}
              >
                {page.attentionTest.title}
              </h2>
              <p
                className="body-shadow text-[1.03rem] font-light leading-[1.72] max-w-[620px] mb-9"
                style={{ color: 'var(--text-body)' }}
              >
                {page.attentionTest.lead}
              </p>

              {!attStarted ? (
                <button
                  type="button"
                  onClick={() => {
                    setAttStarted(true);
                    setAttAnswer(null);
                  }}
                  className="btn-pu btn-pu-primary"
                >
                  {page.attentionTest.startBtn}
                </button>
              ) : (
                <div className="blog-stage-enter w-full">
                  <p
                    className="body-shadow text-[0.88rem] uppercase tracking-[0.14em] mb-6"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {page.attentionTest.instruction}
                  </p>

                  <div
                    className="grid grid-cols-3 sm:grid-cols-4 gap-3 p-6 sm:p-8 border rounded-[14px] mb-9"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      background: 'var(--bg-surface-alt)',
                    }}
                  >
                    {page.attentionTest.items.map((item, idx) => {
                      const highlight = attAnswer !== null && item.countTarget;
                      return (
                        <span
                          key={idx}
                          className="py-2.5 px-3 rounded-[8px] border text-[0.85rem] sm:text-[0.92rem] font-bold tracking-[0.14em] tabular-nums transition-colors duration-300"
                          style={{
                            borderColor: highlight
                              ? 'var(--text-primary)'
                              : 'var(--border-subtle)',
                            background: highlight
                              ? 'var(--btn-primary-bg)'
                              : 'transparent',
                            color: highlight
                              ? 'var(--btn-primary-fg)'
                              : 'var(--text-primary)',
                          }}
                        >
                          {item.word}
                        </span>
                      );
                    })}
                  </div>

                  {attAnswer === null ? (
                    <div>
                      <p
                        className="title-shadow text-[1.15rem] font-bold mb-5"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {page.attentionTest.question}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-3.5">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setAttAnswer(num)}
                            className="btn-pu btn-pu-ghost min-w-[64px]"
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="blog-stage-enter max-w-[620px] mx-auto">
                      <p
                        className="title-shadow text-[1.35rem] font-black mb-3"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {attAnswer === targetCount
                          ? page.attentionTest.resultRight
                          : page.attentionTest.resultMissed}
                      </p>
                      <p
                        className="body-shadow text-[1rem] font-light leading-[1.74] mb-7"
                        style={{ color: 'var(--text-body)' }}
                      >
                        {page.attentionTest.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAttAnswer(null);
                          setAttStarted(false);
                        }}
                        className="btn-pu btn-pu-ghost btn-pu-sm"
                      >
                        {page.attentionTest.resetBtn}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeCategory.experimentKey === 'memory' && (
            <div className="w-full max-w-[780px] mx-auto text-center flex flex-col items-center">
              <span className="eyebrow mb-4">{page.memoryTest.eyebrow}</span>
              <h2
                className="title-shadow text-[clamp(1.85rem,3.6vw,2.75rem)] font-black tracking-[-0.025em] leading-[1.12] mb-4"
                style={{ color: 'var(--text-primary)' }}
              >
                {page.memoryTest.title}
              </h2>
              <p
                className="body-shadow text-[1.03rem] font-light leading-[1.72] max-w-[620px] mb-9"
                style={{ color: 'var(--text-body)' }}
              >
                {page.memoryTest.lead}
              </p>

              {memPhase === 'study' && (
                <div className="blog-stage-enter w-full">
                  <p
                    className="title-shadow text-[1.05rem] font-bold mb-2"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {page.memoryTest.phaseStudyTitle}
                  </p>
                  <p
                    className="body-shadow text-[0.9rem] font-light mb-7"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {page.memoryTest.phaseStudyHint}
                  </p>

                  <div
                    className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-6 sm:p-8 border rounded-[14px] mb-9"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      background: 'var(--bg-surface-alt)',
                    }}
                  >
                    {page.memoryTest.studyWords.map((word) => (
                      <span
                        key={word}
                        className="py-3 px-4 border rounded-[10px] text-[0.98rem] font-normal"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {word}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setMemPhase('recall')}
                    className="btn-pu btn-pu-primary"
                  >
                    {page.memoryTest.readyBtn}
                  </button>
                </div>
              )}

              {memPhase === 'recall' && (
                <div className="blog-stage-enter w-full">
                  <p
                    className="title-shadow text-[1.05rem] font-bold mb-2"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {page.memoryTest.phaseRecallTitle}
                  </p>
                  <p
                    className="body-shadow text-[0.9rem] font-light mb-7"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {page.memoryTest.phaseRecallHint}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-9">
                    {page.memoryTest.testWords.map((item) => {
                      const selected = memPicked.includes(item.word);
                      return (
                        <button
                          key={item.word}
                          type="button"
                          onClick={() => toggleMemWord(item.word)}
                          aria-pressed={selected}
                          className="flex items-center justify-between gap-2 px-4 py-3.5 border rounded-[10px] cursor-pointer transition-all duration-250 text-left"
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
                          <span className="text-[0.96rem]">{item.word}</span>
                          <span
                            aria-hidden="true"
                            className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                            style={{
                              borderColor: selected
                                ? 'var(--text-primary)'
                                : 'var(--border-strong)',
                              background: selected
                                ? 'var(--btn-primary-bg)'
                                : 'transparent',
                              color: selected
                                ? 'var(--btn-primary-fg)'
                                : 'transparent',
                            }}
                          >
                            <Check size={10} strokeWidth={2.8} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setMemPhase('result')}
                    className="btn-pu btn-pu-primary"
                  >
                    {page.memoryTest.checkBtn}
                  </button>
                </div>
              )}

              {memPhase === 'result' && (
                <div className="blog-stage-enter w-full max-w-[640px]">
                  <span
                    className="block text-[0.74rem] font-bold uppercase tracking-[0.2em] mb-2"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {page.memoryTest.resultTitle} · {exactHits}/{totalInList}
                  </span>
                  <h3
                    className="title-shadow text-[clamp(1.35rem,2.6vw,1.85rem)] font-black leading-[1.2] mb-4"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {caughtLure
                      ? page.memoryTest.lureCaught
                      : page.memoryTest.lureAvoided}
                  </h3>
                  <p
                    className="body-shadow text-[1rem] font-light leading-[1.74] mb-8"
                    style={{ color: 'var(--text-body)' }}
                  >
                    {page.memoryTest.explanation}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-8 text-[0.84rem]">
                    {page.memoryTest.testWords.map((item) => (
                      <div
                        key={item.word}
                        className="px-3 py-2 border rounded-[8px]"
                        style={{
                          borderColor: item.wasInList
                            ? 'var(--text-primary)'
                            : 'var(--border-subtle)',
                          opacity: item.wasInList ? 1 : 0.65,
                        }}
                      >
                        <span className="block font-bold">{item.word}</span>
                        <span
                          className="text-[0.7rem] uppercase tracking-[0.1em]"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {item.wasInList
                            ? lang === 'es'
                              ? 'Sí estaba'
                              : 'Was shown'
                            : item.isLure
                              ? lang === 'es'
                                ? 'Anzuelo'
                                : 'Lure'
                              : lang === 'es'
                                ? 'No estaba'
                                : 'Not shown'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={resetMemory}
                    className="btn-pu btn-pu-ghost btn-pu-sm"
                  >
                    {page.memoryTest.replayBtn}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Cross-links */}
        <section className="pt-14 flex flex-wrap items-center justify-between gap-4">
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

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href="/sobre-percepcion/"
              onClick={(e) => {
                e.preventDefault();
                onGoEditorial();
              }}
              className="btn-pu btn-pu-ghost btn-pu-sm"
            >
              {page.ctaEditorial}
            </a>
            <a
              href="/blog/"
              onClick={(e) => {
                e.preventDefault();
                onGoBlog();
              }}
              className="btn-pu btn-pu-primary btn-pu-sm"
            >
              <span>{page.ctaBlog.replace(' →', '')}</span>
              <ArrowRight size={14} strokeWidth={2} />
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
