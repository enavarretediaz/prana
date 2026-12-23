import { type EditorialSection } from '../data/siteData';

interface DotNavProps {
  sections: EditorialSection[];
  activeSection: string;
  onNavigate: (id: string) => void;
  ariaLabel: string;
  goToPrefix: string;
}

export function DotNav({
  sections,
  activeSection,
  onNavigate,
  ariaLabel,
  goToPrefix,
}: DotNavProps) {
  return (
    <aside
      aria-label={ariaLabel}
      className="hidden md:flex fixed right-[26px] top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-[9px]"
    >
      {sections.map((sec) => {
        const isActive = activeSection === sec.id;
        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            aria-label={`${goToPrefix} ${sec.label}`}
            aria-current={isActive ? 'true' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(sec.id);
            }}
            className="dot-nav-link group flex items-center justify-end gap-3 py-[3px] pl-3 cursor-pointer no-underline focus-visible:outline-offset-2"
          >
            <span className="dot-nav-label">{sec.shortTitle}</span>
            <span
              aria-hidden="true"
              className={`dot-nav-item shrink-0 ${isActive ? 'active' : ''}`}
            />
          </a>
        );
      })}
    </aside>
  );
}
