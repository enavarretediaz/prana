import { useEffect, useRef } from 'react';
import { SITE_DATA, type ThemeMode } from '../data/siteData';

interface ThemeLogoProps {
  theme: ThemeMode;
  className?: string;
}

/**
 * Header brand lockup using the uploaded official brand assets:
 * - Dark mode: white horizontal PNG (`image_06103fe9.png`)
 * - Light mode: black isotipo PNG (`image_1be2b500.png`) + Lato wordmark
 *   matching the exact horizontal geometry of the dark logo.
 */
export function HeaderBrandLogo({ theme, className = '' }: ThemeLogoProps) {
  if (theme === 'dark') {
    return (
      <img
        src={SITE_DATA.assets.darkHorizontal}
        alt="Percepción Universal"
        width={134}
        height={34}
        decoding="async"
        className={`h-[30px] sm:h-[34px] w-auto object-contain select-none transition-opacity duration-300 ${className}`}
        style={{ filter: 'drop-shadow(0 2px 14px rgba(0, 0, 0, 0.7))' }}
      />
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={SITE_DATA.assets.lightIsotipo}
        alt=""
        aria-hidden="true"
        width={36}
        height={32}
        decoding="async"
        className="h-[28px] sm:h-[32px] w-auto object-contain shrink-0"
      />
      <span className="flex flex-col leading-[0.94] tracking-[0.16em] uppercase text-[#121215] text-left">
        <span className="text-[0.68rem] sm:text-[0.72rem] font-light">Percepción</span>
        <span className="text-[0.72rem] sm:text-[0.76rem] font-black mt-[1px]">Universal</span>
      </span>
    </span>
  );
}

interface HeroOrbitalEyeProps {
  theme: ThemeMode;
  alt: string;
}

/**
 * Hero orbital stage featuring the official uploaded Percepción Universal isotipo:
 * - Dark mode: white isotipo (`image_44904c40.png`)
 * - Light mode: black isotipo (`image_1be2b500.png`)
 * Surrounded by 3 rotating concentric orbital rings, breathing halo, and smooth
 * cursor-following parallax lerp.
 */
export function HeroOrbitalEye({ theme, alt }: HeroOrbitalEyeProps) {
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 18;
      targetY = (e.clientY / window.innerHeight - 0.5) * 12;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  const src =
    theme === 'dark' ? SITE_DATA.assets.darkIsotipo : SITE_DATA.assets.lightIsotipo;

  return (
    <div className="relative flex items-center justify-center aspect-square w-full max-w-[300px] sm:max-w-[390px] lg:max-w-[490px] mx-auto select-none">
      {/* Breathing luminous radial halo */}
      <div
        aria-hidden="true"
        className="orbit-glow absolute w-[72%] h-[72%] rounded-full pointer-events-none"
      />

      {/* Outer orbital ring (dashed, 46s CW) */}
      <div
        aria-hidden="true"
        className="orbit-outer absolute w-full h-full rounded-full border border-dashed pointer-events-none"
      />

      {/* Middle orbital ring (solid, 30s CCW) */}
      <div
        aria-hidden="true"
        className="orbit-mid absolute w-[82%] h-[82%] rounded-full border pointer-events-none"
      />

      {/* Inner orbital ring (dotted, 18s CW) */}
      <div
        aria-hidden="true"
        className="orbit-inner absolute w-[64%] h-[64%] rounded-full border border-dotted pointer-events-none"
      />

      {/* Floating official PNG isotipo with smooth cursor parallax */}
      <div className="pu-eye-hero relative z-10 w-[76%] flex items-center justify-center">
        <div ref={parallaxRef} className="w-full will-change-transform">
          <img
            src={src}
            alt={alt}
            width={372}
            height={330}
            fetchPriority="high"
            decoding="sync"
            className="isotipo-img w-full h-auto object-contain block"
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Stacked official logo lockup for the Footer using uploaded PNG assets:
 * - Dark mode: white stacked logo (`image_bc21009e.png`)
 * - Light mode: black stacked logo (`image_c119dd71.png`)
 */
export function FooterStackedLogo({ theme, className = '' }: ThemeLogoProps) {
  const src =
    theme === 'dark' ? SITE_DATA.assets.darkStacked : SITE_DATA.assets.lightStacked;

  return (
    <img
      src={src}
      alt="Percepción Universal"
      width={150}
      height={112}
      loading="lazy"
      decoding="async"
      className={`h-[96px] sm:h-[112px] w-auto object-contain select-none transition-all duration-350 ${className}`}
      style={{
        filter:
          theme === 'dark'
            ? 'drop-shadow(0 6px 24px rgba(0, 0, 0, 0.7))'
            : 'drop-shadow(0 6px 18px rgba(18, 18, 21, 0.08))',
      }}
    />
  );
}

interface AuthorIsotipoFrameProps {
  theme: ThemeMode;
  alt: string;
}

/**
 * Refined portrait-proportion medallion displaying the official isotipo
 * in the About Erick Navarrete section (ready to swap for a real photo later).
 */
export function AuthorIsotipoFrame({ theme, alt }: AuthorIsotipoFrameProps) {
  const src =
    theme === 'dark' ? SITE_DATA.assets.darkIsotipo : SITE_DATA.assets.lightIsotipo;

  return (
    <div
      className="relative mx-auto w-full max-w-[260px] sm:max-w-[300px] aspect-[4/5] rounded-[999px] border flex items-center justify-center p-10 overflow-hidden select-none"
      style={{
        borderColor: 'var(--border-subtle)',
        background:
          theme === 'dark'
            ? 'radial-gradient(circle at center, rgba(255,255,255,0.06) 0%, rgba(5,5,7,0.45) 72%)'
            : 'radial-gradient(circle at center, rgba(255,255,255,0.65) 0%, rgba(231,230,226,0.4) 72%)',
      }}
    >
      <div
        aria-hidden="true"
        className="orbit-mid absolute inset-4 rounded-full border pointer-events-none opacity-45"
      />
      <img
        src={src}
        alt={alt}
        width={240}
        height={213}
        loading="lazy"
        decoding="async"
        className="isotipo-img relative z-10 w-[78%] h-auto object-contain block"
      />
    </div>
  );
}
