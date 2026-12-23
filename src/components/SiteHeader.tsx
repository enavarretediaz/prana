import { useEffect, useState } from 'react';
import {
  GraduationCap,
  Map as MapIcon,
  MapPin,
  Menu,
  Moon,
  Plus,
  Store,
  Sun,
  X,
} from 'lucide-react';
import { PranaLogo } from './brand/PranaLogo';
import type { HomeSection, ThemeMode, UserProfile } from '../types/vinculo';

interface SiteHeaderProps {
  activeSection: HomeSection | null;
  isAuthenticated: boolean;
  userProfile: UserProfile | null;
  theme: ThemeMode;
  onSelectSection: (section: HomeSection) => void;
  onToggleTheme: () => void;
  onPrimaryAction: () => void;
  onQuickPublish?: () => void;
}

const SECTION_TABS: {
  id: HomeSection;
  label: string;
  icon: typeof Store;
}[] = [
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'academias', label: 'Academias', icon: GraduationCap },
  { id: 'presenciales', label: 'Eventos Presenciales', icon: MapPin },
  { id: 'mapa', label: 'Mapa', icon: MapIcon },
];

export function SiteHeader({
  activeSection,
  isAuthenticated,
  userProfile,
  theme,
  onSelectSection,
  onToggleTheme,
  onPrimaryAction,
  onQuickPublish,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header id="site-header" className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            onSelectSection('marketplace');
          }}
          aria-label="prana — Marketplace principal"
          className="inline-flex items-center shrink-0 bg-transparent border-0 p-0 cursor-pointer transition-opacity hover:opacity-85"
        >
          <PranaLogo theme={theme} className="h-8 sm:h-9 w-auto object-contain" />
        </button>

        {/* Zone 2: Marketplace Sections */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
          {SECTION_TABS.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSection(tab.id)}
                className={`nav-link-pu bg-transparent border-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  active ? 'active' : ''
                }`}
              >
                {tab.id === 'mapa' && (
                  <MapIcon
                    className="w-3.5 h-3.5"
                    style={{ color: active ? 'var(--accent)' : 'currentColor' }}
                  />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme, Mi panel / Entrar, and Action/Menu button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            className="header-icon-btn"
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={1.75} />
            ) : (
              <Moon size={16} strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onPrimaryAction}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            {isAuthenticated
              ? userProfile
                ? `Mi panel (${userProfile.displayName.split(' ')[0]})`
                : 'Mi panel'
              : 'Entrar'}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            title="Menú de navegación"
            className="header-icon-btn"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Expandable Navigation & Quick-Publish Panel */}
      {menuOpen && (
        <div
          className="backdrop-blur-2xl px-5 sm:px-8 py-5"
          style={{
            background: 'var(--bg-mobile-menu)',
          }}
        >
          <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              {SECTION_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectSection(tab.id);
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-medium border-0 cursor-pointer transition-colors text-left"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'transparent',
                      color: active ? 'var(--text-accent-em)' : 'var(--text-primary)',
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {onQuickPublish && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onQuickPublish();
                }}
                className="btn-pu btn-pu-ghost btn-pu-sm self-start md:self-auto"
              >
                <Plus className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <span>Publicar mi evento o academia</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
