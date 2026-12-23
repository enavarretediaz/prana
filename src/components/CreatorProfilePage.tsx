import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Globe,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { EventListingCard } from './EventListingCard';
import { SiteHeader } from './SiteHeader';
import type {
  BookingTarget,
  CreatorProfile,
  HomeSection,
  Offering,
  Retreat,
  ThemeMode,
  UserProfile,
} from '../types/vinculo';

interface CreatorProfilePageProps {
  creator: CreatorProfile;
  offerings: Offering[];
  retreats: Retreat[];
  isAuthenticated: boolean;
  userProfile: UserProfile | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onSelectSection: (section: HomeSection) => void;
  onOpenListing: (target: BookingTarget) => void;
  onGoToAuth: () => void;
  onGoToDashboard: () => void;
  onQuickPublish?: () => void;
}

export function CreatorProfilePage({
  creator,
  offerings,
  retreats,
  isAuthenticated,
  userProfile,
  theme,
  onToggleTheme,
  onBack,
  onSelectSection,
  onOpenListing,
  onGoToAuth,
  onGoToDashboard,
  onQuickPublish,
}: CreatorProfilePageProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [creator.id]);

  const creatorEvents = useMemo<BookingTarget[]>(() => {
    const normalized = creator.name.toLowerCase();
    const offs: BookingTarget[] = offerings
      .filter(
        (o) =>
          o.creatorId === creator.id ||
          o.facilitatorId === creator.id ||
          o.facilitatorName.toLowerCase().includes(normalized)
      )
      .map((o) => ({ kind: 'offering', item: o }));

    const rets: BookingTarget[] = retreats
      .filter(
        (r) =>
          r.creatorId === creator.id ||
          r.organizerId === creator.id ||
          r.organizerName.toLowerCase().includes(normalized)
      )
      .map((r) => ({ kind: 'retreat', item: r }));

    return [...offs, ...rets];
  }, [creator.id, creator.name, offerings, retreats]);

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <SiteHeader
        activeSection={null}
        isAuthenticated={isAuthenticated}
        userProfile={userProfile}
        theme={theme}
        onSelectSection={onSelectSection}
        onToggleTheme={onToggleTheme}
        onPrimaryAction={isAuthenticated ? onGoToDashboard : onGoToAuth}
        onQuickPublish={onQuickPublish}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-10 lg:py-14 space-y-14">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="btn-pu btn-pu-ghost btn-pu-sm py-2 px-3.5 text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver</span>
          </button>
        </div>
        {/* Creator Identity Header */}
        <section className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-center gap-8">
            <div className="w-28 h-36 sm:w-36 sm:h-44 rounded-3xl overflow-hidden shrink-0 flex items-center justify-center shadow-2xl bg-black/20">
              {!avatarFailed ? (
                <img
                  src={creator.photoUrl}
                  alt={creator.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-10 h-10" style={{ color: 'var(--accent)' }} />
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="eyebrow">{creator.roleLabel}</span>
                {creator.verifiedPlan && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold"
                    style={{ color: 'var(--success-text)' }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Perfil activo en prana
                  </span>
                )}
              </div>

              <h1
                className="title-shadow font-display text-[clamp(2.3rem,4.2vw,3.6rem)] font-semibold tracking-tight leading-[1.04]"
                style={{ color: 'var(--text-primary)' }}
              >
                {creator.name}
              </h1>

              <p
                className="text-sm sm:text-base flex flex-wrap items-center gap-x-4 gap-y-1"
                style={{ color: 'var(--text-body)' }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  {creator.city}
                </span>
                <span>·</span>
                <span>{creator.modalitySummary}</span>
              </p>
            </div>
          </div>

          {/* 4-Column Borderless Tonal Credential Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            <div className="vinculo-panel-surface rounded-3xl p-6 sm:p-7">
              <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <Clock3 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                Experiencia
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tabular-nums">
                {creator.yearsExperience} años
              </p>
            </div>
            <div className="vinculo-panel-surface rounded-3xl p-6 sm:p-7">
              <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <Globe className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                Idiomas
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold">
                {creator.languages}
              </p>
            </div>
            <div className="vinculo-panel-surface rounded-3xl p-6 sm:p-7">
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Respuesta habitual
              </p>
              <p className="mt-2 text-sm font-semibold">{creator.responseTime}</p>
            </div>
            <div className="vinculo-panel-surface rounded-3xl p-6 sm:p-7">
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Convocatorias activas
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tabular-nums">
                {creatorEvents.length} abiertas
              </p>
            </div>
          </div>
        </section>

        {/* Detailed Bio & Published Events */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-8">
            <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-4">
              <p className="eyebrow">Especialidad y formación declarada</p>
              <p className="text-base font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
                {creator.specialty}
              </p>
              <div
                className="rounded-2xl p-5 flex items-start gap-2.5 text-xs leading-relaxed"
                style={{
                  background: 'var(--bg-surface-alt)',
                  color: 'var(--text-body)',
                }}
              >
                <ShieldCheck
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--accent)' }}
                />
                <span>{creator.declaredTraining}</span>
              </div>
              {creator.websiteOrChannel && (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Canal declarado: {creator.websiteOrChannel}
                </p>
              )}
            </div>

            <div className="space-y-4 px-1">
              <p className="eyebrow">Presentación</p>
              <p className="text-sm leading-[1.8]" style={{ color: 'var(--text-body)' }}>
                {creator.bio}
              </p>
              <p className="eyebrow pt-3">Cómo trabaja</p>
              <p className="text-sm leading-[1.8]" style={{ color: 'var(--text-body)' }}>
                {creator.methodology}
              </p>
            </div>

            <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-2">
              <p className="eyebrow">Aviso de no terapia</p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                La formación mostrada es declarada por la persona que imparte. Las prácticas
                ofrecidas no son terapia ni sustituyen seguimiento médico o psicológico.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="eyebrow mb-1">Agenda publicada</p>
                <h2 className="title-shadow font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                  Convocatorias de {creator.name.split(' ')[0]}
                </h2>
              </div>
              <span className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {creatorEvents.length} resultados
              </span>
            </div>

            {creatorEvents.length === 0 ? (
              <div className="vinculo-panel-surface rounded-3xl p-12 text-center">
                <p className="font-display text-2xl font-semibold">
                  Sin fechas abiertas en este momento
                </p>
                <button
                  type="button"
                  onClick={() => onSelectSection('marketplace')}
                  className="btn-pu btn-pu-primary btn-pu-sm mt-5"
                >
                  Explorar todo el Marketplace
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {creatorEvents.map((entry) => (
                  <EventListingCard
                    key={`${entry.kind}-${entry.item.id}`}
                    target={entry}
                    creators={[creator]}
                    layout="grid"
                    onOpenListing={onOpenListing}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
