import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  Clock3,
  Globe,
  MapPin,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  User,
} from 'lucide-react';
import { EventListingCard } from './EventListingCard';
import { SiteHeader } from './SiteHeader';
import {
  CATEGORY_LABELS,
  VINCULO_IMAGES,
  getCreatorForListing,
} from '../data/vinculoCatalog';
import type {
  BookingTarget,
  CreatorProfile,
  HomeSection,
  Offering,
  Retreat,
  ThemeMode,
  UserProfile,
} from '../types/vinculo';

interface EventDetailPageProps {
  target: BookingTarget;
  allOfferings: Offering[];
  allRetreats: Retreat[];
  creators: CreatorProfile[];
  isAuthenticated: boolean;
  userProfile: UserProfile | null;
  isSaved: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onSelectSection: (section: HomeSection) => void;
  onOpenListing: (target: BookingTarget) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
  onToggleSave: (target: BookingTarget) => void;
  onReserve: (target: BookingTarget, options?: { schedule?: string; quantity?: number }) => void;
  onGoToAuth: () => void;
  onGoToDashboard: () => void;
  onQuickPublish?: () => void;
}

const FALLBACK_ITINERARY = [
  {
    time: 'Inicio · 15 min',
    title: 'Recepción y encuadre claro',
    detail: 'Revisión del tema concreto que deseas mirar y contexto general de la sesión.',
  },
  {
    time: 'Desarrollo · 45 min',
    title: 'Práctica sistémica o acompañamiento guiado',
    detail: 'Trabajo pausado con representación de elementos, diálogo y observación estructurada.',
  },
  {
    time: 'Cierre · 15 min',
    title: 'Síntesis y próximos pasos',
    detail: 'Resumen de lo observado, preguntas finales y orientación práctica para los días siguientes.',
  },
];

const FALLBACK_FAQS = [
  {
    q: '¿Se requiere preparación previa antes de acudir?',
    a: 'No necesitas preparación técnica. Basta con traer una inquietud concreta o disposición para escuchar en calma.',
  },
  {
    q: '¿Cómo recibo el enlace o la dirección exacta?',
    a: 'Inmediatamente al completar tu entrada verás el código #PRN y los detalles de acceso en tu panel de Mis entradas y Agenda.',
  },
  {
    q: '¿Puedo cancelar o reprogramar si me surge un compromiso?',
    a: 'Puedes gestionar tu cancelación directamente desde el apartado de Mis entradas según la antelación indicada en la ficha.',
  },
];

export function EventDetailPage({
  target,
  allOfferings,
  allRetreats,
  creators,
  isAuthenticated,
  userProfile,
  isSaved,
  theme,
  onToggleTheme,
  onBack,
  onSelectSection,
  onOpenListing,
  onOpenCreator,
  onToggleSave,
  onReserve,
  onGoToAuth,
  onGoToDashboard,
  onQuickPublish,
}: EventDetailPageProps) {
  const isOffering = target.kind === 'offering';
  const item = target.item;
  const creator = useMemo(() => getCreatorForListing(target, creators), [target, creators]);

  const gallery = useMemo(() => {
    const base =
      item.imageUrl ||
      (isOffering ? VINCULO_IMAGES.sessionTable : VINCULO_IMAGES.retreatValley);
    if (item.galleryImages && item.galleryImages.length > 0) {
      return item.galleryImages;
    }
    return isOffering
      ? [base, VINCULO_IMAGES.workshopCircle, VINCULO_IMAGES.heroSanctuary]
      : [base, VINCULO_IMAGES.forestPavilion, VINCULO_IMAGES.workshopCircle];
  }, [item.imageUrl, item.galleryImages, isOffering]);

  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const scheduleList = useMemo(() => {
    const baseSlot = isOffering ? target.item.nextSlot : target.item.dateRange;
    if (item.scheduleOptions && item.scheduleOptions.length > 0) {
      return item.scheduleOptions;
    }
    return [baseSlot];
  }, [isOffering, item.scheduleOptions, target]);

  const [selectedSchedule, setSelectedSchedule] = useState(scheduleList[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    setSelectedImgIdx(0);
    setHeroImgFailed(false);
    setAvatarFailed(false);
    setSelectedSchedule(scheduleList[0] || '');
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [item.id, scheduleList]);

  const categoryLabel = isOffering
    ? CATEGORY_LABELS[target.item.category] || 'Convocatoria'
    : 'Retiro abierto';
  const locationText = isOffering
    ? `${target.item.modality} · ${target.item.city}`
    : target.item.location;
  const spotsTotal = item.spotsTotal ?? (isOffering ? 8 : 14);
  const spotsBooked = item.spotsBooked ?? 0;
  const spotsLeft = Math.max(0, spotsTotal - spotsBooked);
  const occupancyPct = Math.min(100, Math.round((spotsBooked / Math.max(1, spotsTotal)) * 100));
  const isAvailable = isOffering
    ? target.item.status === 'abierta' && spotsLeft > 0
    : target.item.status === 'abierto' && spotsLeft > 0;

  const itinerary =
    item.itinerary && item.itinerary.length > 0 ? item.itinerary : FALLBACK_ITINERARY;
  const included =
    item.included && item.included.length > 0
      ? item.included
      : isOffering
      ? [
          `Sesión guiada de ${target.item.durationMin} minutos`,
          'Encuadre previo y pautas prácticas de cierre',
          'Recordatorio automático 24h / 1h antes en tu agenda',
        ]
      : [
          'Programa completo de convivencia y dinámicas grupales',
          'Alojamiento rural y pensión completa de temporada',
          'Materiales de trabajo y acompañamiento presencial',
        ];
  const requirements =
    item.requirements && item.requirements.length > 0
      ? item.requirements
      : isOffering
      ? ['Llegar con puntualidad y un asunto concreto en mente', 'Espacio tranquilo si asistes Online']
      : ['Ropa cómoda y cuaderno de notas', 'Disposición a participar en grupo reducido'];
  const faqs = item.faqs && item.faqs.length > 0 ? item.faqs : FALLBACK_FAQS;
  const highlights =
    item.highlights && item.highlights.length > 0
      ? item.highlights
      : [
          `Impartido por ${creator.name} (${creator.yearsExperience} años de práctica).`,
          'Condiciones, plazas restantes y precio total visibles sin sorpresas.',
          'Código de acceso y recordatorio integrados en tu panel de prana.',
        ];

  const relatedTargets = useMemo<BookingTarget[]>(() => {
    const othersOff: BookingTarget[] = allOfferings
      .filter((o) => o.id !== item.id)
      .map((o) => ({ kind: 'offering', item: o }));
    const othersRet: BookingTarget[] = allRetreats
      .filter((r) => r.id !== item.id)
      .map((r) => ({ kind: 'retreat', item: r }));
    const pool = [...othersOff, ...othersRet];
    const sameTopic = pool.filter((entry) => entry.item.topic === item.topic);
    const rest = pool.filter((entry) => entry.item.topic !== item.topic);
    return [...sameTopic, ...rest].slice(0, 3);
  }, [allOfferings, allRetreats, item.id, item.topic]);

  const inputStyle = {
    background: 'var(--bg-input)',
    color: 'var(--text-primary)',
  };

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

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-5 sm:px-8 py-10 lg:py-14">
        {/* Back & Breadcrumb */}
        <nav
          aria-label="Ruta de navegación"
          className="text-xs flex flex-wrap items-center gap-3 mb-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          <button
            type="button"
            onClick={onBack}
            className="btn-pu btn-pu-ghost btn-pu-sm py-2 px-3.5 text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('marketplace')}
            className="bg-transparent border-0 p-0 cursor-pointer underline-offset-4 hover:underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            Marketplace
          </button>
          <span>·</span>
          <span style={{ color: 'var(--text-accent-em)' }}>{categoryLabel}</span>
          {item.topic && (
            <>
              <span>·</span>
              <span>{item.topic}</span>
            </>
          )}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT EDITORIAL CONTENT (8 COLS) */}
          <div className="lg:col-span-8 space-y-14 min-w-0">
            {/* Gallery */}
            <div className="space-y-4">
              <div className="aspect-[16/10] w-full rounded-3xl overflow-hidden bg-black/25 relative shadow-2xl">
                {!heroImgFailed ? (
                  <img
                    src={gallery[selectedImgIdx] || gallery[0]}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Sparkles className="w-10 h-10" style={{ color: 'var(--accent)' }} />
                  </div>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-3 gap-4">
                  {gallery.slice(0, 3).map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedImgIdx(idx);
                        setHeroImgFailed(false);
                      }}
                      className="aspect-[16/9] rounded-2xl overflow-hidden border-0 cursor-pointer transition-all p-0"
                      style={{
                        opacity: selectedImgIdx === idx ? 1 : 0.55,
                        boxShadow:
                          selectedImgIdx === idx
                            ? '0 0 0 2px var(--accent)'
                            : 'none',
                      }}
                    >
                      <img
                        src={src}
                        alt={`${item.title} — vista ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Event Heading & Borderless Tonal Metadata Tiles */}
            <div className="space-y-6">
              <p className="eyebrow">
                {categoryLabel}
                {item.topic ? ` · ${item.topic}` : ''}
                {isOffering ? ` · ${target.item.modality}` : ' · Convivencia'}
              </p>

              <h1
                className="title-shadow font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold tracking-tight leading-[1.04] text-balance"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.title}
              </h1>

              {item.subtitle && (
                <p
                  className="text-base sm:text-lg leading-relaxed max-w-2xl"
                  style={{ color: 'var(--text-body)' }}
                >
                  {item.subtitle}
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <div className="vinculo-panel-surface rounded-3xl p-5 sm:p-6">
                  <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    Fecha
                  </p>
                  <p className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {selectedSchedule}
                  </p>
                </div>
                <div className="vinculo-panel-surface rounded-3xl p-5 sm:p-6">
                  <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    Lugar
                  </p>
                  <p className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {locationText}
                  </p>
                </div>
                <div className="vinculo-panel-surface rounded-3xl p-5 sm:p-6">
                  <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <Clock3 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    Duración
                  </p>
                  <p
                    className="mt-1.5 text-sm font-semibold tabular-nums"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {isOffering ? `${target.item.durationMin} minutos` : 'Fin de semana / varios días'}
                  </p>
                </div>
                <div className="vinculo-panel-surface rounded-3xl p-5 sm:p-6">
                  <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <Globe className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    Idioma
                  </p>
                  <p className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {creator.languages}
                  </p>
                </div>
              </div>
            </div>

            {/* Description & Highlights */}
            <section className="space-y-6">
              <div>
                <p className="eyebrow mb-2.5">Sobre esta convocatoria</p>
                <p
                  className="text-base leading-[1.82] max-w-3xl"
                  style={{ color: 'var(--text-body)' }}
                >
                  {item.description}
                </p>
              </div>

              <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-3.5">
                <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Puntos clave de la práctica
                </p>
                <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-body)' }}>
                  {highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--accent)' }}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Step-by-Step Itinerary */}
            <section className="space-y-6">
              <div>
                <p className="eyebrow mb-1.5">Estructura del encuentro</p>
                <h2 className="title-shadow font-display text-3xl font-semibold tracking-tight">
                  Cómo transcurre paso a paso
                </h2>
              </div>

              <div className="space-y-3.5">
                {itinerary.map((step, idx) => (
                  <div
                    key={`${step.time}-${idx}`}
                    className="vinculo-panel-surface rounded-3xl p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-3"
                  >
                    <p
                      className="sm:col-span-4 font-code text-xs"
                      style={{ color: 'var(--accent)' }}
                    >
                      {step.time}
                    </p>
                    <div className="sm:col-span-8">
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {step.title}
                      </p>
                      <p
                        className="mt-1 text-sm leading-relaxed"
                        style={{ color: 'var(--text-body)' }}
                      >
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* What's Included & Requirements */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-4">
                <p className="eyebrow">Qué incluye tu entrada</p>
                <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-body)' }}>
                  {included.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--success-text)' }}
                      />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-4">
                <p className="eyebrow">Qué conviene tener en cuenta</p>
                <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-body)' }}>
                  {requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2.5">
                      <Sparkles
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--accent)' }}
                      />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Facilitator Dossier */}
            <section>
              <div className="vinculo-panel-surface rounded-3xl p-8 sm:p-10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-20 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center bg-black/20">
                      {!avatarFailed ? (
                        <img
                          src={creator.photoUrl}
                          alt={creator.name}
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarFailed(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-6 h-6" style={{ color: 'var(--accent)' }} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="eyebrow">Quien facilita</p>
                      <h2
                        className="mt-0.5 font-display text-2xl sm:text-3xl font-semibold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {creator.name}
                      </h2>
                      <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                        {creator.roleLabel} · {creator.yearsExperience} años de práctica ·{' '}
                        {creator.city}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenCreator(creator)}
                    className="btn-pu btn-pu-ghost btn-pu-sm self-start sm:self-center"
                  >
                    <span>Ver perfil completo</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>

                <p className="text-sm leading-[1.75]" style={{ color: 'var(--text-body)' }}>
                  {creator.bio}
                </p>

                <div
                  className="rounded-2xl p-5 flex items-start gap-2.5 text-xs leading-relaxed"
                  style={{
                    background: 'var(--bg-surface-alt)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <ShieldCheck
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: 'var(--accent)' }}
                  />
                  <span>{item.declaredTraining || creator.declaredTraining}</span>
                </div>
              </div>
            </section>

            {/* Venue & Cancellation Policy */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-2.5">
                <p className="eyebrow">Acceso y ubicación</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                  {item.venueNote ||
                    (isOffering
                      ? `Modalidad ${target.item.modality} (${target.item.city}). Recibirás las indicaciones concretas al emitir tu entrada.`
                      : `Espacio en ${target.item.location}. Las coordenadas de llegada se comparten tras reservar plaza.`)}
                </p>
              </div>
              <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-2.5">
                <p className="eyebrow">Política de cancelación</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                  {item.cancellationPolicy ||
                    'Cancelación o cambio de fecha gratuito avisando hasta 48 horas antes desde tu panel de Mis entradas.'}
                </p>
              </div>
            </section>

            {/* FAQ Accordion */}
            <section className="space-y-5">
              <div>
                <p className="eyebrow mb-1.5">Dudas habituales</p>
                <h2 className="title-shadow font-display text-3xl font-semibold tracking-tight">
                  Preguntas frecuentes
                </h2>
              </div>

              <div className="space-y-3.5">
                {faqs.map((faq, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.q}
                      className="vinculo-panel-surface rounded-3xl p-6 sm:p-7"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        aria-expanded={open}
                        className="w-full flex items-center justify-between gap-4 text-left bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <span
                          className="text-sm font-semibold leading-snug"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {faq.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                          style={{ color: 'var(--accent)' }}
                        />
                      </button>
                      {open && (
                        <p
                          className="mt-3 text-sm leading-relaxed"
                          style={{ color: 'var(--text-body)' }}
                        >
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Mandatory Aviso de no terapia */}
            <section className="vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-2.5">
              <p className="eyebrow">Aviso de no terapia</p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Las constelaciones familiares, el coaching sistémico y las prácticas contemplativas
                no son terapia ni sustituyen tratamiento médico o atención psicológica. La formación
                mostrada es formación declarada por cada facilitador.
              </p>
            </section>
          </div>

          {/* RIGHT STICKY PASS WIDGET (4 COLS) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-[96px] space-y-4">
            <div className="vinculo-panel-surface rounded-3xl p-8 sm:p-9 space-y-6 shadow-2xl">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <span
                    className="font-display text-4xl font-semibold tabular-nums"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.priceEur} €
                  </span>
                  <span className="ml-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    / plaza
                  </span>
                </div>
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{
                    color: spotsLeft > 0 ? 'var(--success-text)' : 'var(--error-text)',
                  }}
                >
                  {spotsLeft > 0 ? `${spotsLeft} plazas libres` : 'Aforo completo'}
                </span>
              </div>

              <div className="space-y-2">
                <div
                  className="w-full h-1.5 rounded-full overflow-hidden"
                  style={{ background: 'var(--bg-input)' }}
                >
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${occupancyPct}%`,
                      background: 'var(--accent)',
                    }}
                  />
                </div>
                <p className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {spotsBooked} de {spotsTotal} plazas confirmadas
                </p>
              </div>

              <div>
                <label
                  htmlFor="event-schedule-select"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Fecha o franja disponible
                </label>
                <select
                  id="event-schedule-select"
                  value={selectedSchedule}
                  onChange={(e) => setSelectedSchedule(e.target.value)}
                  style={inputStyle}
                  className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
                >
                  {scheduleList.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-qty-select"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Número de entradas
                </label>
                <select
                  id="event-qty-select"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  disabled={!isAvailable}
                  style={inputStyle}
                  className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer disabled:opacity-50"
                >
                  {Array.from(
                    { length: Math.max(1, Math.min(8, spotsLeft || 1)) },
                    (_, idx) => idx + 1
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'entrada' : 'entradas'} ({n * item.priceEur} €)
                    </option>
                  ))}
                </select>
              </div>

              <div
                className="flex items-center justify-between rounded-2xl px-5 py-4 text-sm"
                style={{ background: 'var(--bg-surface-alt)' }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Total a confirmar</span>
                <span
                  className="font-display text-2xl font-semibold tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {quantity * item.priceEur} €
                </span>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() =>
                    onReserve(target, {
                      schedule: selectedSchedule,
                      quantity,
                    })
                  }
                  className="btn-pu btn-pu-primary w-full disabled:opacity-50"
                >
                  <Ticket className="w-4 h-4" />
                  <span>
                    {!isAvailable
                      ? 'Sin plazas disponibles'
                      : isAuthenticated
                      ? 'Comprar entrada'
                      : 'Entrar para reservar'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(target)}
                  className="btn-pu btn-pu-ghost btn-pu-sm w-full"
                  aria-pressed={isSaved}
                >
                  {isSaved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Guardado en mi lista</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Guardar convocatoria</span>
                    </>
                  )}
                </button>
              </div>

              <ul
                className="pt-1 space-y-1.5 text-xs"
                style={{ color: 'var(--text-secondary)' }}
              >
                <li>· Código #PRN instantáneo y recordatorio en agenda.</li>
                <li>· Pago seguro con tarjeta guardada o Stripe.</li>
                <li>· {creator.responseTime}.</li>
              </ul>
            </div>
          </aside>
        </div>

        {/* RELATED EVENTS */}
        {relatedTargets.length > 0 && (
          <section className="mt-20 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-1.5">Sigue explorando</p>
                <h2 className="title-shadow font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                  Convocatorias relacionadas
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectSection('marketplace')}
                className="nav-link-pu bg-transparent border-0 cursor-pointer inline-flex items-center gap-1.5 self-start"
              >
                <span>Ver todo el Marketplace</span>
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {relatedTargets.map((rel) => (
                <EventListingCard
                  key={`${rel.kind}-${rel.item.id}`}
                  target={rel}
                  creators={creators}
                  layout="grid"
                  onOpenListing={onOpenListing}
                  onOpenCreator={onOpenCreator}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
