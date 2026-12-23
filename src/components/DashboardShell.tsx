import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  ExternalLink,
  Lock,
  LogOut,
  Menu,
  Moon,
  Mountain,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  Ticket,
  Trash2,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { PranaLogo } from './brand/PranaLogo';
import {
  CATEGORY_LABELS,
  CLASSIFICATION_TAGS,
  PROFILE_AVATAR_PRESETS,
  ROLE_META,
  SELLER_MONTHLY_FEE_EUR,
  VINCULO_IMAGES,
  VINCULO_TOPICS,
} from '../data/vinculoCatalog';
import { MarketplaceView } from './MarketplaceView';
import type {
  Booking,
  BookingStatus,
  BookingTarget,
  CreatorProfile,
  DashboardTab,
  MarketplaceFilterState,
  Offering,
  OfferingCategory,
  OfferingModality,
  PaymentMethod,
  ReminderLead,
  Retreat,
  SellerSubscription,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../types/vinculo';

interface DashboardShellProps {
  profile: UserProfile;
  authEmail: string | null;
  offerings: Offering[];
  myOfferings: Offering[];
  retreats: Retreat[];
  myRetreats: Retreat[];
  creators: CreatorProfile[];
  clientBookings: Booking[];
  providerBookings: Booking[];
  savedCards: PaymentMethod[];
  savedIds: Set<string>;
  subscription: SellerSubscription | null;
  stripeConfigured: boolean;
  marketplaceFilters: MarketplaceFilterState;
  initialTab?: DashboardTab;
  loadingData: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeMarketplaceFilters: (next: MarketplaceFilterState) => void;
  onOpenListing: (target: BookingTarget) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
  onToggleSave: (target: BookingTarget) => void;
  onGoToLanding: () => void;
  onSignOut: () => Promise<void>;
  onAddCard: (input: {
    brand: PaymentMethod['brand'];
    last4: string;
    expMonth: number;
    expYear: number;
    holderName: string;
    isDefault: boolean;
  }) => Promise<PaymentMethod>;
  onSetDefaultCard: (cardId: string) => Promise<void>;
  onDeleteCard: (cardId: string) => Promise<void>;
  onActivateSellerPlan: (paymentMethodLabel: string, useStripe: boolean) => Promise<void>;
  onCancelSellerPlan: () => Promise<void>;
  onUpdateBookingReminder: (
    bookingId: string,
    reminderEnabled: boolean,
    reminderLead: ReminderLead
  ) => Promise<void>;
  onCreateOffering: (input: {
    title: string;
    category: OfferingCategory;
    modality: OfferingModality;
    city: string;
    durationMin: number;
    priceEur: number;
    nextSlot: string;
    description: string;
    topic: string;
    tags?: string[];
    declaredTraining: string;
    spotsTotal: number;
  }) => Promise<void>;
  onToggleOfferingStatus: (offering: Offering) => Promise<void>;
  onDeleteOffering: (offeringId: string) => Promise<void>;
  onCreateRetreat: (input: {
    title: string;
    location: string;
    dateRange: string;
    spotsTotal: number;
    priceEur: number;
    description: string;
    topic: string;
    tags?: string[];
    declaredTraining: string;
  }) => Promise<void>;
  onChangeRetreatStatus: (retreat: Retreat, status: Retreat['status']) => Promise<void>;
  onDeleteRetreat: (retreatId: string) => Promise<void>;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>;
  onUpdateProfile: (input: {
    displayName: string;
    role: UserRole;
    city: string;
    bio: string;
    photoUrl?: string;
    specialty?: string;
    declaredTraining?: string;
    yearsExperience?: number;
    languages?: string;
    websiteOrChannel?: string;
  }) => Promise<void>;
  onSwitchRole: (role: UserRole) => Promise<void>;
}

function detectCardBrand(digits: string): PaymentMethod['brand'] {
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Tarjeta';
}

function StatusLabel({ status }: { status: BookingStatus }) {
  if (status === 'confirmada') {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs font-semibold"
        style={{ color: 'var(--success-text)' }}
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        Confirmada
      </span>
    );
  }
  if (status === 'cancelada') {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs font-semibold"
        style={{ color: 'var(--text-secondary)' }}
      >
        <XCircle className="w-3.5 h-3.5" />
        Cancelada
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold"
      style={{ color: 'var(--warning-text)' }}
    >
      <Bell className="w-3.5 h-3.5" />
      Pendiente
    </span>
  );
}

export function DashboardShell({
  profile,
  authEmail,
  offerings,
  myOfferings,
  retreats,
  myRetreats,
  creators,
  clientBookings,
  providerBookings,
  savedCards,
  savedIds,
  subscription,
  stripeConfigured,
  marketplaceFilters,
  initialTab = 'marketplace',
  loadingData,
  theme,
  onToggleTheme,
  onChangeMarketplaceFilters,
  onOpenListing,
  onOpenCreator,
  onToggleSave,
  onGoToLanding,
  onSignOut,
  onAddCard,
  onSetDefaultCard,
  onDeleteCard,
  onActivateSellerPlan,
  onCancelSellerPlan,
  onUpdateBookingReminder,
  onCreateOffering,
  onToggleOfferingStatus,
  onDeleteOffering,
  onCreateRetreat,
  onChangeRetreatStatus,
  onDeleteRetreat,
  onUpdateBookingStatus,
  onUpdateProfile,
  onSwitchRole,
}: DashboardShellProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Add card form
  const [rawCardNumber, setRawCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardHolder, setCardHolder] = useState(profile.displayName);

  // Guided end-to-end publish wizard (1 -> 2 -> 3 -> 4 done)
  const [publishStep, setPublishStep] = useState<1 | 2 | 3 | 4>(1);
  const [publishKind, setPublishKind] = useState<'offering' | 'retreat'>('offering');
  const [publishedPreviewTitle, setPublishedPreviewTitle] = useState('');
  const [publishedPreviewPrice, setPublishedPreviewPrice] = useState(0);

  // Inline card entry inside publish step 3 when no card saved
  const [inlineCardNum, setInlineCardNum] = useState('');
  const [inlineCardExp, setInlineCardExp] = useState('08/28');
  const [inlineCardHolder, setInlineCardHolder] = useState(profile.displayName);

  // Offering fields
  const [offTitle, setOffTitle] = useState('');
  const [offCategory, setOffCategory] = useState<OfferingCategory>('constelacion-1a1');
  const [offModality, setOffModality] = useState<OfferingModality>('Online');
  const [offCity, setOffCity] = useState(profile.city || 'Madrid · Online');
  const [offDuration, setOffDuration] = useState(75);
  const [offPrice, setOffPrice] = useState(75);
  const [offSpots, setOffSpots] = useState(8);
  const [offSlot, setOffSlot] = useState('Jueves 18:00 CET');
  const [offTopic, setOffTopic] = useState<string>(VINCULO_TOPICS[0]);
  const [offTraining, setOffTraining] = useState(profile.declaredTraining || '');
  const [offDesc, setOffDesc] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Terapia holística',
    'Coach 1:1',
  ]);

  // Retreat fields
  const [retTitle, setRetTitle] = useState('');
  const [retLocation, setRetLocation] = useState('');
  const [retDates, setRetDates] = useState('');
  const [retSpots, setRetSpots] = useState(14);
  const [retPrice, setRetPrice] = useState(340);
  const [retTopic, setRetTopic] = useState<string>(VINCULO_TOPICS[5]);
  const [retTraining, setRetTraining] = useState(profile.declaredTraining || '');
  const [retDesc, setRetDesc] = useState('');

  // Profile edit state
  const [profName, setProfName] = useState(profile.displayName);
  const [profRole, setProfRole] = useState<UserRole>(profile.role);
  const [profCity, setProfCity] = useState(profile.city);
  const [profBio, setProfBio] = useState(profile.bio);
  const [profPhotoUrl, setProfPhotoUrl] = useState(
    profile.photoUrl || PROFILE_AVATAR_PRESETS[0].url
  );
  const [profSpecialty, setProfSpecialty] = useState(profile.specialty || '');
  const [profTraining, setProfTraining] = useState(profile.declaredTraining || '');
  const [profYears, setProfYears] = useState(profile.yearsExperience ?? 0);
  const [profLanguages, setProfLanguages] = useState(profile.languages || 'Español');
  const [profWebsite, setProfWebsite] = useState(profile.websiteOrChannel || '');

  useEffect(() => {
    setProfRole(profile.role);
  }, [profile.role]);

  const isSellerActive = subscription?.status === 'activa';

  const activeBuyerBookings = useMemo(
    () => clientBookings.filter((b) => b.status !== 'cancelada'),
    [clientBookings]
  );

  const navItems = useMemo(() => {
    const items: {
      id: DashboardTab;
      label: string;
      icon: typeof Store;
      count?: number;
    }[] = [{ id: 'marketplace', label: 'Marketplace', icon: Store }];

    if (profile.role === 'comprador') {
      items.push(
        { id: 'agenda', label: 'Agenda', icon: Calendar, count: activeBuyerBookings.length },
        { id: 'compras', label: 'Mis entradas', icon: Ticket, count: clientBookings.length },
        { id: 'tarjetas', label: 'Tarjetas', icon: CreditCard, count: savedCards.length }
      );
    } else {
      items.push(
        {
          id: 'publicaciones',
          label: 'Publicar',
          icon: Plus,
          count: myOfferings.length + myRetreats.length,
        },
        { id: 'ventas', label: 'Ventas', icon: Ticket, count: providerBookings.length },
        { id: 'suscripcion', label: 'Plan 29 €', icon: Crown },
        { id: 'tarjetas', label: 'Tarjetas', icon: CreditCard, count: savedCards.length }
      );
    }
    items.push({ id: 'perfil', label: 'Mi cuenta', icon: User });
    return items;
  }, [
    profile.role,
    activeBuyerBookings.length,
    clientBookings.length,
    savedCards.length,
    myOfferings.length,
    myRetreats.length,
    providerBookings.length,
  ]);

  const activeTabLabel =
    activeTab === 'publicaciones'
      ? 'Publicar evento'
      : navItems.find((item) => item.id === activeTab)?.label ?? 'Marketplace';

  const defaultCard = useMemo(
    () => savedCards.find((c) => c.isDefault) || savedCards[0] || null,
    [savedCards]
  );

  const totalSalesEur = useMemo(
    () =>
      providerBookings
        .filter((b) => b.status !== 'cancelada')
        .reduce((acc, b) => acc + (b.totalPriceEur ?? 0), 0),
    [providerBookings]
  );

  const totalTicketsSold = useMemo(
    () =>
      providerBookings
        .filter((b) => b.status !== 'cancelada')
        .reduce((acc, b) => acc + (b.quantity ?? 1), 0),
    [providerBookings]
  );

  function openPublishFlow() {
    setFeedbackMsg(null);
    if (publishStep === 4) {
      setPublishStep(1);
    }
    setActiveTab('publicaciones');
    setMobileNavOpen(false);
  }

  function handleModeSwitch(nextRole: UserRole) {
    if (nextRole === profile.role) return;
    setFeedbackMsg(null);
    void onSwitchRole(nextRole);
    if (nextRole === 'comprador' && (activeTab === 'ventas' || activeTab === 'suscripcion')) {
      setActiveTab('agenda');
    } else if (nextRole === 'vendedor' && (activeTab === 'agenda' || activeTab === 'compras')) {
      setActiveTab('publicaciones');
    }
  }

  async function handleAddCardSubmit(e: FormEvent) {
    e.preventDefault();
    const digits = rawCardNumber.replace(/\D/g, '');
    if (digits.length < 12 || digits.length > 19) {
      setFeedbackMsg('Introduce un número de tarjeta válido.');
      return;
    }
    const [mmStr, yyStr] = cardExpiry.split('/');
    const expMonth = Number(mmStr);
    const expYearRaw = Number(yyStr);
    const expYear = expYearRaw < 100 ? 2000 + expYearRaw : expYearRaw;
    if (
      !Number.isFinite(expMonth) ||
      expMonth < 1 ||
      expMonth > 12 ||
      !Number.isFinite(expYear) ||
      expYear < 2025
    ) {
      setFeedbackMsg('Usa formato MM/AA.');
      return;
    }

    setActionBusy(true);
    setFeedbackMsg(null);
    try {
      const brand = detectCardBrand(digits);
      const last4 = digits.slice(-4);
      await onAddCard({
        brand,
        last4,
        expMonth,
        expYear,
        holderName: cardHolder.trim() || profile.displayName,
        isDefault: savedCards.length === 0,
      });
      setRawCardNumber('');
      setFeedbackMsg(`Tarjeta ${brand} •••• ${last4} guardada.`);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleActivatePlan(useStripe: boolean) {
    const label = defaultCard
      ? `${defaultCard.brand} •••• ${defaultCard.last4}`
      : stripeConfigured
      ? 'Stripe Checkout'
      : 'Tarjeta en cuenta';
    setActionBusy(true);
    setFeedbackMsg(null);
    try {
      await onActivateSellerPlan(label, useStripe);
      setFeedbackMsg('Plan Vendedor (29 €/mes) activado.');
    } catch (err) {
      setFeedbackMsg(
        err instanceof Error ? err.message : 'No pudimos activar la suscripción.'
      );
    } finally {
      setActionBusy(false);
    }
  }

  function handleNextFromStep1() {
    setFeedbackMsg(null);
    if (publishKind === 'offering') {
      if (offTitle.trim().length < 4) {
        setFeedbackMsg('Escribe un título de al menos 4 caracteres.');
        return;
      }
    } else {
      if (retTitle.trim().length < 4 || retLocation.trim().length < 2) {
        setFeedbackMsg('Completa el nombre del retiro y la ubicación.');
        return;
      }
    }
    setPublishStep(2);
  }

  function handleNextFromStep2() {
    setFeedbackMsg(null);
    if (publishKind === 'offering') {
      if (offSlot.trim().length < 3 || offDesc.trim().length < 10) {
        setFeedbackMsg('Indica la fecha y una descripción de al menos 10 caracteres.');
        return;
      }
    } else {
      if (retDates.trim().length < 4 || retDesc.trim().length < 10) {
        setFeedbackMsg('Indica las fechas y una descripción de al menos 10 caracteres.');
        return;
      }
    }
    setPublishStep(3);
  }

  async function handlePublishFinal(useStripeCheckout = false) {
    setActionBusy(true);
    setFeedbackMsg(null);
    try {
      let paymentMethodLabel = defaultCard
        ? `${defaultCard.brand} •••• ${defaultCard.last4}`
        : 'Stripe Checkout';

      // If seller plan isn't active yet, activate it seamlessly in this same flow
      if (!isSellerActive) {
        if (!useStripeCheckout && !defaultCard) {
          const digits = inlineCardNum.replace(/\D/g, '');
          if (digits.length < 12 || digits.length > 19) {
            setFeedbackMsg('Introduce una tarjeta válida para activar el Plan Vendedor (29 €/mes).');
            setActionBusy(false);
            return;
          }
          const [mmStr, yyStr] = inlineCardExp.split('/');
          const expMonth = Number(mmStr);
          const expYearRaw = Number(yyStr);
          const expYear = expYearRaw < 100 ? 2000 + expYearRaw : expYearRaw;
          if (
            !Number.isFinite(expMonth) ||
            expMonth < 1 ||
            expMonth > 12 ||
            !Number.isFinite(expYear) ||
            expYear < 2025
          ) {
            setFeedbackMsg('Usa formato de caducidad MM/AA.');
            setActionBusy(false);
            return;
          }
          const brand = detectCardBrand(digits);
          const last4 = digits.slice(-4);
          await onAddCard({
            brand,
            last4,
            expMonth,
            expYear,
            holderName: inlineCardHolder.trim() || profile.displayName,
            isDefault: savedCards.length === 0,
          });
          paymentMethodLabel = `${brand} •••• ${last4}`;
          setInlineCardNum('');
        }

        await onActivateSellerPlan(paymentMethodLabel, useStripeCheckout);
        if (useStripeCheckout) {
          return;
        }
      }

      if (publishKind === 'offering') {
        const cleanTitle = offTitle.trim();
        await onCreateOffering({
          title: cleanTitle,
          category: offCategory,
          modality: offModality,
          city: offCity.trim() || 'Online',
          durationMin: Number(offDuration),
          priceEur: Number(offPrice),
          nextSlot: offSlot.trim(),
          description: offDesc.trim(),
          topic: offTopic,
          tags: selectedTags,
          declaredTraining:
            offTraining.trim() || 'Formación declarada en perfil prana',
          spotsTotal: Number(offSpots),
        });
        setPublishedPreviewTitle(cleanTitle);
        setPublishedPreviewPrice(Number(offPrice));
        setOffTitle('');
        setOffDesc('');
      } else {
        const cleanTitle = retTitle.trim();
        await onCreateRetreat({
          title: cleanTitle,
          location: retLocation.trim(),
          dateRange: retDates.trim(),
          spotsTotal: Number(retSpots),
          priceEur: Number(retPrice),
          description: retDesc.trim(),
          topic: retTopic,
          tags: selectedTags,
          declaredTraining:
            retTraining.trim() || 'Formación declarada en perfil prana',
        });
        setPublishedPreviewTitle(cleanTitle);
        setPublishedPreviewPrice(Number(retPrice));
        setRetTitle('');
        setRetLocation('');
        setRetDates('');
        setRetDesc('');
      }

      setPublishStep(4);
      setFeedbackMsg('Convocatoria publicada en el Marketplace.');
    } catch (err) {
      setFeedbackMsg(
        err instanceof Error ? err.message : 'No pudimos completar la publicación.'
      );
    } finally {
      setActionBusy(false);
    }
  }

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    if (profName.trim().length < 2) {
      setFeedbackMsg('El nombre visible debe tener al menos 2 caracteres.');
      return;
    }
    setActionBusy(true);
    setFeedbackMsg(null);
    try {
      await onUpdateProfile({
        displayName: profName.trim(),
        role: profRole,
        city: profCity.trim(),
        bio: profBio.trim(),
        photoUrl: profPhotoUrl.trim(),
        specialty: profSpecialty.trim(),
        declaredTraining: profTraining.trim(),
        yearsExperience: Number(profYears) || 0,
        languages: profLanguages.trim() || 'Español',
        websiteOrChannel: profWebsite.trim(),
      });
      setFeedbackMsg('Perfil actualizado.');
    } finally {
      setActionBusy(false);
    }
  }

  const inputStyle = {
    background: 'var(--bg-input)',
    color: 'var(--text-primary)',
  };

  // Live preview computed values for Publish Wizard Step 3
  const previewTitle =
    (publishKind === 'offering' ? offTitle : retTitle).trim() || 'Tu nueva convocatoria';
  const previewCategory =
    publishKind === 'offering' ? CATEGORY_LABELS[offCategory] : 'Retiro abierto';
  const previewLocation =
    publishKind === 'offering'
      ? `${offModality} · ${offCity || 'Online'}`
      : retLocation || 'Ubicación por confirmar';
  const previewSchedule =
    publishKind === 'offering' ? offSlot || 'Por definir' : retDates || 'Fechas abiertas';
  const previewPrice = publishKind === 'offering' ? offPrice : retPrice;
  const previewSpots = publishKind === 'offering' ? offSpots : retSpots;
  const previewDesc =
    (publishKind === 'offering' ? offDesc : retDesc).trim() ||
    'Descripción breve visible en el catálogo del Marketplace para orientar al participante.';
  const previewImage =
    publishKind === 'offering' ? VINCULO_IMAGES.sessionTable : VINCULO_IMAGES.retreatValley;

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between px-5 py-6 gap-5">
      <div className="space-y-4">
        {/* Top Row: Brand + Theme */}
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={onGoToLanding}
            className="inline-flex items-center gap-2.5 bg-transparent border-0 p-0 cursor-pointer group"
          >
            <PranaLogo
              theme={theme}
              className="h-8 w-auto object-contain select-none transition-transform group-hover:scale-105"
            />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            className="header-icon-btn w-9 h-9 rounded-xl"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>

        {/* User Profile Capsule */}
        <div
          className="rounded-2xl p-4 flex items-center gap-3.5"
          style={{ background: 'var(--bg-surface-alt)' }}
        >
          <div
            className="w-11 h-11 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center"
            style={{ background: 'var(--bg-input)' }}
          >
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className="font-display text-sm font-bold truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {profile.displayName}
            </p>
            <p
              className="text-[11px] font-medium truncate"
              style={{ color: 'var(--text-accent-em)' }}
            >
              {profile.role === 'comprador'
                ? 'Modo Comprador'
                : isSellerActive
                ? 'Vendedor · Activo'
                : 'Vendedor · 29 €/mes'}
            </p>
          </div>
        </div>

        {/* Mode Switcher: Comprador | Vendedor */}
        <div
          role="group"
          aria-label="Modo del panel"
          className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl"
          style={{ background: 'var(--bg-input)' }}
        >
          <button
            type="button"
            onClick={() => handleModeSwitch('comprador')}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl text-xs font-bold border-0 cursor-pointer transition-all"
            style={{
              background:
                profile.role === 'comprador' ? 'var(--btn-primary-bg)' : 'transparent',
              color:
                profile.role === 'comprador'
                  ? 'var(--btn-primary-fg)'
                  : 'var(--text-secondary)',
              boxShadow:
                profile.role === 'comprador' ? '0 4px 12px rgba(109,40,217,0.28)' : 'none',
            }}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>Comprador</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('vendedor')}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl text-xs font-bold border-0 cursor-pointer transition-all"
            style={{
              background:
                profile.role === 'vendedor' ? 'var(--btn-primary-bg)' : 'transparent',
              color:
                profile.role === 'vendedor'
                  ? 'var(--btn-primary-fg)'
                  : 'var(--text-secondary)',
              boxShadow:
                profile.role === 'vendedor' ? '0 4px 12px rgba(109,40,217,0.28)' : 'none',
            }}
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span>Vendedor</span>
          </button>
        </div>

        {/* Dedicated Sidebar Publish CTA (visible in both buyer & seller modes) */}
        <button
          type="button"
          onClick={openPublishFlow}
          className="btn-pu btn-pu-primary w-full rounded-2xl py-3 text-sm"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Publicar evento</span>
        </button>

        {/* Sculpted Navigation Links */}
        <nav aria-label="Menú principal" className="space-y-1.5 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                  setFeedbackMsg(null);
                }}
                className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 text-sm font-medium rounded-2xl border-0 transition-all whitespace-nowrap cursor-pointer"
                style={{
                  background: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-body)',
                }}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                    style={{
                      background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                      color: active ? 'var(--btn-primary-fg)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className={`truncate ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className="font-code text-[11px] px-2.5 py-0.5 rounded-lg tabular-nums shrink-0"
                    style={{
                      background: active ? 'var(--bg-surface)' : 'var(--bg-input)',
                      color: active ? 'var(--text-accent-em)' : 'var(--text-secondary)',
                    }}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Compact Utility Tray */}
      <div
        className="grid grid-cols-2 gap-1.5 p-2 rounded-2xl"
        style={{ background: 'var(--bg-input)' }}
      >
        <button
          type="button"
          onClick={onGoToLanding}
          className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 text-xs font-medium rounded-xl border-0 cursor-pointer transition-colors hover:opacity-80"
          style={{ background: 'transparent', color: 'var(--text-secondary)' }}
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>Inicio</span>
        </button>
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 text-xs font-medium rounded-xl border-0 cursor-pointer transition-colors hover:opacity-80"
          style={{ background: 'transparent', color: 'var(--text-secondary)' }}
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>Salir</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative z-10 min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Floating Glass Navigation Rail */}
      <aside
        className="hidden lg:block w-[264px] backdrop-blur-2xl fixed top-4 bottom-4 left-4 z-30 rounded-[30px] overflow-y-auto"
        style={{ background: 'var(--bg-surface)', boxShadow: 'var(--card-shadow)' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Header */}
      <header
        className="lg:hidden sticky top-0 z-40 h-14 backdrop-blur-2xl px-4 flex items-center justify-between gap-3"
        style={{ background: 'var(--bg-header)', boxShadow: 'var(--header-shadow-scrolled)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <PranaLogo theme={theme} className="h-7 w-auto object-contain shrink-0 select-none" />
          <span className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
            · {activeTabLabel}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {activeTab !== 'publicaciones' && (
            <button
              type="button"
              onClick={openPublishFlow}
              className="btn-pu btn-pu-primary btn-pu-sm py-1.5 px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publicar</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="header-icon-btn"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside
            className="relative z-10 w-72 max-w-[84vw] h-full backdrop-blur-2xl overflow-y-auto"
            style={{ background: 'var(--bg-mobile-menu)', boxShadow: 'var(--card-shadow)' }}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-[296px]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 lg:py-12">
          {/* Panel Header Banner with clear Publish CTA */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
            <div>
              <p className="eyebrow">
                {profile.role === 'comprador' ? 'Modo Comprador' : 'Modo Vendedor'}
              </p>
              <h1
                className="mt-1 title-shadow font-display text-3xl sm:text-4xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {activeTabLabel}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {activeTab !== 'marketplace' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('marketplace')}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  <Store className="w-4 h-4" />
                  Marketplace
                </button>
              )}
              {activeTab !== 'publicaciones' && (
                <button
                  type="button"
                  onClick={openPublishFlow}
                  className="btn-pu btn-pu-primary btn-pu-sm"
                >
                  <Plus className="w-4 h-4" />
                  Publicar evento
                </button>
              )}
            </div>
          </div>

          {feedbackMsg && (
            <div
              role="status"
              className="vinculo-panel-surface mt-6 rounded-2xl px-5 py-4 text-sm flex items-center justify-between gap-4"
            >
              <span>{feedbackMsg}</span>
              <button
                type="button"
                onClick={() => setFeedbackMsg(null)}
                aria-label="Cerrar aviso"
                className="text-xs font-bold cursor-pointer bg-transparent border-0"
                style={{ color: 'var(--accent)' }}
              >
                Cerrar
              </button>
            </div>
          )}

          {/* TAB: LOGGED-IN MARKETPLACE INSTANCE */}
          {activeTab === 'marketplace' && (
            <div className="mt-8">
              <MarketplaceView
                mode="authenticated"
                offerings={offerings}
                retreats={retreats}
                creators={creators}
                filters={marketplaceFilters}
                savedIds={savedIds}
                userRole={profile.role}
                onChangeFilters={onChangeMarketplaceFilters}
                onOpenListing={onOpenListing}
                onOpenCreator={onOpenCreator}
                onToggleSave={onToggleSave}
                onRequireAuth={() => {}}
                onOpenSellerPublish={openPublishFlow}
                onOpenBuyerOrders={() => setActiveTab('compras')}
              />
            </div>
          )}

          {/* TAB: BUYER AGENDA & REMINDERS */}
          {activeTab === 'agenda' && (
            <div className="mt-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="vinculo-panel-surface rounded-3xl p-7">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Próximos encuentros
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">
                    {activeBuyerBookings.length}
                  </p>
                </div>
                <div className="vinculo-panel-surface rounded-3xl p-7">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Recordatorios activos
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">
                    {
                      activeBuyerBookings.filter((b) => b.reminderEnabled !== false).length
                    }
                  </p>
                </div>
                <div className="vinculo-panel-surface rounded-3xl p-7">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Guardados
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">
                    {savedIds.size}
                  </p>
                </div>
              </div>

              {loadingData ? (
                <div className="vinculo-panel-surface rounded-3xl p-9 text-sm">
                  Cargando agenda...
                </div>
              ) : activeBuyerBookings.length === 0 ? (
                <div className="vinculo-panel-surface rounded-3xl p-12 text-center space-y-5">
                  <p className="font-display text-2xl font-bold">
                    Tu agenda está libre
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('marketplace')}
                      className="btn-pu btn-pu-primary btn-pu-sm"
                    >
                      Explorar Marketplace
                    </button>
                    <button
                      type="button"
                      onClick={openPublishFlow}
                      className="btn-pu btn-pu-ghost btn-pu-sm"
                    >
                      Publicar evento
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeBuyerBookings.map((b) => (
                    <div
                      key={b.id}
                      className="vinculo-card rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-code text-xs" style={{ color: 'var(--accent)' }}>
                            {b.scheduledFor} · {b.ticketCode || 'Entrada'}
                          </span>
                          <StatusLabel status={b.status} />
                        </div>
                        <h3 className="font-display text-xl font-bold">{b.targetTitle}</h3>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {b.providerName} · {b.quantity ?? 1}{' '}
                          {(b.quantity ?? 1) === 1 ? 'plaza' : 'plazas'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                          <select
                            aria-label="Configurar recordatorio"
                            value={
                              b.reminderEnabled === false
                                ? 'sin_recordatorio'
                                : b.reminderLead || '24h'
                            }
                            onChange={(e) => {
                              const lead = e.target.value as ReminderLead;
                              void onUpdateBookingReminder(
                                b.id,
                                lead !== 'sin_recordatorio',
                                lead
                              );
                            }}
                            style={inputStyle}
                            className="rounded-2xl border-0 px-4 py-2.5 text-xs font-medium focus:outline-none cursor-pointer"
                          >
                            <option value="24h">Avisar 24h antes</option>
                            <option value="1h">Avisar 1h antes</option>
                            <option value="15m">Avisar 15m antes</option>
                            <option value="sin_recordatorio">Silenciado</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedTicket(b)}
                          className="btn-pu btn-pu-ghost btn-pu-sm"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          Ver pase
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: BUYER TICKETS & PURCHASES */}
          {activeTab === 'compras' && (
            <div className="mt-8 space-y-4">
              {clientBookings.length === 0 ? (
                <div className="vinculo-panel-surface rounded-3xl p-12 text-center space-y-5">
                  <p className="font-display text-2xl font-bold">
                    Sin entradas todavía
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('marketplace')}
                    className="btn-pu btn-pu-primary btn-pu-sm"
                  >
                    Explorar Marketplace
                  </button>
                </div>
              ) : (
                clientBookings.map((b) => (
                  <div
                    key={b.id}
                    className="vinculo-card rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-code text-xs" style={{ color: 'var(--accent)' }}>
                          {b.ticketCode || b.id.slice(0, 8)} ·{' '}
                          {b.paymentStatus === 'reembolsada' ? 'Reembolsada' : 'Pagada'}
                        </span>
                        <StatusLabel status={b.status} />
                      </div>
                      <h3 className="font-display text-xl font-bold">{b.targetTitle}</h3>
                      <p className="text-xs tabular-nums" style={{ color: 'var(--text-body)' }}>
                        {b.scheduledFor} · {b.quantity ?? 1} entrada(s) ·{' '}
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {b.totalPriceEur ?? 0} €
                        </strong>{' '}
                        · {b.paymentMethodLabel || 'Tarjeta'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedTicket(b)}
                        className="btn-pu btn-pu-primary btn-pu-sm"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        Ver pase
                      </button>
                      {b.status !== 'cancelada' && (
                        <button
                          type="button"
                          onClick={() => void onUpdateBookingStatus(b.id, 'cancelada')}
                          className="btn-pu btn-pu-ghost btn-pu-sm"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: PAYMENT CARDS */}
          {activeTab === 'tarjetas' && (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="font-display text-2xl font-bold">Tarjetas guardadas</h2>
                {savedCards.length === 0 ? (
                  <div className="vinculo-panel-surface rounded-3xl p-9 text-sm">
                    Sin tarjetas guardadas todavía.
                  </div>
                ) : (
                  savedCards.map((card) => (
                    <div
                      key={card.id}
                      className="vinculo-card rounded-3xl p-6 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className="w-11 h-11 rounded-2xl flex items-center justify-center"
                          style={{ background: 'var(--bg-input)' }}
                        >
                          <CreditCard className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold font-code">
                            {card.brand} •••• {card.last4}{' '}
                            {card.isDefault && (
                              <span className="ml-2 font-sans text-xs" style={{ color: 'var(--accent)' }}>
                                · Principal
                              </span>
                            )}
                          </p>
                          <p
                            className="text-xs tabular-nums"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {card.holderName} · {String(card.expMonth).padStart(2, '0')}/
                            {String(card.expYear).slice(-2)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!card.isDefault && (
                          <button
                            type="button"
                            onClick={() => void onSetDefaultCard(card.id)}
                            className="btn-pu btn-pu-ghost btn-pu-sm"
                          >
                            Usar principal
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onDeleteCard(card.id)}
                          aria-label="Eliminar tarjeta"
                          className="header-icon-btn"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleAddCardSubmit}
                className="lg:col-span-5 vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-bold">Añadir tarjeta</h3>
                  <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                </div>

                <div>
                  <label
                    htmlFor="dash-card-num"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Número de tarjeta
                  </label>
                  <input
                    id="dash-card-num"
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={22}
                    value={rawCardNumber}
                    onChange={(e) => setRawCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    style={inputStyle}
                    className="w-full rounded-2xl border-0 px-4 py-3 text-sm font-code focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="dash-card-exp"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Caducidad
                    </label>
                    <input
                      id="dash-card-exp"
                      type="text"
                      required
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="08/28"
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm font-code focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="dash-card-holder"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Titular
                    </label>
                    <input
                      id="dash-card-holder"
                      type="text"
                      required
                      maxLength={80}
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={actionBusy}
                  className="btn-pu btn-pu-primary btn-pu-sm w-full disabled:opacity-60"
                >
                  Guardar tarjeta
                </button>
              </form>
            </div>
          )}

          {/* TAB: SELLER SUBSCRIPTION */}
          {activeTab === 'suscripcion' && (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow">Plan Vendedor</p>
                    <h2 className="mt-1 font-display text-4xl font-bold tabular-nums">
                      {SELLER_MONTHLY_FEE_EUR} €{' '}
                      <span className="text-base font-sans font-normal" style={{ color: 'var(--text-secondary)' }}>
                        / mes
                      </span>
                    </h2>
                  </div>
                  <span
                    className="text-xs font-bold"
                    style={{
                      color: isSellerActive ? 'var(--success-text)' : 'var(--warning-text)',
                    }}
                  >
                    {isSellerActive ? 'Activa' : 'Inactiva'}
                  </span>
                </div>

                {isSellerActive && subscription && (
                  <div
                    className="rounded-2xl p-5 text-xs space-y-1.5"
                    style={{ background: 'var(--bg-surface-alt)' }}
                  >
                    <p>
                      Pago: <strong>{subscription.paymentMethodLabel}</strong>
                    </p>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      Renovación: {subscription.currentPeriodEnd}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  {!isSellerActive ? (
                    <>
                      {stripeConfigured && (
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleActivatePlan(true)}
                          className="btn-pu btn-pu-primary btn-pu-sm disabled:opacity-60"
                        >
                          Activar con Stripe (29 €/mes)
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={actionBusy || (!defaultCard && !stripeConfigured)}
                        onClick={() => void handleActivatePlan(false)}
                        className="btn-pu btn-pu-primary btn-pu-sm disabled:opacity-50"
                      >
                        {defaultCard
                          ? `Activar con ${defaultCard.brand} •••• ${defaultCard.last4}`
                          : 'Activar (29 €/mes)'}
                      </button>
                      {!defaultCard && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('tarjetas')}
                          className="btn-pu btn-pu-ghost btn-pu-sm"
                        >
                          Añadir tarjeta
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={openPublishFlow}
                        className="btn-pu btn-pu-primary btn-pu-sm"
                      >
                        Publicar evento
                      </button>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void onCancelSellerPlan()}
                        className="btn-pu btn-pu-ghost btn-pu-sm"
                      >
                        Cancelar plan
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-3.5">
                <p className="eyebrow">Incluido</p>
                <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-body)' }}>
                  <li>· Eventos ilimitados en Marketplace</li>
                  <li>· Control de plazas y códigos #PRN</li>
                  <li>· Gestión de ventas y asistentes</li>
                  <li>· Sin permanencia</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB: END-TO-END GUIDED PUBLISH FLOW (FROM BUYER OR SELLER) */}
          {activeTab === 'publicaciones' && (
            <div className="mt-8 space-y-10">
              <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-8">
                {/* 3-Step Visual Stepper */}
                {publishStep !== 4 && (
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    {(
                      [
                        { step: 1, label: '1. Qué publicas' },
                        { step: 2, label: '2. Fecha y tarifa' },
                        {
                          step: 3,
                          label: isSellerActive ? '3. Revisar y publicar' : '3. Activar y publicar',
                        },
                      ] as const
                    ).map((item) => {
                      const active = publishStep === item.step;
                      const completed = publishStep > item.step;
                      return (
                        <button
                          key={item.step}
                          type="button"
                          onClick={() => {
                            if (item.step < publishStep) {
                              setPublishStep(item.step);
                            }
                          }}
                          className="rounded-2xl px-4 py-3 text-xs font-bold text-left border-0 transition-all flex items-center justify-between gap-2 cursor-pointer"
                          style={{
                            background: active
                              ? 'var(--btn-primary-bg)'
                              : completed
                              ? 'var(--accent-soft)'
                              : 'var(--bg-input)',
                            color: active
                              ? 'var(--btn-primary-fg)'
                              : completed
                              ? 'var(--text-accent-em)'
                              : 'var(--text-secondary)',
                          }}
                        >
                          <span className="truncate">{item.label}</span>
                          {completed && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* STEP 1: FORMAT, TITLE & LOCATION */}
                {publishStep === 1 && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setPublishKind('offering')}
                        className="rounded-3xl p-6 text-left border-0 cursor-pointer transition-all"
                        style={{
                          background:
                            publishKind === 'offering' ? 'var(--accent-soft)' : 'var(--bg-input)',
                          boxShadow:
                            publishKind === 'offering' ? '0 0 0 2px var(--accent)' : 'none',
                        }}
                      >
                        <p
                          className="text-xs font-bold"
                          style={{ color: 'var(--text-accent-em)' }}
                        >
                          Sesión / Taller / Coach
                        </p>
                        <p
                          className="mt-1 font-display text-xl font-bold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Encuentro 1:1 o grupal
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPublishKind('retreat')}
                        className="rounded-3xl p-6 text-left border-0 cursor-pointer transition-all"
                        style={{
                          background:
                            publishKind === 'retreat' ? 'var(--accent-soft)' : 'var(--bg-input)',
                          boxShadow:
                            publishKind === 'retreat' ? '0 0 0 2px var(--accent)' : 'none',
                        }}
                      >
                        <p
                          className="text-xs font-bold"
                          style={{ color: 'var(--text-accent-em)' }}
                        >
                          Retiro abierto
                        </p>
                        <p
                          className="mt-1 font-display text-xl font-bold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Convivencia de varios días
                        </p>
                      </button>
                    </div>

                    {publishKind === 'offering' ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Título de la convocatoria
                            </label>
                            <input
                              type="text"
                              maxLength={120}
                              value={offTitle}
                              onChange={(e) => setOffTitle(e.target.value)}
                              placeholder="Ej. Constelación 1:1 · Familia y vocación"
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Categoría
                            </label>
                            <select
                              value={offCategory}
                              onChange={(e) => setOffCategory(e.target.value as OfferingCategory)}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
                            >
                              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                                <option key={key} value={key}>
                                  {label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Modalidad
                            </label>
                            <select
                              value={offModality}
                              onChange={(e) => setOffModality(e.target.value as OfferingModality)}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
                            >
                              <option value="Online">Online</option>
                              <option value="Presencial">Presencial</option>
                              <option value="Híbrido">Híbrido</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Ciudad
                            </label>
                            <input
                              type="text"
                              maxLength={80}
                              value={offCity}
                              onChange={(e) => setOffCity(e.target.value)}
                              placeholder="Madrid · Online"
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Tema principal
                            </label>
                            <select
                              value={offTopic}
                              onChange={(e) => setOffTopic(e.target.value)}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
                            >
                              {VINCULO_TOPICS.map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Nombre del retiro
                            </label>
                            <input
                              type="text"
                              maxLength={120}
                              value={retTitle}
                              onChange={(e) => setRetTitle(e.target.value)}
                              placeholder="Ej. Retiro de silencio en Gredos"
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Ubicación
                            </label>
                            <input
                              type="text"
                              maxLength={100}
                              value={retLocation}
                              onChange={(e) => setRetLocation(e.target.value)}
                              placeholder="Sierra de Gredos, Ávila"
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Tema principal
                          </label>
                          <select
                            value={retTopic}
                            onChange={(e) => setRetTopic(e.target.value)}
                            style={inputStyle}
                            className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
                          >
                            {VINCULO_TOPICS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Classification Tags Picker (up to 3) */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Etiquetas de clasificación (máximo 3)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {CLASSIFICATION_TAGS.map((tag) => {
                          const active = selectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => {
                                setSelectedTags((prev) => {
                                  if (prev.includes(tag)) {
                                    return prev.filter((t) => t !== tag);
                                  }
                                  if (prev.length >= 3) {
                                    return [...prev.slice(1), tag];
                                  }
                                  return [...prev, tag];
                                });
                              }}
                              className="px-3.5 py-2 rounded-xl text-xs font-semibold border-0 cursor-pointer transition-colors"
                              style={{
                                background: active
                                  ? 'var(--btn-primary-bg)'
                                  : 'var(--bg-input)',
                                color: active
                                  ? 'var(--btn-primary-fg)'
                                  : 'var(--text-body)',
                              }}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={handleNextFromStep1}
                        className="btn-pu btn-pu-primary btn-pu-sm"
                      >
                        <span>Siguiente: Fecha y tarifa</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: SCHEDULE, SPOTS, PRICE & DETAILS */}
                {publishStep === 2 && (
                  <div className="space-y-5">
                    {publishKind === 'offering' ? (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Fecha / horario
                            </label>
                            <input
                              type="text"
                              maxLength={80}
                              value={offSlot}
                              onChange={(e) => setOffSlot(e.target.value)}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Tarifa (€)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={5000}
                              value={offPrice}
                              onChange={(e) => setOffPrice(Number(e.target.value))}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm tabular-nums focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Plazas
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={200}
                              value={offSpots}
                              onChange={(e) => setOffSpots(Number(e.target.value))}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm tabular-nums focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Duración (min)
                            </label>
                            <input
                              type="number"
                              min={20}
                              max={240}
                              value={offDuration}
                              onChange={(e) => setOffDuration(Number(e.target.value))}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm tabular-nums focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Formación declarada
                          </label>
                          <input
                            type="text"
                            maxLength={180}
                            value={offTraining}
                            onChange={(e) => setOffTraining(e.target.value)}
                            placeholder="Ej. 400 h en Constelaciones Sistémicas"
                            style={inputStyle}
                            className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Descripción
                          </label>
                          <textarea
                            rows={3}
                            maxLength={500}
                            value={offDesc}
                            onChange={(e) => setOffDesc(e.target.value)}
                            placeholder="Qué incluye la sesión y cómo se participa."
                            style={inputStyle}
                            className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Fechas
                            </label>
                            <input
                              type="text"
                              maxLength={80}
                              value={retDates}
                              onChange={(e) => setRetDates(e.target.value)}
                              placeholder="16 – 18 de mayo"
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Tarifa (€)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={15000}
                              value={retPrice}
                              onChange={(e) => setRetPrice(Number(e.target.value))}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm tabular-nums focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                              Plazas totales
                            </label>
                            <input
                              type="number"
                              min={2}
                              max={200}
                              value={retSpots}
                              onChange={(e) => setRetSpots(Number(e.target.value))}
                              style={inputStyle}
                              className="w-full rounded-2xl border-0 px-4 py-3 text-sm tabular-nums focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Formación declarada
                          </label>
                          <input
                            type="text"
                            maxLength={180}
                            value={retTraining}
                            onChange={(e) => setRetTraining(e.target.value)}
                            placeholder="Ej. Facilitación grupal y retiros"
                            style={inputStyle}
                            className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Descripción
                          </label>
                          <textarea
                            rows={3}
                            maxLength={500}
                            value={retDesc}
                            onChange={(e) => setRetDesc(e.target.value)}
                            placeholder="Alojamiento, comidas y programa."
                            style={inputStyle}
                            className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                          />
                        </div>
                      </>
                    )}

                    <div className="flex items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setPublishStep(1)}
                        className="btn-pu btn-pu-ghost btn-pu-sm"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Atrás
                      </button>
                      <button
                        type="button"
                        onClick={handleNextFromStep2}
                        className="btn-pu btn-pu-primary btn-pu-sm"
                      >
                        <span>Siguiente: Vista previa</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: LIVE PREVIEW + BUYER ACTIVATION (29 €/MES) + PUBLISH */}
                {publishStep === 3 && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left: Live Marketplace Card Preview */}
                    <div className="lg:col-span-5">
                      <p className="eyebrow mb-3">Así se verá en el Marketplace</p>
                      <article className="vinculo-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
                        <div className="space-y-4">
                          <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-black/25">
                            <img
                              src={previewImage}
                              alt={previewTitle}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="px-2 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className="text-xs font-semibold truncate"
                                style={{ color: 'var(--text-accent-em)' }}
                              >
                                {previewCategory} · {previewLocation}
                              </p>
                              <span
                                className="text-xs tabular-nums shrink-0"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                {previewSpots} pl.
                              </span>
                            </div>
                            <h3
                              className="font-display text-xl font-bold leading-snug line-clamp-2"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {previewTitle}
                            </h3>
                            <p
                              className="text-xs leading-relaxed line-clamp-3"
                              style={{ color: 'var(--text-body)' }}
                            >
                              {previewDesc}
                            </p>
                            {selectedTags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {selectedTags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2.5 py-1 rounded-xl text-[11px] font-semibold"
                                    style={{
                                      background: 'var(--accent-soft)',
                                      color: 'var(--text-accent-em)',
                                    }}
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            <p
                              className="text-xs flex items-center gap-1.5 truncate pt-0.5"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                              <span>{previewSchedule}</span>
                            </p>
                          </div>
                        </div>
                        <div className="px-2 pb-1 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={profile.photoUrl || PROFILE_AVATAR_PRESETS[0].url}
                              alt={profile.displayName}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded-full object-cover shrink-0"
                            />
                            <span className="text-xs font-medium truncate" style={{ color: 'var(--text-body)' }}>
                              {profile.displayName}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-2 shrink-0 tabular-nums">
                            <span className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                              {previewPrice} €
                            </span>
                            <span
                              className="w-9 h-9 rounded-xl flex items-center justify-center"
                              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </span>
                          </span>
                        </div>
                      </article>
                    </div>

                    {/* Right: Activation (if Buyer / inactive) & Final Publish */}
                    <div className="lg:col-span-7 space-y-6">
                      {isSellerActive ? (
                        <div
                          className="rounded-3xl p-7 space-y-5"
                          style={{ background: 'var(--bg-surface-alt)' }}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="eyebrow">Plan Vendedor activo</p>
                              <h3 className="mt-1 font-display text-2xl font-bold">
                                Lista para publicar
                              </h3>
                            </div>
                            <CheckCircle2 className="w-6 h-6" style={{ color: 'var(--success-text)' }} />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setPublishStep(2)}
                              className="btn-pu btn-pu-ghost btn-pu-sm"
                            >
                              <ArrowLeft className="w-4 h-4" />
                              Editar
                            </button>
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => void handlePublishFinal(false)}
                              className="btn-pu btn-pu-primary disabled:opacity-60"
                            >
                              <span>{actionBusy ? 'Publicando...' : 'Publicar en Marketplace'}</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="rounded-3xl p-7 space-y-5"
                          style={{ background: 'var(--bg-surface-alt)' }}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="eyebrow">Paso final · Plan Vendedor</p>
                              <h3 className="mt-1 font-display text-2xl font-bold tabular-nums">
                                Activar 29 €/mes y publicar
                              </h3>
                            </div>
                            <Crown className="w-6 h-6 shrink-0" style={{ color: 'var(--accent)' }} />
                          </div>

                          {defaultCard ? (
                            <div
                              className="rounded-2xl p-5 flex items-center justify-between gap-3"
                              style={{ background: 'var(--bg-surface)' }}
                            >
                              <div className="flex items-center gap-3">
                                <CreditCard className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                                <span className="font-code text-sm font-medium">
                                  {defaultCard.brand} •••• {defaultCard.last4}
                                </span>
                              </div>
                              <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                                Tarjeta lista
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <div>
                                <label
                                  htmlFor="pub-card-num"
                                  className="block text-xs font-medium mb-1"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  Tarjeta para cuota mensual (29 €/mes)
                                </label>
                                <input
                                  id="pub-card-num"
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={22}
                                  value={inlineCardNum}
                                  onChange={(e) => setInlineCardNum(e.target.value)}
                                  placeholder="4242 4242 4242 4242"
                                  style={inputStyle}
                                  className="w-full rounded-2xl border-0 px-4 py-3 text-sm font-code focus:outline-none"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  maxLength={5}
                                  value={inlineCardExp}
                                  onChange={(e) => setInlineCardExp(e.target.value)}
                                  placeholder="08/28"
                                  aria-label="Caducidad"
                                  style={inputStyle}
                                  className="w-full rounded-2xl border-0 px-4 py-3 text-sm font-code focus:outline-none"
                                />
                                <input
                                  type="text"
                                  maxLength={80}
                                  value={inlineCardHolder}
                                  onChange={(e) => setInlineCardHolder(e.target.value)}
                                  placeholder="Titular"
                                  aria-label="Titular"
                                  style={inputStyle}
                                  className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setPublishStep(2)}
                              className="btn-pu btn-pu-ghost btn-pu-sm"
                            >
                              <ArrowLeft className="w-4 h-4" />
                              Atrás
                            </button>

                            <div className="flex flex-wrap items-center gap-2.5">
                              {stripeConfigured && (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => void handlePublishFinal(true)}
                                  className="btn-pu btn-pu-ghost btn-pu-sm disabled:opacity-60"
                                >
                                  Pagar con Stripe
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={actionBusy}
                                onClick={() => void handlePublishFinal(false)}
                                className="btn-pu btn-pu-primary btn-pu-sm disabled:opacity-60"
                              >
                                {actionBusy
                                  ? 'Activando y publicando...'
                                  : 'Activar 29 €/mes y publicar'}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 4: PUBLISHED CONFIRMATION */}
                {publishStep === 4 && (
                  <div className="py-8 text-center max-w-md mx-auto space-y-5">
                    <CheckCircle2
                      className="w-12 h-12 mx-auto"
                      style={{ color: 'var(--success-text)' }}
                    />
                    <div>
                      <p className="eyebrow">Publicada en Marketplace</p>
                      <h2 className="mt-1.5 font-display text-3xl font-bold">
                        {publishedPreviewTitle}
                      </h2>
                      <p
                        className="mt-1 text-sm font-code"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {publishedPreviewPrice} € · Visible para compradores
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('marketplace')}
                        className="btn-pu btn-pu-primary btn-pu-sm"
                      >
                        Ver en Marketplace
                      </button>
                      <button
                        type="button"
                        onClick={() => setPublishStep(1)}
                        className="btn-pu btn-pu-ghost btn-pu-sm"
                      >
                        Publicar otra
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Active Published Items */}
              {(myOfferings.length > 0 || myRetreats.length > 0) && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold">Tus publicaciones</h2>
                  <div className="space-y-4">
                    {myOfferings.map((o) => (
                      <div
                        key={o.id}
                        className="vinculo-card rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <span className="eyebrow">
                            {CATEGORY_LABELS[o.category]} · {o.status}
                          </span>
                          <h3 className="mt-1 font-display text-xl font-bold">{o.title}</h3>
                          <p className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            {o.priceEur} € · {o.nextSlot} · {o.spotsTotal ?? 8} plazas
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void onToggleOfferingStatus(o)}
                            className="btn-pu btn-pu-ghost btn-pu-sm"
                          >
                            {o.status === 'abierta' ? 'Pausar' : 'Reactivar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteOffering(o.id)}
                            aria-label="Eliminar anuncio"
                            className="header-icon-btn"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {myRetreats.map((r) => (
                      <div
                        key={r.id}
                        className="vinculo-card rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <span className="eyebrow">
                            <Mountain className="w-3 h-3 inline mr-1" />
                            Retiro · {r.status}
                          </span>
                          <h3 className="mt-1 font-display text-xl font-bold">{r.title}</h3>
                          <p className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            {r.priceEur} € · {r.dateRange} · {r.spotsBooked}/{r.spotsTotal} plazas
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void onChangeRetreatStatus(
                                r,
                                r.status === 'abierto' ? 'cerrado' : 'abierto'
                              )
                            }
                            className="btn-pu btn-pu-ghost btn-pu-sm"
                          >
                            {r.status === 'abierto' ? 'Cerrar' : 'Reabrir'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteRetreat(r.id)}
                            aria-label="Eliminar retiro"
                            className="header-icon-btn"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: SELLER TICKETS & SALES */}
          {activeTab === 'ventas' && (
            <div className="mt-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="vinculo-panel-surface rounded-3xl p-7">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Ingresos
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">
                    {totalSalesEur} €
                  </p>
                </div>
                <div className="vinculo-panel-surface rounded-3xl p-7">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Entradas vendidas
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">
                    {totalTicketsSold}
                  </p>
                </div>
                <div className="vinculo-panel-surface rounded-3xl p-7">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Publicaciones
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">
                    {myOfferings.length + myRetreats.length}
                  </p>
                </div>
              </div>

              {providerBookings.length === 0 ? (
                <div className="vinculo-panel-surface rounded-3xl p-12 text-center space-y-5">
                  <Sparkles className="w-7 h-7 mx-auto" style={{ color: 'var(--accent)' }} />
                  <p className="font-display text-2xl font-bold">
                    Aún no hay ventas
                  </p>
                  <button
                    type="button"
                    onClick={openPublishFlow}
                    className="btn-pu btn-pu-primary btn-pu-sm"
                  >
                    Publicar evento
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {providerBookings.map((b) => (
                    <div
                      key={b.id}
                      className="vinculo-card rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-code text-xs" style={{ color: 'var(--accent)' }}>
                            {b.ticketCode || 'Entrada'} · {b.clientName}
                          </span>
                          <StatusLabel status={b.status} />
                        </div>
                        <h3 className="font-display text-xl font-bold">{b.targetTitle}</h3>
                        <p className="text-xs tabular-nums" style={{ color: 'var(--text-body)' }}>
                          {b.scheduledFor} · {b.quantity ?? 1} entrada(s) ·{' '}
                          <strong>{b.totalPriceEur ?? 0} €</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {b.status === 'pendiente' && (
                          <button
                            type="button"
                            onClick={() => void onUpdateBookingStatus(b.id, 'confirmada')}
                            className="btn-pu btn-pu-primary btn-pu-sm"
                          >
                            Confirmar
                          </button>
                        )}
                        {b.status !== 'cancelada' && (
                          <button
                            type="button"
                            onClick={() => void onUpdateBookingStatus(b.id, 'cancelada')}
                            className="btn-pu btn-pu-ghost btn-pu-sm"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: ACCOUNT PROFILE */}
          {activeTab === 'perfil' && (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleProfileSubmit}
                className="lg:col-span-7 vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-5"
              >
                <div>
                  <p className="eyebrow">{authEmail}</p>
                  <h2 className="mt-1 title-shadow font-display text-3xl font-bold tracking-tight">
                    Tu ficha
                  </h2>
                </div>

                {/* Photo Selector + Custom URL */}
                <div className="space-y-3 pb-2">
                  <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Foto de perfil
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    {PROFILE_AVATAR_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setProfPhotoUrl(preset.url)}
                        className="w-14 h-14 rounded-2xl overflow-hidden border-0 cursor-pointer transition-all hover:scale-105"
                        style={{
                          boxShadow:
                            profPhotoUrl === preset.url ? '0 0 0 2px var(--accent)' : 'none',
                          opacity: profPhotoUrl === preset.url ? 1 : 0.72,
                        }}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  <input
                    id="prof-photo-url"
                    type="text"
                    maxLength={500}
                    value={profPhotoUrl}
                    onChange={(e) => setProfPhotoUrl(e.target.value)}
                    placeholder="URL de foto (https://...)"
                    aria-label="URL de imagen externa"
                    style={inputStyle}
                    className="w-full rounded-2xl border-0 px-4 py-3 text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prof-name"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Nombre visible
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      required
                      maxLength={80}
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-city"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Ciudad o modalidad
                    </label>
                    <input
                      id="prof-city"
                      type="text"
                      maxLength={80}
                      value={profCity}
                      onChange={(e) => setProfCity(e.target.value)}
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="prof-specialty"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Especialidad
                    </label>
                    <input
                      id="prof-specialty"
                      type="text"
                      maxLength={120}
                      value={profSpecialty}
                      onChange={(e) => setProfSpecialty(e.target.value)}
                      placeholder="Familia de origen, pareja..."
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-years"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Años de práctica
                    </label>
                    <input
                      id="prof-years"
                      type="number"
                      min={0}
                      max={60}
                      value={profYears}
                      onChange={(e) => setProfYears(Number(e.target.value))}
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prof-languages"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Idiomas
                    </label>
                    <input
                      id="prof-languages"
                      type="text"
                      maxLength={120}
                      value={profLanguages}
                      onChange={(e) => setProfLanguages(e.target.value)}
                      placeholder="Español, Catalán"
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-website"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Canal de contacto
                    </label>
                    <input
                      id="prof-website"
                      type="text"
                      maxLength={160}
                      value={profWebsite}
                      onChange={(e) => setProfWebsite(e.target.value)}
                      placeholder="canal.prana.es/tu-nombre"
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prof-training"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Formación declarada
                  </label>
                  <input
                    id="prof-training"
                    type="text"
                    maxLength={200}
                    value={profTraining}
                    onChange={(e) => setProfTraining(e.target.value)}
                    placeholder="420 h en Constelaciones Sistémicas"
                    style={inputStyle}
                    className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                    Modo activo
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['comprador', 'vendedor'] as UserRole[]).map((roleKey) => {
                      const active = profRole === roleKey;
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          onClick={() => setProfRole(roleKey)}
                          className="rounded-2xl border-0 px-5 py-3.5 text-left transition-colors cursor-pointer"
                          style={{
                            background: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                            color: active ? 'var(--text-accent-em)' : 'var(--text-primary)',
                            boxShadow: active ? '0 0 0 1.5px var(--accent)' : 'none',
                          }}
                        >
                          <p className="text-xs font-bold">
                            {ROLE_META[roleKey].shortLabel}
                          </p>
                          <p className="mt-0.5 text-xs opacity-80">{ROLE_META[roleKey].badge}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prof-bio"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Bio
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={3}
                    maxLength={400}
                    value={profBio}
                    onChange={(e) => setProfBio(e.target.value)}
                    style={inputStyle}
                    className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={actionBusy}
                    className="btn-pu btn-pu-primary btn-pu-sm disabled:opacity-60"
                  >
                    {actionBusy ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>
              </form>

              {/* Live Public Card Preview */}
              <aside className="lg:col-span-5 vinculo-panel-surface rounded-3xl p-7 sm:p-8 space-y-5 lg:sticky lg:top-[32px]">
                <p className="eyebrow">Vista previa</p>
                <div className="flex items-center gap-4">
                  <div
                    className="w-20 h-24 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center"
                    style={{ background: 'var(--bg-input)' }}
                  >
                    {profPhotoUrl ? (
                      <img
                        src={profPhotoUrl}
                        alt={profName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-7 h-7" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-bold truncate">
                      {profName || 'Tu nombre'}
                    </p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {profCity || 'Online'} · {profYears || 0} años
                    </p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {profLanguages || 'Español'}
                    </p>
                  </div>
                </div>

                {profSpecialty && (
                  <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {profSpecialty}
                  </p>
                )}

                {profBio && (
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                    {profBio}
                  </p>
                )}

                {profTraining && (
                  <div
                    className="rounded-2xl p-4 flex items-start gap-2.5 text-xs"
                    style={{ background: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                    <span>{profTraining}</span>
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      </main>

      {/* Ticket Pass Detail Modal */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="vinculo-panel-surface max-w-md w-full rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Pase prana</p>
                <h3 className="mt-1 font-code text-xl font-medium tracking-tight">
                  {selectedTicket.ticketCode || 'PRN-ENTRADA'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label="Cerrar pase"
                className="header-icon-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Convocatoria
                </p>
                <p className="mt-0.5 font-display text-xl font-bold">
                  {selectedTicket.targetTitle}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Fecha
                  </p>
                  <p className="mt-0.5 text-xs font-semibold">{selectedTicket.scheduledFor}</p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Asistente
                  </p>
                  <p className="mt-0.5 text-xs font-semibold">{selectedTicket.clientName}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Facilitador
                  </p>
                  <p className="mt-0.5 text-xs">{selectedTicket.providerName}</p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Total
                  </p>
                  <p className="mt-0.5 text-xs font-semibold tabular-nums">
                    {selectedTicket.quantity ?? 1} · {selectedTicket.totalPriceEur ?? 0} €
                  </p>
                </div>
              </div>
              <div
                className="rounded-2xl p-5 flex items-center justify-between gap-3"
                style={{ background: 'var(--bg-surface-alt)' }}
              >
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Estado
                  </p>
                  <p className="mt-0.5 text-xs font-semibold">
                    {selectedTicket.status.toUpperCase()} ·{' '}
                    {selectedTicket.paymentMethodLabel || 'Tarjeta'}
                  </p>
                </div>
                <QrCode className="w-8 h-8 shrink-0" style={{ color: 'var(--accent)' }} />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTicket(null)}
              className="btn-pu btn-pu-primary btn-pu-sm w-full"
            >
              Cerrar pase
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
