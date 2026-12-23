import { type FormEvent, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { VINCULO_TOPICS } from '../data/vinculoCatalog';
import { MarketplaceMapView } from './MarketplaceMapView';
import { MarketplaceView } from './MarketplaceView';
import { SiteHeader } from './SiteHeader';
import { PranaLogo } from './brand/PranaLogo';
import type {
  BookingTarget,
  CreatorProfile,
  HomeSection,
  MarketplaceFilterState,
  Offering,
  Retreat,
  ThemeMode,
  UserProfile,
} from '../types/vinculo';

interface LandingPageProps {
  activeSection: HomeSection;
  onSelectSection: (section: HomeSection) => void;
  offerings: Offering[];
  retreats: Retreat[];
  creators: CreatorProfile[];
  filters: MarketplaceFilterState;
  savedIds: Set<string>;
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeFilters: (next: MarketplaceFilterState) => void;
  onGoToAuth: () => void;
  onGoToDashboard: () => void;
  onGoToPublish: () => void;
  onOpenListing: (target: BookingTarget) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
  onToggleSave: (target: BookingTarget) => void;
}

const FEATURED_CITIES = [
  'Madrid',
  'Barcelona',
  'Valencia',
  'Sevilla',
  'Bilbao',
  'Granada',
  'Málaga',
  'Online',
] as const;

const SECTION_HERO_COPY: Record<
  Exclude<HomeSection, 'mapa'>,
  {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
  }
> = {
  marketplace: {
    eyebrow: 'Comunidad viva en español · Marketplace en tiempo real',
    titleLead: 'Encuentra la práctica que te ',
    titleAccent: 'resuena.',
    subtitle:
      'Constelaciones 1:1, terapia holística, coaches y retiros abiertos. Fecha, plazas y tarifa a la vista.',
  },
  academias: {
    eyebrow: 'Formación continua y escuelas · Online en vivo y on-demand',
    titleLead: 'Academias para tu ',
    titleAccent: 'camino.',
    subtitle:
      'Escuelas sistémicas, mentorías continuas y certificaciones holísticas con seguimiento real.',
  },
  presenciales: {
    eyebrow: 'Encuentros presenciales y retiros en España',
    titleLead: 'Experiencias en ',
    titleAccent: 'presencia.',
    subtitle:
      'Talleres grupales, círculos de meditación y retiros de fin de semana con aforo transparente.',
  },
};

export function LandingPage({
  activeSection,
  onSelectSection,
  offerings,
  retreats,
  creators,
  filters,
  savedIds,
  userProfile,
  isAuthenticated,
  theme,
  onToggleTheme,
  onChangeFilters,
  onGoToAuth,
  onGoToDashboard,
  onGoToPublish,
  onOpenListing,
  onOpenCreator,
  onToggleSave,
}: LandingPageProps) {
  const [legalDialog, setLegalDialog] = useState<
    'privacidad' | 'contacto' | 'aviso' | null
  >(null);

  const totalOpenEvents = offerings.length + retreats.length;
  const heroCopy =
    activeSection === 'mapa'
      ? SECTION_HERO_COPY.marketplace
      : SECTION_HERO_COPY[activeSection];

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const targetEl = document.getElementById('marketplace-catalogo');
    if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePrimaryEntry = () => {
    if (isAuthenticated) {
      onGoToDashboard();
    } else {
      onGoToAuth();
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <SiteHeader
        activeSection={activeSection}
        isAuthenticated={isAuthenticated}
        userProfile={userProfile}
        theme={theme}
        onSelectSection={onSelectSection}
        onToggleTheme={onToggleTheme}
        onPrimaryAction={handlePrimaryEntry}
        onQuickPublish={onGoToPublish}
      />

      <main className="flex-1">
        {/* Sole Official Communicator: Centered Hero + Live Search (for Marketplace, Academias, Presenciales) */}
        {activeSection !== 'mapa' && (
          <section
            id="inicio"
            className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-14 pb-8 lg:pt-20 lg:pb-12"
          >
            <div className="max-w-4xl mx-auto text-center text-layer">
              <p className="eyebrow reveal mb-4">
                {heroCopy.eyebrow} · {totalOpenEvents} convocatorias activas
              </p>
              <h1
                className="reveal delay-1 title-shadow font-display font-bold tracking-[-0.03em] leading-[1.04] text-balance mx-auto max-w-3xl"
                style={{
                  fontSize: 'clamp(2.4rem, 4.7vw, 4rem)',
                  color: 'var(--text-primary)',
                }}
              >
                {heroCopy.titleLead}
                <span className="accent-it">{heroCopy.titleAccent}</span>
              </h1>
              <p
                className="reveal delay-2 body-shadow mt-4 text-base sm:text-lg leading-[1.6] max-w-2xl mx-auto"
                style={{ color: 'var(--text-body)' }}
              >
                {heroCopy.subtitle}
              </p>

              {/* Centered Search Bar directly synced with live Marketplace filters */}
              <form
                onSubmit={handleHeroSearch}
                className="reveal delay-3 mt-9 max-w-4xl mx-auto text-left vinculo-panel-surface rounded-3xl p-4 sm:p-5 shadow-2xl"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 items-stretch gap-3">
                  <div
                    className="md:col-span-5 rounded-2xl px-5 py-3.5 flex flex-col justify-center"
                    style={{ background: 'var(--bg-input)' }}
                  >
                    <label
                      htmlFor="hero-search-query"
                      className="text-[11px] font-medium mb-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Práctica, etiqueta o facilitador
                    </label>
                    <div className="flex items-center gap-2.5">
                      <Search
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                      />
                      <input
                        id="hero-search-query"
                        type="text"
                        value={filters.query}
                        onChange={(e) =>
                          onChangeFilters({ ...filters, query: e.target.value })
                        }
                        placeholder="Coach 1:1, terapia holística, Gredos..."
                        className="w-full bg-transparent border-0 text-sm focus:outline-none p-0"
                        style={{ color: 'var(--text-primary)' }}
                      />
                    </div>
                  </div>

                  <div
                    className="md:col-span-3 rounded-2xl px-5 py-3.5 flex flex-col justify-center"
                    style={{ background: 'var(--bg-input)' }}
                  >
                    <label
                      htmlFor="hero-search-loc"
                      className="text-[11px] font-medium mb-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Ciudad o modalidad
                    </label>
                    <select
                      id="hero-search-loc"
                      value={filters.location}
                      onChange={(e) =>
                        onChangeFilters({ ...filters, location: e.target.value })
                      }
                      className="w-full bg-transparent border-0 text-sm font-medium focus:outline-none p-0 cursor-pointer"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <option value="">Todas las ubicaciones</option>
                      {FEATURED_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div
                    className="md:col-span-2 rounded-2xl px-5 py-3.5 flex flex-col justify-center"
                    style={{ background: 'var(--bg-input)' }}
                  >
                    <label
                      htmlFor="hero-search-when"
                      className="text-[11px] font-medium mb-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Formato
                    </label>
                    <select
                      id="hero-search-when"
                      value={filters.when}
                      onChange={(e) =>
                        onChangeFilters({ ...filters, when: e.target.value })
                      }
                      className="w-full bg-transparent border-0 text-sm font-medium focus:outline-none p-0 cursor-pointer"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <option value="todos">Todos</option>
                      <option value="semana">Sesiones</option>
                      <option value="retiros">Retiros</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 flex items-center">
                    <button
                      type="submit"
                      className="btn-pu btn-pu-primary w-full h-full min-h-[56px] rounded-2xl"
                    >
                      Explorar
                    </button>
                  </div>
                </div>
              </form>

              {/* Topic Quick Chips */}
              <div className="reveal delay-3 mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
                <span style={{ color: 'var(--text-secondary)' }}>Búsquedas frecuentes:</span>
                {VINCULO_TOPICS.map((topic, index) => {
                  const active =
                    filters.query.trim().toLowerCase() === topic.toLowerCase();
                  return (
                    <span key={topic} className="inline-flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          onChangeFilters({
                            ...filters,
                            query: active ? '' : topic,
                          });
                          const targetEl = document.getElementById('marketplace-catalogo');
                          if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="bg-transparent border-0 p-0 cursor-pointer font-medium transition-colors hover:underline underline-offset-4"
                        style={{
                          color: active ? 'var(--accent)' : 'var(--text-primary)',
                        }}
                      >
                        {topic}
                      </button>
                      {index < VINCULO_TOPICS.length - 1 && (
                        <span aria-hidden="true" style={{ color: 'var(--text-secondary)' }}>
                          ·
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Active Section Body: Live Marketplace OR Interactive Map */}
        {activeSection === 'mapa' ? (
          <MarketplaceMapView
            offerings={offerings}
            retreats={retreats}
            creators={creators}
            filters={filters}
            savedIds={savedIds}
            onChangeFilters={onChangeFilters}
            onOpenListing={onOpenListing}
            onOpenCreator={onOpenCreator}
            onToggleSave={onToggleSave}
          />
        ) : (
          <section
            id="marketplace-catalogo"
            className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-4 pb-16 lg:pb-20"
          >
            <MarketplaceView
              mode="public"
              sectionScope={activeSection}
              offerings={offerings}
              retreats={retreats}
              creators={creators}
              filters={filters}
              savedIds={savedIds}
              onChangeFilters={onChangeFilters}
              onOpenListing={onOpenListing}
              onOpenCreator={onOpenCreator}
              onToggleSave={onToggleSave}
              onRequireAuth={onGoToAuth}
            />
          </section>
        )}

        {/* Bottom Conversion CTA Card: Premium Subscription & Event / Academy Publishing */}
        <section
          aria-label="Publicar evento o academia en prana"
          className={`max-w-[1360px] mx-auto px-5 sm:px-8 pb-20 lg:pb-24 ${
            activeSection === 'mapa' ? 'pt-14 lg:pt-16' : ''
          }`}
        >
          <div className="vinculo-panel-surface rounded-3xl p-8 sm:p-12 lg:p-14 relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-8 space-y-5">
                <p
                  className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--accent)' }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Plan Creador Premium · 29 €/mes sin comisiones por entrada
                </p>

                <h2
                  className="title-shadow font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold tracking-tight leading-[1.08] text-balance"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Publicá tu evento en la comunidad más grande de{' '}
                  <span className="accent-it">buscadores.</span>
                </h2>

                <p
                  className="text-sm sm:text-base leading-relaxed max-w-2xl"
                  style={{ color: 'var(--text-body)' }}
                >
                  Posiciona tu academia online, tus sesiones de coaching 1:1, terapia
                  holística, constelaciones familiares o retiros presenciales frente a
                  miles de buscadores activos en español. Gestiona plazas, cobros directos
                  y pases #PRN desde tu propio panel.
                </p>

                <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-1 text-xs font-medium">
                  {[
                    'Posicionamiento por etiquetas de nicho',
                    'Cobro directo por entrada con Stripe',
                    'Eventos presenciales, retiros y academias online',
                  ].map((benefit) => (
                    <span
                      key={benefit}
                      className="inline-flex items-center gap-2"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                      />
                      <span>{benefit}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="lg:col-span-4 rounded-3xl p-6 sm:p-7 space-y-5"
                style={{ background: 'var(--bg-surface-alt)' }}
              >
                <div>
                  <p className="eyebrow">Suscripción Premium</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span
                      className="font-display text-4xl font-bold tabular-nums"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      29 €
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      / mes · cancelas cuando quieras
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={onGoToPublish}
                    className="btn-pu btn-pu-primary w-full"
                  >
                    <span>Publicar mi evento o academia</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {activeSection !== 'academias' && (
                    <button
                      type="button"
                      onClick={() => onSelectSection('academias')}
                      className="btn-pu btn-pu-ghost btn-pu-sm w-full"
                    >
                      Explorar Academias activas
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Borderless Footer */}
      <footer className="backdrop-blur-md" style={{ background: 'var(--bg-header)' }}>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <PranaLogo theme={theme} className="h-7 w-auto object-contain select-none" />
            <span style={{ color: 'var(--text-secondary)' }}>
              © {new Date().getFullYear()} · Marketplace de prácticas conscientes en español
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => onSelectSection('marketplace')}
              className="nav-link-pu bg-transparent border-0 cursor-pointer text-xs"
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('academias')}
              className="nav-link-pu bg-transparent border-0 cursor-pointer text-xs"
            >
              Academias
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('presenciales')}
              className="nav-link-pu bg-transparent border-0 cursor-pointer text-xs"
            >
              Presenciales
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('mapa')}
              className="nav-link-pu bg-transparent border-0 cursor-pointer text-xs"
            >
              Mapa
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog('aviso')}
              className="nav-link-pu bg-transparent border-0 cursor-pointer text-xs"
            >
              Aviso de no terapia
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog('privacidad')}
              className="nav-link-pu bg-transparent border-0 cursor-pointer text-xs"
            >
              Privacidad
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog('contacto')}
              className="nav-link-pu bg-transparent border-0 cursor-pointer text-xs"
            >
              Contacto
            </button>
          </div>
        </div>
      </footer>

      {legalDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="vinculo-panel-surface max-w-md w-full rounded-3xl p-8 sm:p-9 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">prana</p>
                <h3 className="mt-1 font-display text-2xl font-semibold">
                  {legalDialog === 'aviso'
                    ? 'Aviso de no terapia'
                    : legalDialog === 'privacidad'
                    ? 'Privacidad y datos'
                    : 'Contacto directo'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalDialog(null)}
                aria-label="Cerrar"
                className="header-icon-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalDialog === 'aviso' ? (
              <div className="space-y-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                <p>
                  Las constelaciones familiares, el coaching sistémico y las prácticas
                  espirituales u holísticas no constituyen terapia médica ni sustituyen
                  atención psicológica o psiquiátrica profesional.
                </p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  La formación mostrada en cada ficha es declarada por cada facilitador,
                  no una acreditación clínica oficial.
                </p>
              </div>
            ) : legalDialog === 'privacidad' ? (
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                Tus datos de perfil, tarjetas enmascaradas (solo marca y últimos 4 dígitos),
                entradas #PRN y preferencias de ubicación se gestionan vinculados a tu cuenta
                y no se comparten sin tu consentimiento.
              </p>
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                Para consultas sobre publicaciones, plan Creador Premium (29 €/mes) o
                academias online, accede a tu espacio privado desde Mi panel.
              </p>
            )}

            <button
              type="button"
              onClick={() => setLegalDialog(null)}
              className="btn-pu btn-pu-primary btn-pu-sm w-full"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
