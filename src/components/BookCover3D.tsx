import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react';
import { type ThemeMode } from '../data/siteData';

interface BookCover3DProps {
  theme: ThemeMode;
  ariaLabel: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
}

/**
 * Interactive 3D hardcover book cover displaying the official Amazon edition
 * of "La clave de la vibración" with smooth pointer tilt, specular glare, and
 * adaptive deep drop-shadow for both dark (#050507) and light (#e7e6e2) themes.
 */
export function BookCover3D({
  theme,
  ariaLabel,
  imageSrc,
  imageAlt,
  href,
}: BookCover3DProps) {
  const bookRef = useRef<HTMLAnchorElement | null>(null);
  const [transform, setTransform] = useState(
    'perspective(950px) rotateY(0deg) rotateX(0deg)'
  );
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    const el = bookRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTransform(
      `perspective(950px) rotateY(${((x - 0.5) * 18).toFixed(2)}deg) rotateX(${(-(y - 0.5) * 18).toFixed(2)}deg)`
    );
    setGlarePos({ x: x * 100, y: y * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(950px) rotateY(0deg) rotateX(0deg)');
    setGlarePos((prev) => ({ ...prev, active: false }));
  };

  const isDark = theme === 'dark';

  return (
    <a
      ref={bookRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onPointerMove={handleMouseMove}
      onPointerLeave={handleMouseLeave}
      aria-label={ariaLabel}
      className="relative block overflow-hidden aspect-[2/3] w-full max-w-[260px] lg:max-w-[335px] mx-auto rounded-[6px_12px_12px_6px] select-none"
      style={{
        background: isDark ? '#0e0e12' : '#18181d',
        border: isDark
          ? '1px solid rgba(255, 255, 255, 0.16)'
          : '1px solid rgba(17, 17, 20, 0.24)',
        boxShadow: isDark
          ? '-16px 28px 68px rgba(0, 0, 0, 0.88), inset 1px 0 0 rgba(255, 255, 255, 0.2)'
          : '-18px 30px 56px rgba(17, 17, 20, 0.26), -3px 8px 16px rgba(17, 17, 20, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.18)',
        transform,
        transformStyle: 'preserve-3d',
        transition: glarePos.active
          ? 'transform 0.2s ease-out, box-shadow 0.35s ease'
          : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease',
      }}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        width={670}
        height={1005}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover block"
      />

      {/* Subtle book spine crease highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[14px] pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.22) 38%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Dynamic specular glare */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: glarePos.active ? 1 : 0,
          background: `radial-gradient(circle at ${glarePos.x.toFixed(1)}% ${glarePos.y.toFixed(1)}%, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 60%)`,
        }}
      />
    </a>
  );
}
