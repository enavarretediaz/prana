import { useEffect, useRef } from 'react';
import { type ThemeMode } from '../types/vinculo';

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  parallaxScroll: number;
  parallaxMouse: number;
  driftX: number;
  driftY: number;
}

interface ShootingStar {
  x: number;
  y: number;
  len: number;
  speed: number;
  angle: number;
  life: number;
  maxLife: number;
}

interface UniverseCanvasProps {
  theme: ThemeMode;
}

/**
 * Fixed full-viewport cosmic parallax field with NO grain/noise texture.
 * Adapts seamlessly between:
 * - Dark mode: deep space (#050507) with luminous white stars
 * - Light mode: opaque warm alabaster (#E7E6E2) with refined graphite dust
 */
export function UniverseCanvas({ theme }: UniverseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    const shootingStars: ShootingStar[] = [];
    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let scrollYPos = window.scrollY;
    let smoothScrollY = window.scrollY;
    let frameCount = 0;
    let rafId = 0;

    const resizeUniverse = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = [];
      const layers = [
        {
          count: 165,
          size: 0.9,
          driftX: 0.04,
          driftY: 0.03,
          parallaxScroll: 0.08,
          parallaxMouse: 0.12,
          alpha: 0.5,
        },
        {
          count: 95,
          size: 1.5,
          driftX: 0.09,
          driftY: 0.06,
          parallaxScroll: 0.24,
          parallaxMouse: 0.34,
          alpha: 0.74,
        },
        {
          count: 42,
          size: 2.3,
          driftX: 0.16,
          driftY: 0.11,
          parallaxScroll: 0.44,
          parallaxMouse: 0.68,
          alpha: 0.94,
        },
      ];

      layers.forEach((layer) => {
        for (let i = 0; i < layer.count; i++) {
          stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: layer.size * (0.65 + Math.random() * 0.65),
            alpha: layer.alpha * (0.45 + Math.random() * 0.55),
            twinkleSpeed: 0.01 + Math.random() * 0.025,
            twinklePhase: Math.random() * Math.PI * 2,
            parallaxScroll: layer.parallaxScroll,
            parallaxMouse: layer.parallaxMouse,
            driftX: layer.driftX * (Math.random() > 0.5 ? 1 : -1),
            driftY: layer.driftY,
          });
        }
      });
    };

    const spawnShootingStar = () => {
      shootingStars.push({
        x: Math.random() * width * 0.85,
        y: Math.random() * height * 0.45,
        len: 95 + Math.random() * 120,
        speed: 7 + Math.random() * 6,
        angle: Math.PI / 4 + (Math.random() * 0.18 - 0.09),
        life: 0,
        maxLife: 45 + Math.random() * 35,
      });
    };

    const onMouseMove = (e: MouseEvent) => {
      if (prefersReducedMotion) return;
      mouseX = (e.clientX / width - 0.5) * 190;
      mouseY = (e.clientY / height - 0.5) * 190;
    };

    const onScroll = () => {
      scrollYPos = window.scrollY;
    };

    const drawUniverse = () => {
      const isDark = themeRef.current === 'dark';
      ctx.fillStyle = isDark ? '#050507' : '#e7e6e2';
      ctx.fillRect(0, 0, width, height);

      smoothMouseX += (mouseX - smoothMouseX) * 0.045;
      smoothMouseY += (mouseY - smoothMouseY) * 0.045;
      smoothScrollY += (scrollYPos - smoothScrollY) * 0.06;

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.x += s.driftX;
          s.y -= s.driftY;
          if (s.x < 0) s.x += width;
          if (s.x > width) s.x -= width;
          if (s.y < 0) s.y += height;
          if (s.y > height) s.y -= height;
          s.twinklePhase += s.twinkleSpeed;
        }

        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.6 + 0.4 * Math.sin(s.twinklePhase);

        let sx = (s.x - smoothMouseX * s.parallaxMouse) % width;
        let sy = (s.y - smoothScrollY * s.parallaxScroll - smoothMouseY * s.parallaxMouse) % height;
        if (sx < 0) sx += width;
        if (sy < 0) sy += height;

        ctx.beginPath();
        ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(s.alpha * twinkle).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(17, 17, 20, ${(s.alpha * twinkle * 0.42).toFixed(3)})`;
        }
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        frameCount++;
        if (frameCount % 250 === 0 && shootingStars.length < 2) {
          spawnShootingStar();
        }
        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const st = shootingStars[i];
          st.x += Math.cos(st.angle) * st.speed;
          st.y += Math.sin(st.angle) * st.speed;
          st.life++;

          const progress = st.life / st.maxLife;
          const opacity = Math.sin(progress * Math.PI) * (isDark ? 0.58 : 0.42);
          const tailX = st.x - Math.cos(st.angle) * st.len;
          const tailY = st.y - Math.sin(st.angle) * st.len;

          const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y);
          if (isDark) {
            grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
            grad.addColorStop(1, `rgba(255, 255, 255, ${opacity.toFixed(3)})`);
          } else {
            grad.addColorStop(0, 'rgba(24, 24, 30, 0)');
            grad.addColorStop(1, `rgba(24, 24, 30, ${opacity.toFixed(3)})`);
          }

          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(st.x, st.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = isDark ? 1.4 : 1.15;
          ctx.stroke();

          if (st.life >= st.maxLife) {
            shootingStars.splice(i, 1);
          }
        }
        rafId = requestAnimationFrame(drawUniverse);
      }
    };

    window.addEventListener('resize', resizeUniverse);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    resizeUniverse();
    drawUniverse();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeUniverse);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Re-render single static frame when reduced-motion users switch themes
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!prefersReducedMotion) return;
    window.dispatchEvent(new Event('resize'));
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      id="universe-canvas"
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen z-0 pointer-events-none block transition-colors duration-500"
      style={{ backgroundColor: theme === 'dark' ? '#050507' : '#e7e6e2' }}
    />
  );
}
