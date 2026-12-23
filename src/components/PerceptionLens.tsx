import { useState } from 'react';
import { type Language } from '../data/siteData';

type RoundId = 'contrast' | 'length' | 'size';
type Choice = 'a' | 'b' | 'equal';

interface RoundCopy {
  id: RoundId;
  tab: Record<Language, string>;
  question: Record<Language, string>;
  optionA: Record<Language, string>;
  optionB: Record<Language, string>;
  insight: Record<Language, string>;
}

const ROUNDS: RoundCopy[] = [
  {
    id: 'contrast',
    tab: { es: '01 · Tono', en: '01 · Tone' },
    question: {
      es: '¿Qué círculo gris es más claro?',
      en: 'Which gray circle is lighter?',
    },
    optionA: { es: 'Izquierdo', en: 'Left' },
    optionB: { es: 'Derecho', en: 'Right' },
    insight: {
      es: 'Ambos son exactamente #808080. El mismo tono cambia por completo según lo que lo rodea.',
      en: 'Both are exact #808080. The same tone shifts completely depending on what surrounds it.',
    },
  },
  {
    id: 'length',
    tab: { es: '02 · Longitud', en: '02 · Length' },
    question: {
      es: '¿Qué línea horizontal es más larga?',
      en: 'Which horizontal line is longer?',
    },
    optionA: { es: 'Superior', en: 'Top' },
    optionB: { es: 'Inferior', en: 'Bottom' },
    insight: {
      es: 'Miden lo mismo al píxel. Las flechas engañan al ojo igual que las expectativas engañan a la mente.',
      en: 'They are identical to the pixel. The arrows bend your eye just as expectations bend the mind.',
    },
  },
  {
    id: 'size',
    tab: { es: '03 · Tamaño', en: '03 · Size' },
    question: {
      es: '¿Qué círculo central es más grande?',
      en: 'Which center circle is larger?',
    },
    optionA: { es: 'Izquierdo', en: 'Left' },
    optionB: { es: 'Derecho', en: 'Right' },
    insight: {
      es: 'Tienen exactamente el mismo radio. Lo que ves grande o pequeño depende de con qué comparas.',
      en: 'They share the exact same radius. What feels huge or small depends on what you compare it to.',
    },
  },
];

const UI_TEXT: Record<
  Language,
  {
    eyebrow: string;
    tapHint: string;
    equalBtn: string;
    pickedEqual: string;
    pickedBias: string;
    removeCtx: string;
    showCtx: string;
    next: string;
    finish: string;
    replay: string;
    scoreLabel: string;
    doneAllCaught: string;
    doneSomeCaught: (n: number) => string;
    doneSub: string;
  }
> = {
  es: {
    eyebrow: 'Experimento interactivo · Percepción',
    tapHint: 'Toca una figura o elige abajo',
    equalBtn: 'Son iguales',
    pickedEqual: 'Bien visto.',
    pickedBias: 'El contexto ganó esta vez.',
    removeCtx: 'Quitar contexto',
    showCtx: 'Ver con contexto',
    next: 'Siguiente prueba →',
    finish: 'Ver resultado →',
    replay: 'Jugar de nuevo',
    scoreLabel: 'Resultado final',
    doneAllCaught: 'No te dejaste engañar por el contexto.',
    doneSomeCaught: (n) =>
      n === 0
        ? 'El contexto ganó en las tres pruebas.'
        : 'Tu primera impresión se dejó llevar por el contexto.',
    doneSub:
      'Eso mismo ocurre fuera de esta pantalla: no vemos los hechos aislados, sino envueltos en contexto.',
  },
  en: {
    eyebrow: 'Interactive experiment · Perception',
    tapHint: 'Tap a shape or choose below',
    equalBtn: 'They are equal',
    pickedEqual: 'Sharp eye.',
    pickedBias: 'Context won this time.',
    removeCtx: 'Remove context',
    showCtx: 'Show context',
    next: 'Next test →',
    finish: 'See result →',
    replay: 'Play again',
    scoreLabel: 'Final score',
    doneAllCaught: 'You saw right through the context.',
    doneSomeCaught: (n) =>
      n === 0
        ? 'Context outsmarted your eyes on all three tests.'
        : 'Your first impression bent to the surrounding context.',
    doneSub:
      'The exact same thing happens beyond this screen: we never see raw facts, only facts wrapped in context.',
  },
};

const EBBINGHAUS_LEFT = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI * 2) / 6;
  return { cx: 112 + Math.cos(a) * 44, cy: 75 + Math.sin(a) * 44 };
});

const EBBINGHAUS_RIGHT = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI * 2) / 8;
  return { cx: 308 + Math.cos(a) * 32, cy: 75 + Math.sin(a) * 32 };
});

interface PerceptionLensProps {
  lang: Language;
}

/**
 * Dedicated, centered, animated 3-round optical illusion game.
 * Gives each round full visual breathing room with smooth context removal,
 * pulsing proof guides, ambient float, and staggered enter/reveal transitions.
 */
export function PerceptionLens({ lang }: PerceptionLensProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [stripped, setStripped] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const ui = UI_TEXT[lang];
  const round = ROUNDS[roundIdx];
  const revealed = choice !== null;
  const correctCount = results.filter(Boolean).length;

  const handleAnswer = (picked: Choice) => {
    if (revealed) return;
    setChoice(picked);
    setStripped(true);
    setResults((prev) => [...prev, picked === 'equal']);
  };

  const handleNext = () => {
    if (roundIdx + 1 >= ROUNDS.length) {
      setFinished(true);
      return;
    }
    setRoundIdx((i) => i + 1);
    setChoice(null);
    setStripped(false);
  };

  const handleJumpRound = (idx: number) => {
    setFinished(false);
    setRoundIdx(idx);
    setChoice(null);
    setStripped(false);
  };

  const handleReplay = () => {
    setRoundIdx(0);
    setChoice(null);
    setStripped(false);
    setResults([]);
    setFinished(false);
  };

  return (
    <div className="w-full max-w-[820px] mx-auto text-center text-layer flex flex-col items-center">
      {/* Eyebrow */}
      <span className="eyebrow reveal mb-6">{ui.eyebrow}</span>

      {/* Round selector with animated step underline & progress dots */}
      <div className="reveal delay-1 flex flex-wrap items-center justify-center gap-6 sm:gap-9 mb-9">
        {ROUNDS.map((r, idx) => {
          const isCurrent = !finished && idx === roundIdx;
          const isDone = idx < results.length;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => handleJumpRound(idx)}
              className="relative pb-2 flex items-center gap-2 text-[0.74rem] uppercase tracking-[0.16em] bg-transparent border-0 cursor-pointer transition-all duration-300"
              style={{
                color: isCurrent ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: isCurrent ? 700 : 400,
              }}
            >
              <span
                aria-hidden="true"
                className="inline-block w-[6px] h-[6px] rounded-full transition-all duration-300"
                style={{
                  background: isCurrent || isDone ? 'var(--text-primary)' : 'var(--border-strong)',
                  transform: isCurrent ? 'scale(1.35)' : 'scale(1)',
                }}
              />
              <span>{r.tab[lang]}</span>
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-[1px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  width: isCurrent ? '100%' : '0%',
                  background: 'var(--text-primary)',
                }}
              />
            </button>
          );
        })}
      </div>

      {finished ? (
        <div
          key="results"
          className="illusion-round-enter flex flex-col items-center py-6 max-w-[620px]"
        >
          <span
            className="text-[0.74rem] font-bold tracking-[0.22em] uppercase mb-3 body-shadow"
            style={{ color: 'var(--text-secondary)' }}
          >
            {ui.scoreLabel}
          </span>
          <div
            className="title-shadow text-[clamp(4rem,10vw,6.2rem)] font-black leading-none tracking-[-0.04em] mb-4 tabular-nums"
            style={{ color: 'var(--text-primary)' }}
          >
            {correctCount}
            <span className="accent-it opacity-50">/{ROUNDS.length}</span>
          </div>
          <h2
            className="title-shadow text-[clamp(1.55rem,3vw,2.2rem)] font-black tracking-[-0.02em] leading-[1.18] mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            {correctCount === ROUNDS.length
              ? ui.doneAllCaught
              : ui.doneSomeCaught(correctCount)}
          </h2>
          <p
            className="body-shadow text-[clamp(1rem,1.6vw,1.16rem)] font-light leading-[1.68] max-w-[540px] mb-9"
            style={{ color: 'var(--text-body)' }}
          >
            {ui.doneSub}
          </p>
          <button
            type="button"
            onClick={handleReplay}
            className="btn-pu btn-pu-primary"
          >
            {ui.replay}
          </button>
        </div>
      ) : (
        <div
          key={round.id}
          className="illusion-round-enter w-full flex flex-col items-center"
        >
          <h2
            className="title-shadow text-[clamp(1.7rem,3.6vw,2.85rem)] font-black tracking-[-0.025em] leading-[1.14] mb-2"
            style={{ color: 'var(--text-primary)' }}
          >
            {round.question[lang]}
          </h2>

          <p
            className="text-[0.82rem] uppercase tracking-[0.16em] font-light mb-8 body-shadow transition-opacity duration-300"
            style={{
              color: 'var(--text-secondary)',
              opacity: revealed ? 0 : 0.9,
            }}
          >
            {ui.tapHint}
          </p>

          {/* Focused Centered Optical Stage with soft ambient halo */}
          <div className="relative w-full max-w-[650px] select-none mb-9">
            <div
              aria-hidden="true"
              className="orbit-glow absolute inset-x-[12%] -inset-y-4 rounded-full pointer-events-none opacity-60"
            />

            <div className={!revealed ? 'illusion-stage-float relative z-10' : 'relative z-10'}>
              {round.id === 'contrast' && (
                <svg
                  viewBox="0 0 420 150"
                  className="w-full h-auto block overflow-visible"
                  role="img"
                  aria-label={round.question[lang]}
                >
                  {/* Context fields (dissolve on reveal) */}
                  <g
                    className="illusion-layer"
                    style={{ opacity: stripped ? 0 : 1 }}
                  >
                    <rect
                      x="14"
                      y="10"
                      width="182"
                      height="130"
                      rx="14"
                      fill="#0d0d10"
                      stroke="rgba(255,255,255,0.16)"
                      className={!revealed ? 'illusion-pickable' : ''}
                      onClick={() => handleAnswer('a')}
                    />
                    <rect
                      x="224"
                      y="10"
                      width="182"
                      height="130"
                      rx="14"
                      fill="#ecebe6"
                      stroke="rgba(16,16,19,0.22)"
                      className={!revealed ? 'illusion-pickable' : ''}
                      onClick={() => handleAnswer('b')}
                    />
                  </g>

                  {/* Seamless #808080 proof bridge revealed when circles meet */}
                  <rect
                    x="180"
                    y="47"
                    width="60"
                    height="56"
                    fill="#808080"
                    className="illusion-layer"
                    style={{
                      opacity: stripped ? 1 : 0,
                      transitionDelay: stripped ? '320ms' : '0ms',
                    }}
                  />

                  {/* Identical gray circles (#808080) */}
                  <circle
                    cx="105"
                    cy="75"
                    r="28"
                    fill="#808080"
                    className={`illusion-move ${!revealed ? 'illusion-pickable' : ''}`}
                    style={{
                      transform: stripped ? 'translateX(75px)' : 'translateX(0px)',
                    }}
                    onClick={() => handleAnswer('a')}
                  />
                  <circle
                    cx="315"
                    cy="75"
                    r="28"
                    fill="#808080"
                    className={`illusion-move ${!revealed ? 'illusion-pickable' : ''}`}
                    style={{
                      transform: stripped ? 'translateX(-75px)' : 'translateX(0px)',
                    }}
                    onClick={() => handleAnswer('b')}
                  />
                </svg>
              )}

              {round.id === 'length' && (
                <svg
                  viewBox="0 0 420 150"
                  className="w-full h-auto block overflow-visible"
                  role="img"
                  aria-label={round.question[lang]}
                >
                  {/* Alignment guide lines appearing on reveal */}
                  <g
                    className={`illusion-proof-line ${stripped ? 'active' : ''}`}
                    style={{ opacity: stripped ? 0.75 : 0 }}
                  >
                    <line
                      x1="146"
                      y1="20"
                      x2="146"
                      y2="130"
                      stroke="var(--text-primary)"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="274"
                      y1="20"
                      x2="274"
                      y2="130"
                      stroke="var(--text-primary)"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                  </g>

                  {/* Top horizontal line (128px) */}
                  <g
                    className={!revealed ? 'illusion-pickable' : ''}
                    onClick={() => handleAnswer('a')}
                  >
                    <rect x="108" y="20" width="204" height="50" fill="transparent" />
                    <line
                      x1="146"
                      y1="45"
                      x2="274"
                      y2="45"
                      stroke="var(--text-primary)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <g
                      className="illusion-layer"
                      style={{
                        opacity: stripped ? 0 : 1,
                        transform: stripped ? 'scaleX(0.92)' : 'scaleX(1)',
                        transformOrigin: '210px 45px',
                      }}
                      stroke="var(--text-primary)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    >
                      <path d="M126 28 L146 45 L126 62" />
                      <path d="M294 28 L274 45 L294 62" />
                    </g>
                  </g>

                  {/* Bottom horizontal line (128px — exact same length) */}
                  <g
                    className={!revealed ? 'illusion-pickable' : ''}
                    onClick={() => handleAnswer('b')}
                  >
                    <rect x="108" y="80" width="204" height="50" fill="transparent" />
                    <line
                      x1="146"
                      y1="105"
                      x2="274"
                      y2="105"
                      stroke="var(--text-primary)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <g
                      className="illusion-layer"
                      style={{
                        opacity: stripped ? 0 : 1,
                        transform: stripped ? 'scaleX(1.08)' : 'scaleX(1)',
                        transformOrigin: '210px 105px',
                      }}
                      stroke="var(--text-primary)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    >
                      <path d="M166 88 L146 105 L166 122" />
                      <path d="M254 88 L274 105 L254 122" />
                    </g>
                  </g>
                </svg>
              )}

              {round.id === 'size' && (
                <svg
                  viewBox="0 0 420 150"
                  className="w-full h-auto block overflow-visible"
                  role="img"
                  aria-label={round.question[lang]}
                >
                  {/* Alignment guide lines appearing on reveal */}
                  <g
                    className={`illusion-proof-line ${stripped ? 'active' : ''}`}
                    style={{ opacity: stripped ? 0.75 : 0 }}
                  >
                    <line
                      x1="130"
                      y1="57"
                      x2="290"
                      y2="57"
                      stroke="var(--text-primary)"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="130"
                      y1="93"
                      x2="290"
                      y2="93"
                      stroke="var(--text-primary)"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                  </g>

                  {/* Left surrounding large circles (fade out on reveal) */}
                  <g
                    className="illusion-layer"
                    style={{
                      opacity: stripped ? 0 : 0.76,
                      transform: stripped ? 'scale(0.8)' : 'scale(1)',
                      transformOrigin: '112px 75px',
                    }}
                  >
                    {EBBINGHAUS_LEFT.map((c, idx) => (
                      <circle
                        key={idx}
                        cx={c.cx}
                        cy={c.cy}
                        r="17.5"
                        fill="var(--text-secondary)"
                        className={!revealed ? 'illusion-pickable' : ''}
                        onClick={() => handleAnswer('a')}
                      />
                    ))}
                  </g>

                  {/* Right surrounding small circles (fade out on reveal) */}
                  <g
                    className="illusion-layer"
                    style={{
                      opacity: stripped ? 0 : 0.76,
                      transform: stripped ? 'scale(0.8)' : 'scale(1)',
                      transformOrigin: '308px 75px',
                    }}
                  >
                    {EBBINGHAUS_RIGHT.map((c, idx) => (
                      <circle
                        key={idx}
                        cx={c.cx}
                        cy={c.cy}
                        r="6.5"
                        fill="var(--text-secondary)"
                        className={!revealed ? 'illusion-pickable' : ''}
                        onClick={() => handleAnswer('b')}
                      />
                    ))}
                  </g>

                  {/* Identical center circles (r=18) */}
                  <circle
                    cx="112"
                    cy="75"
                    r="18"
                    fill="var(--text-primary)"
                    className={`illusion-move ${!revealed ? 'illusion-pickable' : ''}`}
                    style={{
                      transform: stripped ? 'translateX(68px)' : 'translateX(0px)',
                    }}
                    onClick={() => handleAnswer('a')}
                  />
                  <circle
                    cx="308"
                    cy="75"
                    r="18"
                    fill="var(--text-primary)"
                    className={`illusion-move ${!revealed ? 'illusion-pickable' : ''}`}
                    style={{
                      transform: stripped ? 'translateX(-68px)' : 'translateX(0px)',
                    }}
                    onClick={() => handleAnswer('b')}
                  />
                </svg>
              )}
            </div>
          </div>

          {/* Centered Controls */}
          {!revealed ? (
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => handleAnswer('a')}
                className="btn-pu btn-pu-ghost"
              >
                {round.optionA[lang]}
              </button>
              <button
                type="button"
                onClick={() => handleAnswer('b')}
                className="btn-pu btn-pu-ghost"
              >
                {round.optionB[lang]}
              </button>
              <button
                type="button"
                onClick={() => handleAnswer('equal')}
                className="btn-pu btn-pu-primary"
              >
                {ui.equalBtn}
              </button>
            </div>
          ) : (
            <div className="illusion-round-enter flex flex-col items-center gap-6">
              <p
                aria-live="polite"
                className="text-[clamp(1rem,1.65vw,1.16rem)] leading-[1.6] max-w-[580px] body-shadow"
                style={{ color: 'var(--text-primary)' }}
              >
                <strong className="font-bold mr-1.5">
                  {choice === 'equal' ? ui.pickedEqual : ui.pickedBias}
                </strong>
                <span className="font-light" style={{ color: 'var(--text-body)' }}>
                  {round.insight[lang]}
                </span>
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setStripped((s) => !s)}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  {stripped ? ui.showCtx : ui.removeCtx}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-pu btn-pu-primary btn-pu-sm"
                >
                  {roundIdx + 1 >= ROUNDS.length ? ui.finish : ui.next}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
