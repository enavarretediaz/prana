import type { ThemeMode } from '../../types/vinculo';

const LOGO_LIGHT_BG = '/assets/aistudio/image_b2584adc.png';
const LOGO_DARK_BG = '/assets/aistudio/image_c3fa31a7.png';

export function PranaLogo({
  theme,
  className = 'h-8 sm:h-9 w-auto object-contain select-none',
}: {
  theme?: ThemeMode;
  className?: string;
}) {
  if (theme) {
    return (
      <img
        src={theme === 'dark' ? LOGO_DARK_BG : LOGO_LIGHT_BG}
        alt="prana"
        className={className}
      />
    );
  }

  return (
    <>
      <img
        src={LOGO_LIGHT_BG}
        alt="prana"
        className={`dark:hidden ${className}`}
      />
      <img
        src={LOGO_DARK_BG}
        alt="prana"
        className={`hidden dark:block ${className}`}
      />
    </>
  );
}
