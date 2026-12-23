import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { BookingModal } from './components/BookingModal';
import { CreatorProfilePage } from './components/CreatorProfilePage';
import { DashboardShell } from './components/DashboardShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EventDetailPage } from './components/EventDetailPage';
import { LandingPage } from './components/LandingPage';
import { PublicMarketplacePage } from './components/PublicMarketplacePage';
import { UniverseCanvas } from './components/UniverseCanvas';
import { WelcomeAuthPage } from './components/WelcomeAuthPage';
import { AppRouteView } from './router/AppRouteView';
import { AppRouterProvider } from './router/AppRouter';
import { MarketplaceStateProvider } from './state/MarketplaceStateContext';
import {
  BASELINE_CREATORS,
  BASELINE_OFFERINGS,
  BASELINE_RETREATS,
  PROFILE_AVATAR_PRESETS,
} from './data/vinculoCatalog';
import { auth, googleProvider } from './lib/firebase';
import {
  fetchPaymentConfig,
  initiateServerCheckout,
  verifyStripeCheckoutSession,
} from './services/paymentService';
import {
  addPaymentMethod,
  createBooking,
  createOffering,
  createRetreat,
  fetchClientBookings,
  fetchFacilitatorOfferings,
  fetchOrganizerRetreats,
  fetchPaymentMethods,
  fetchProviderBookings,
  fetchPublicOfferings,
  fetchPublicRetreats,
  fetchSavedListings,
  fetchSellerSubscription,
  fetchUserProfile,
  removeListingBookmark,
  removeOffering,
  removePaymentMethod,
  removeRetreat,
  saveListingBookmark,
  saveUserProfile,
  setDefaultPaymentMethod,
  updateBookingReminder,
  updateBookingStatus,
  updateOfferingStatus,
  updateRetreatStatus,
  upsertSellerSubscription,
} from './services/vinculoService';
import type {
  AppScreen,
  Booking,
  BookingStatus,
  BookingTarget,
  CreatorProfile,
  DashboardTab,
  HomeSection,
  MarketplaceFilterState,
  Offering,
  OfferingCategory,
  OfferingModality,
  PaymentMethod,
  ReminderLead,
  Retreat,
  SavedListing,
  SellerSubscription,
  ThemeMode,
  UserProfile,
  UserRole,
} from './types/vinculo';

const THEME_STORAGE_KEY = 'vinculo_theme';

const DEFAULT_FILTERS: MarketplaceFilterState = {
  query: '',
  location: '',
  category: 'todos',
  when: 'todos',
  pricePreset: 'todos',
  onlySaved: false,
};

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

function VinculoApp({
  initialScreen = 'marketplace',
  onExitLegacy,
}: {
  initialScreen?: AppScreen;
  onExitLegacy?: () => void;
}) {
  const [screen, setScreen] = useState<AppScreen>(initialScreen);
  const [homeSection, setHomeSection] = useState<HomeSection>('marketplace');
  const [returnScreen, setReturnScreen] = useState<AppScreen>('landing');
  const [creatorReturnScreen, setCreatorReturnScreen] =
    useState<AppScreen>('landing');
  const [dashboardInitialTab, setDashboardInitialTab] =
    useState<DashboardTab>('marketplace');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [mapQuotaExceeded, setMapQuotaExceeded] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('comprador');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Payment config
  const [stripeConfigured, setStripeConfigured] = useState(false);

  // Public catalog & filters
  const [liveOfferings, setLiveOfferings] = useState<Offering[]>([]);
  const [liveRetreats, setLiveRetreats] = useState<Retreat[]>([]);
  const [marketplaceFilters, setMarketplaceFilters] =
    useState<MarketplaceFilterState>(DEFAULT_FILTERS);

  // Private dashboard data
  const [myOfferings, setMyOfferings] = useState<Offering[]>([]);
  const [myRetreats, setMyRetreats] = useState<Retreat[]>([]);
  const [clientBookings, setClientBookings] = useState<Booking[]>([]);
  const [providerBookings, setProviderBookings] = useState<Booking[]>([]);
  const [savedCards, setSavedCards] = useState<PaymentMethod[]>([]);
  const [savedListings, setSavedListings] = useState<SavedListing[]>([]);
  const [subscription, setSubscription] = useState<SellerSubscription | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Active Event Detail & Creator Detail & Checkout Modal
  const [activeListing, setActiveListing] = useState<BookingTarget | null>(null);
  const [activeCreator, setActiveCreator] = useState<CreatorProfile | null>(null);
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);
  const [bookingPrefill, setBookingPrefill] = useState<{
    schedule?: string;
    quantity?: number;
  }>({});
  const [pendingActionAfterAuth, setPendingActionAfterAuth] = useState<
    | { type: 'book'; target: BookingTarget; schedule?: string; quantity?: number }
    | { type: 'save'; target: BookingTarget }
    | { type: 'publish' }
    | null
  >(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const loadPublicCatalog = useCallback(async () => {
    try {
      const [offs, rets, payCfg] = await Promise.all([
        fetchPublicOfferings(),
        fetchPublicRetreats(),
        fetchPaymentConfig(),
      ]);
      setLiveOfferings(offs);
      setLiveRetreats(rets);
      setStripeConfigured(payCfg.stripeConfigured);
    } catch {
      // Fall back gracefully to editorial catalog
    }
  }, []);

  const loadPrivateDashboardData = useCallback(async (uid: string, _role?: UserRole) => {
    setLoadingDashboard(true);
    try {
      const [
        cBookings,
        pBookings,
        myOffs,
        myRets,
        cards,
        saved,
        sub,
      ] = await Promise.all([
        fetchClientBookings(uid),
        fetchProviderBookings(uid),
        fetchFacilitatorOfferings(uid),
        fetchOrganizerRetreats(uid),
        fetchPaymentMethods(uid),
        fetchSavedListings(uid),
        fetchSellerSubscription(uid),
      ]);
      setClientBookings(cBookings);
      setProviderBookings(pBookings);
      setMyOfferings(myOffs);
      setMyRetreats(myRets);
      setSavedCards(cards);
      setSavedListings(saved);
      setSubscription(sub);
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setClientBookings([]);
        setProviderBookings([]);
        setMyOfferings([]);
        setMyRetreats([]);
        setSavedCards([]);
        setSavedListings([]);
        setSubscription(null);
        setAuthReady(true);
        return;
      }

      try {
        const existingProfile = await fetchUserProfile(user.uid);
        setProfile(existingProfile);
        if (existingProfile) {
          setSelectedRole(existingProfile.role);
          await loadPrivateDashboardData(user.uid, existingProfile.role);
        }
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'No pudimos cargar tu perfil.'
        );
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [loadPrivateDashboardData]);

  // Handle Stripe Checkout redirect return
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get('stripe_status');
    const sessionId = params.get('session_id');
    if (!status) return;

    window.history.replaceState({}, '', window.location.pathname);
    if (status === 'cancelled') {
      setToastMessage('Pago cancelado en Stripe.');
      return;
    }
    if (status === 'success' && sessionId) {
      void (async () => {
        const verified = await verifyStripeCheckoutSession(sessionId);
        if (verified.verified && verified.kind === 'seller_subscription') {
          const savedSub = await upsertSellerSubscription(
            firebaseUser.uid,
            {
              status: 'activa',
              paymentMethodLabel: 'Stripe Checkout',
              stripeSessionId: sessionId,
            },
            !subscription
          );
          setSubscription(savedSub);
          setDashboardInitialTab('publicaciones');
          setScreen('dashboard');
          setToastMessage('Suscripción Vendedor (29 €/mes) activada con Stripe.');
        } else if (verified.verified) {
          setToastMessage('Pago verificado en Stripe correctamente.');
          setScreen('dashboard');
        }
      })();
    }
  }, [authReady, firebaseUser, subscription]);

  const combinedOfferings = useMemo(() => {
    const liveIds = new Set(liveOfferings.map((o) => o.id));
    return [...liveOfferings, ...BASELINE_OFFERINGS.filter((o) => !liveIds.has(o.id))];
  }, [liveOfferings]);

  const combinedRetreats = useMemo(() => {
    const liveIds = new Set(liveRetreats.map((r) => r.id));
    return [...liveRetreats, ...BASELINE_RETREATS.filter((r) => !liveIds.has(r.id))];
  }, [liveRetreats]);

  const creatorsDirectory = useMemo<CreatorProfile[]>(() => {
    if (!profile || profile.role !== 'vendedor') {
      return BASELINE_CREATORS;
    }
    const selfCreator: CreatorProfile = {
      id: profile.uid,
      name: profile.displayName,
      roleLabel: 'Creador / Vendedor en prana',
      city: profile.city || 'España · Online',
      modalitySummary: profile.city || 'Online y presencial',
      photoUrl: profile.photoUrl || PROFILE_AVATAR_PRESETS[0].url,
      specialty: profile.specialty || 'Prácticas sistémicas y sesiones 1:1',
      declaredTraining:
        profile.declaredTraining || 'Formación declarada en perfil de prana',
      yearsExperience: profile.yearsExperience ?? 4,
      languages: profile.languages || 'Español',
      bio:
        profile.bio ||
        'Perfil vendedor en prana con convocatorias abiertas en el Marketplace.',
      methodology:
        'Información completa, fechas actualizadas y gestión directa de entradas.',
      responseTime: 'Responde en menos de 24 horas',
      verifiedPlan: subscription?.status === 'activa',
      websiteOrChannel: profile.websiteOrChannel,
    };
    return [selfCreator, ...BASELINE_CREATORS.filter((c) => c.id !== profile.uid)];
  }, [profile, subscription?.status]);

  const savedIds = useMemo(
    () => new Set(savedListings.map((s) => s.listingId)),
    [savedListings]
  );

  const resumePendingAfterAuth = useCallback(
    async (uid: string) => {
      if (!pendingActionAfterAuth) return;
      const action = pendingActionAfterAuth;
      setPendingActionAfterAuth(null);

      if (action.type === 'book') {
        setBookingPrefill({
          schedule: action.schedule,
          quantity: action.quantity,
        });
        setBookingTarget(action.target);
        return;
      }

      if (action.type === 'save') {
        const listingId = action.target.item.id;
        const alreadySaved = savedListings.some((s) => s.listingId === listingId);
        if (!alreadySaved) {
          const item = await saveListingBookmark(uid, {
            listingId,
            kind: action.target.kind,
            title: action.target.item.title,
            priceEur: action.target.item.priceEur,
          });
          setSavedListings((prev) => [item, ...prev]);
          setToastMessage('Anuncio guardado en tu cuenta.');
        }
        return;
      }

      if (action.type === 'publish') {
        setSelectedRole('vendedor');
        setDashboardInitialTab('publicaciones');
        setScreen('dashboard');
      }
    },
    [pendingActionAfterAuth, savedListings]
  );

  async function handleGoogleSignIn() {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const existing = await fetchUserProfile(cred.user.uid);
      if (existing) {
        if (existing.role !== selectedRole) {
          const updated = await saveUserProfile(
            cred.user.uid,
            {
              displayName: existing.displayName,
              role: selectedRole,
              city: existing.city,
              bio: existing.bio,
              photoUrl: existing.photoUrl,
              specialty: existing.specialty,
              declaredTraining: existing.declaredTraining,
              yearsExperience: existing.yearsExperience,
              languages: existing.languages,
              websiteOrChannel: existing.websiteOrChannel,
            },
            false
          );
          setProfile(updated);
          await loadPrivateDashboardData(cred.user.uid, updated.role);
        } else {
          setProfile(existing);
          await loadPrivateDashboardData(cred.user.uid, existing.role);
        }
        setDashboardInitialTab('marketplace');
        setScreen('dashboard');
        await resumePendingAfterAuth(cred.user.uid);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo iniciar sesión.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Cerraste la ventana de Google antes de completar el acceso.');
      } else {
        setAuthError('No fue posible completar el acceso con Google. Inténtalo de nuevo.');
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleCompleteOnboarding(payload: {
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
  }) {
    if (!firebaseUser) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      const isNew = !profile;
      const saved = await saveUserProfile(firebaseUser.uid, payload, isNew);
      setProfile(saved);
      setSelectedRole(saved.role);
      await loadPrivateDashboardData(firebaseUser.uid, saved.role);
      setDashboardInitialTab('marketplace');
      setScreen('dashboard');
      await resumePendingAfterAuth(firebaseUser.uid);
    } catch {
      setAuthError('No se pudo guardar tu cuenta. Verifica tu conexión e inténtalo otra vez.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setScreen('landing');
  }

  function handleSelectSection(section: HomeSection) {
    setHomeSection(section);
    setMarketplaceFilters((prev) => ({
      ...prev,
      category: 'todos',
    }));
    setScreen('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleGoToPublish() {
    if (!firebaseUser || !profile) {
      setSelectedRole('vendedor');
      setPendingActionAfterAuth({ type: 'publish' });
      setScreen('auth');
      return;
    }
    if (profile.role !== 'vendedor') {
      void handleSwitchRole('vendedor');
    }
    setDashboardInitialTab('publicaciones');
    setScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleOpenListing(target: BookingTarget) {
    if (screen !== 'event-detail' && screen !== 'creator-profile') {
      setReturnScreen(screen);
    }
    setActiveListing(target);
    setScreen('event-detail');
  }

  function handleOpenCreator(creator: CreatorProfile) {
    if (screen !== 'creator-profile') {
      setCreatorReturnScreen(screen);
    }
    setActiveCreator(creator);
    setScreen('creator-profile');
  }

  function handleReserveFromDetail(
    target: BookingTarget,
    options?: { schedule?: string; quantity?: number }
  ) {
    if (!firebaseUser || !profile) {
      setPendingActionAfterAuth({
        type: 'book',
        target,
        schedule: options?.schedule,
        quantity: options?.quantity,
      });
      setScreen('auth');
      return;
    }
    setBookingError(null);
    setBookingPrefill({
      schedule: options?.schedule,
      quantity: options?.quantity,
    });
    setBookingTarget(target);
  }

  async function handleToggleSave(target: BookingTarget) {
    if (!firebaseUser || !profile) {
      setPendingActionAfterAuth({ type: 'save', target });
      setScreen('auth');
      return;
    }
    const listingId = target.item.id;
    const isSaved = savedIds.has(listingId);
    if (isSaved) {
      await removeListingBookmark(firebaseUser.uid, listingId);
      setSavedListings((prev) => prev.filter((s) => s.listingId !== listingId));
      setToastMessage('Quitado de tus guardados.');
    } else {
      const created = await saveListingBookmark(firebaseUser.uid, {
        listingId,
        kind: target.kind,
        title: target.item.title,
        priceEur: target.item.priceEur,
      });
      setSavedListings((prev) => [created, ...prev]);
      setToastMessage('Guardado en tu lista de Marketplace.');
    }
  }

  async function handleAddCard(input: {
    brand: PaymentMethod['brand'];
    last4: string;
    expMonth: number;
    expYear: number;
    holderName: string;
    isDefault: boolean;
  }): Promise<PaymentMethod> {
    if (!firebaseUser) {
      throw new Error('Debes iniciar sesión para guardar tarjetas.');
    }
    const created = await addPaymentMethod(firebaseUser.uid, input);
    setSavedCards((prev) => [created, ...prev]);
    return created;
  }

  async function handleSetDefaultCard(cardId: string) {
    if (!firebaseUser) return;
    await setDefaultPaymentMethod(firebaseUser.uid, cardId, savedCards);
    setSavedCards((prev) =>
      prev.map((c) => ({ ...c, isDefault: c.id === cardId }))
    );
  }

  async function handleDeleteCard(cardId: string) {
    if (!firebaseUser) return;
    await removePaymentMethod(firebaseUser.uid, cardId);
    setSavedCards((prev) => prev.filter((c) => c.id !== cardId));
  }

  async function handleConfirmBooking(payload: {
    clientName: string;
    scheduledFor: string;
    intentionNote: string;
    quantity: number;
    paymentMethodLabel: string;
    reminderEnabled: boolean;
    reminderLead: ReminderLead;
    useStripeCheckout: boolean;
  }) {
    if (!firebaseUser || !bookingTarget) return;
    setBookingSubmitting(true);
    setBookingError(null);
    try {
      const isOffering = bookingTarget.kind === 'offering';
      const unitPriceEur = bookingTarget.item.priceEur;
      const checkout = await initiateServerCheckout({
        kind: 'ticket',
        targetId: bookingTarget.item.id,
        title: bookingTarget.item.title,
        unitPriceEur,
        quantity: payload.quantity,
        paymentChannel: payload.useStripeCheckout ? 'stripe' : 'card',
      });

      if (payload.useStripeCheckout && checkout.mode === 'stripe' && checkout.url) {
        window.location.assign(checkout.url);
        return;
      }

      const providerId = isOffering
        ? bookingTarget.item.facilitatorId
        : bookingTarget.item.organizerId;
      const providerName = isOffering
        ? bookingTarget.item.facilitatorName
        : bookingTarget.item.organizerName;

      const created = await createBooking({
        kind: bookingTarget.kind,
        targetId: bookingTarget.item.id,
        targetTitle: bookingTarget.item.title,
        clientId: firebaseUser.uid,
        clientName: payload.clientName,
        providerId,
        providerName,
        scheduledFor: payload.scheduledFor,
        intentionNote: payload.intentionNote,
        quantity: payload.quantity,
        unitPriceEur,
        paymentMethodLabel: payload.paymentMethodLabel,
        reminderEnabled: payload.reminderEnabled,
        reminderLead: payload.reminderLead,
        stripeSessionId: checkout.sessionId,
      });

      setClientBookings((prev) => [created, ...prev]);
      setBookingTarget(null);
      setDashboardInitialTab('compras');
      setScreen('dashboard');
      setToastMessage(
        `Compra confirmada · Entrada ${created.ticketCode} añadida a tu agenda.`
      );
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'No pudimos completar el pago de tu entrada.'
      );
    } finally {
      setBookingSubmitting(false);
    }
  }

  async function handleActivateSellerPlan(
    paymentMethodLabel: string,
    useStripe: boolean
  ) {
    if (!firebaseUser) return;
    const checkout = await initiateServerCheckout({
      kind: 'seller_subscription',
      targetId: 'vendedor_29',
      title: 'Plan Vendedor prana (29 €/mes)',
      unitPriceEur: 29,
      quantity: 1,
      paymentChannel: useStripe ? 'stripe' : 'card',
    });

    if (useStripe && checkout.mode === 'stripe' && checkout.url) {
      window.location.assign(checkout.url);
      return;
    }

    const updated = await upsertSellerSubscription(
      firebaseUser.uid,
      {
        status: 'activa',
        paymentMethodLabel,
        stripeSessionId: checkout.sessionId,
      },
      !subscription
    );
    setSubscription(updated);

    if (profile && profile.role !== 'vendedor') {
      const promoted = await saveUserProfile(
        firebaseUser.uid,
        {
          displayName: profile.displayName,
          role: 'vendedor',
          city: profile.city,
          bio: profile.bio,
          photoUrl: profile.photoUrl,
          specialty: profile.specialty,
          declaredTraining: profile.declaredTraining,
          yearsExperience: profile.yearsExperience,
          languages: profile.languages,
          websiteOrChannel: profile.websiteOrChannel,
        },
        false
      );
      setProfile(promoted);
      setSelectedRole('vendedor');
    }
  }

  async function handleCancelSellerPlan() {
    if (!firebaseUser || !subscription) return;
    const updated = await upsertSellerSubscription(
      firebaseUser.uid,
      {
        status: 'cancelada',
        paymentMethodLabel: subscription.paymentMethodLabel,
        stripeSessionId: subscription.stripeSessionId,
      },
      false
    );
    setSubscription(updated);
  }

  async function handleCreateOffering(input: {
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
  }) {
    if (!firebaseUser || !profile) return;
    const created = await createOffering({
      facilitatorId: firebaseUser.uid,
      facilitatorName: profile.displayName,
      ...input,
    });
    setMyOfferings((prev) => [created, ...prev]);
    setLiveOfferings((prev) => [created, ...prev]);
  }

  async function handleToggleOfferingStatus(offering: Offering) {
    const nextStatus = offering.status === 'abierta' ? 'pausada' : 'abierta';
    await updateOfferingStatus(offering.id, nextStatus);
    setMyOfferings((prev) =>
      prev.map((o) => (o.id === offering.id ? { ...o, status: nextStatus } : o))
    );
    setLiveOfferings((prev) =>
      nextStatus === 'abierta'
        ? [
            { ...offering, status: nextStatus },
            ...prev.filter((o) => o.id !== offering.id),
          ]
        : prev.filter((o) => o.id !== offering.id)
    );
  }

  async function handleDeleteOffering(offeringId: string) {
    await removeOffering(offeringId);
    setMyOfferings((prev) => prev.filter((o) => o.id !== offeringId));
    setLiveOfferings((prev) => prev.filter((o) => o.id !== offeringId));
  }

  async function handleCreateRetreat(input: {
    title: string;
    location: string;
    dateRange: string;
    spotsTotal: number;
    priceEur: number;
    description: string;
    topic: string;
    tags?: string[];
    declaredTraining: string;
  }) {
    if (!firebaseUser || !profile) return;
    const created = await createRetreat({
      organizerId: firebaseUser.uid,
      organizerName: profile.displayName,
      ...input,
    });
    setMyRetreats((prev) => [created, ...prev]);
    setLiveRetreats((prev) => [created, ...prev]);
  }

  async function handleChangeRetreatStatus(
    retreat: Retreat,
    status: Retreat['status']
  ) {
    await updateRetreatStatus(retreat.id, status);
    setMyRetreats((prev) =>
      prev.map((r) => (r.id === retreat.id ? { ...r, status } : r))
    );
    setLiveRetreats((prev) =>
      status === 'abierto'
        ? [
            { ...retreat, status },
            ...prev.filter((r) => r.id !== retreat.id),
          ]
        : prev.filter((r) => r.id !== retreat.id)
    );
  }

  async function handleDeleteRetreat(retreatId: string) {
    await removeRetreat(retreatId);
    setMyRetreats((prev) => prev.filter((r) => r.id !== retreatId));
    setLiveRetreats((prev) => prev.filter((r) => r.id !== retreatId));
  }

  async function handleUpdateBookingStatus(
    bookingId: string,
    status: BookingStatus
  ) {
    const paymentStatus = status === 'cancelada' ? 'reembolsada' : undefined;
    await updateBookingStatus(bookingId, status, paymentStatus);
    setClientBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status, paymentStatus: paymentStatus || b.paymentStatus }
          : b
      )
    );
    setProviderBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status, paymentStatus: paymentStatus || b.paymentStatus }
          : b
      )
    );
  }

  async function handleUpdateBookingReminder(
    bookingId: string,
    reminderEnabled: boolean,
    reminderLead: ReminderLead
  ) {
    await updateBookingReminder(bookingId, reminderEnabled, reminderLead);
    setClientBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, reminderEnabled, reminderLead } : b
      )
    );
    setToastMessage('Recordatorio actualizado en tu agenda.');
  }

  async function handleUpdateProfile(input: {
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
  }) {
    if (!firebaseUser) return;
    const updated = await saveUserProfile(firebaseUser.uid, input, false);
    setProfile(updated);
    setSelectedRole(updated.role);
    await loadPrivateDashboardData(firebaseUser.uid, updated.role);
  }

  async function handleSwitchRole(nextRole: UserRole) {
    if (!firebaseUser || !profile || profile.role === nextRole) return;
    setSelectedRole(nextRole);
    setProfile((prev) => (prev ? { ...prev, role: nextRole } : prev));
    try {
      const saved = await saveUserProfile(
        firebaseUser.uid,
        {
          displayName: profile.displayName,
          role: nextRole,
          city: profile.city,
          bio: profile.bio,
          photoUrl: profile.photoUrl,
          specialty: profile.specialty,
          declaredTraining: profile.declaredTraining,
          yearsExperience: profile.yearsExperience,
          languages: profile.languages,
          websiteOrChannel: profile.websiteOrChannel,
        },
        false
      );
      setProfile(saved);
    } catch {
      // Keep responsive local mode state if network lags
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen relative flex items-center justify-center px-6">
        <UniverseCanvas theme={theme} />
        <p className="relative z-10 eyebrow">Preparando prana...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <UniverseCanvas theme={theme} />

      {mapQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={() => setMapQuotaExceeded(false)}
            className="underline font-semibold text-amber-950 hover:text-amber-800 bg-transparent border-0 cursor-pointer shrink-0"
          >
            Ocultar
          </button>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 vinculo-panel-surface rounded-2xl px-5 py-3.5 text-sm shadow-2xl flex items-center gap-4 max-w-md"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs font-semibold cursor-pointer bg-transparent border-0"
            style={{ color: 'var(--accent)' }}
          >
            Cerrar
          </button>
        </div>
      )}

      {screen === 'landing' && (
        <LandingPage
          activeSection={homeSection}
          onSelectSection={handleSelectSection}
          offerings={combinedOfferings}
          retreats={combinedRetreats}
          creators={creatorsDirectory}
          filters={marketplaceFilters}
          savedIds={savedIds}
          userProfile={profile}
          isAuthenticated={Boolean(firebaseUser && profile)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onChangeFilters={setMarketplaceFilters}
          onGoToAuth={() => setScreen('auth')}
          onGoToDashboard={() => {
            setDashboardInitialTab('marketplace');
            setScreen('dashboard');
          }}
          onGoToPublish={handleGoToPublish}
          onOpenListing={handleOpenListing}
          onOpenCreator={handleOpenCreator}
          onToggleSave={(target) => void handleToggleSave(target)}
        />
      )}

      {screen === 'marketplace' && (
        <PublicMarketplacePage
          offerings={combinedOfferings}
          retreats={combinedRetreats}
          creators={creatorsDirectory}
          filters={marketplaceFilters}
          savedIds={savedIds}
          isAuthenticated={Boolean(firebaseUser && profile)}
          userProfile={profile}
          theme={theme}
          onToggleTheme={toggleTheme}
          onChangeFilters={setMarketplaceFilters}
          onOpenListing={handleOpenListing}
          onOpenCreator={handleOpenCreator}
          onToggleSave={(target) => void handleToggleSave(target)}
          onSelectSection={handleSelectSection}
          onGoToAuth={() => setScreen('auth')}
          onGoToDashboard={() => {
            setDashboardInitialTab('marketplace');
            setScreen('dashboard');
          }}
          onQuickPublish={handleGoToPublish}
        />
      )}

      {screen === 'event-detail' && activeListing && (
        <EventDetailPage
          target={activeListing}
          allOfferings={combinedOfferings}
          allRetreats={combinedRetreats}
          creators={creatorsDirectory}
          isAuthenticated={Boolean(firebaseUser && profile)}
          userProfile={profile}
          isSaved={savedIds.has(activeListing.item.id)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onBack={() => setScreen(returnScreen)}
          onSelectSection={handleSelectSection}
          onOpenListing={handleOpenListing}
          onOpenCreator={handleOpenCreator}
          onToggleSave={(t) => void handleToggleSave(t)}
          onReserve={handleReserveFromDetail}
          onGoToAuth={() => setScreen('auth')}
          onGoToDashboard={() => {
            setDashboardInitialTab('marketplace');
            setScreen('dashboard');
          }}
          onQuickPublish={handleGoToPublish}
        />
      )}

      {screen === 'creator-profile' && activeCreator && (
        <CreatorProfilePage
          creator={activeCreator}
          offerings={combinedOfferings}
          retreats={combinedRetreats}
          isAuthenticated={Boolean(firebaseUser && profile)}
          userProfile={profile}
          theme={theme}
          onToggleTheme={toggleTheme}
          onBack={() => setScreen(creatorReturnScreen)}
          onSelectSection={handleSelectSection}
          onOpenListing={handleOpenListing}
          onGoToAuth={() => setScreen('auth')}
          onGoToDashboard={() => {
            setDashboardInitialTab('marketplace');
            setScreen('dashboard');
          }}
          onQuickPublish={handleGoToPublish}
        />
      )}

      {screen === 'auth' && (
        <WelcomeAuthPage
          isAuthenticated={Boolean(firebaseUser)}
          authEmail={firebaseUser?.email ?? null}
          authDisplayName={firebaseUser?.displayName ?? null}
          existingProfile={profile}
          selectedRole={selectedRole}
          authBusy={authBusy}
          authError={authError}
          hasPendingAction={Boolean(pendingActionAfterAuth)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSelectRole={setSelectedRole}
          onGoogleSignIn={handleGoogleSignIn}
          onCompleteOnboarding={handleCompleteOnboarding}
          onEnterDashboard={() => {
            setDashboardInitialTab('marketplace');
            setScreen('dashboard');
          }}
          onSignOut={handleSignOut}
          onBackToLanding={() => {
            setPendingActionAfterAuth(null);
            setScreen('landing');
          }}
        />
      )}

      {screen === 'dashboard' && firebaseUser && profile && (
        <DashboardShell
          profile={profile}
          authEmail={firebaseUser.email}
          offerings={combinedOfferings}
          myOfferings={myOfferings}
          retreats={combinedRetreats}
          myRetreats={myRetreats}
          creators={creatorsDirectory}
          clientBookings={clientBookings}
          providerBookings={providerBookings}
          savedCards={savedCards}
          savedIds={savedIds}
          subscription={subscription}
          stripeConfigured={stripeConfigured}
          marketplaceFilters={marketplaceFilters}
          initialTab={dashboardInitialTab}
          loadingData={loadingDashboard}
          theme={theme}
          onToggleTheme={toggleTheme}
          onChangeMarketplaceFilters={setMarketplaceFilters}
          onOpenListing={handleOpenListing}
          onOpenCreator={handleOpenCreator}
          onToggleSave={(target) => void handleToggleSave(target)}
          onGoToLanding={() => {
            if (onExitLegacy) {
              onExitLegacy();
            } else {
              setScreen('landing');
            }
          }}
          onSignOut={handleSignOut}
          onAddCard={handleAddCard}
          onSetDefaultCard={handleSetDefaultCard}
          onDeleteCard={handleDeleteCard}
          onActivateSellerPlan={handleActivateSellerPlan}
          onCancelSellerPlan={handleCancelSellerPlan}
          onUpdateBookingReminder={handleUpdateBookingReminder}
          onCreateOffering={handleCreateOffering}
          onToggleOfferingStatus={handleToggleOfferingStatus}
          onDeleteOffering={handleDeleteOffering}
          onCreateRetreat={handleCreateRetreat}
          onChangeRetreatStatus={handleChangeRetreatStatus}
          onDeleteRetreat={handleDeleteRetreat}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onUpdateProfile={handleUpdateProfile}
          onSwitchRole={handleSwitchRole}
        />
      )}

      {screen === 'dashboard' && firebaseUser && !profile && (
        <WelcomeAuthPage
          isAuthenticated
          authEmail={firebaseUser.email}
          authDisplayName={firebaseUser.displayName}
          existingProfile={null}
          selectedRole={selectedRole}
          authBusy={authBusy}
          authError={authError}
          hasPendingAction={Boolean(pendingActionAfterAuth)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSelectRole={setSelectedRole}
          onGoogleSignIn={handleGoogleSignIn}
          onCompleteOnboarding={handleCompleteOnboarding}
          onEnterDashboard={() => setScreen('dashboard')}
          onSignOut={handleSignOut}
          onBackToLanding={() => setScreen('landing')}
        />
      )}

      {bookingTarget && firebaseUser && (
        <BookingModal
          target={bookingTarget}
          defaultName={profile?.displayName || firebaseUser.displayName || ''}
          initialSchedule={bookingPrefill.schedule}
          initialQuantity={bookingPrefill.quantity}
          savedCards={savedCards}
          stripeConfigured={stripeConfigured}
          submitting={bookingSubmitting}
          error={bookingError}
          onClose={() => setBookingTarget(null)}
          onAddCard={handleAddCard}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}

function VinculoWithGeoState() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [liveOfferings, setLiveOfferings] = useState<Offering[]>([]);
  const [liveRetreats, setLiveRetreats] = useState<Retreat[]>([]);
  const [clientBookings, setClientBookings] = useState<Booking[]>([]);
  const [providerBookings, setProviderBookings] = useState<Booking[]>([]);
  const [savedCards, setSavedCards] = useState<PaymentMethod[]>([]);
  const [savedListings, setSavedListings] = useState<SavedListing[]>([]);
  const [subscription, setSubscription] = useState<SellerSubscription | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showLegacyDashboard, setShowLegacyDashboard] = useState(false);
  const [mapQuotaExceeded, setMapQuotaExceeded] = useState(false);
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    void (async () => {
      try {
        const [offs, rets, payCfg] = await Promise.all([
          fetchPublicOfferings(),
          fetchPublicRetreats(),
          fetchPaymentConfig(),
        ]);
        setLiveOfferings(offs);
        setLiveRetreats(rets);
        setStripeConfigured(payCfg.stripeConfigured);
      } catch {
        // Fallback cleanly to baseline catalog
      }
    })();
  }, []);

  const loadPrivate = useCallback(async (uid: string) => {
    const [cBookings, pBookings, cards, saved, sub] = await Promise.all([
      fetchClientBookings(uid),
      fetchProviderBookings(uid),
      fetchPaymentMethods(uid),
      fetchSavedListings(uid),
      fetchSellerSubscription(uid),
    ]);
    setClientBookings(cBookings);
    setProviderBookings(pBookings);
    setSavedCards(cards);
    setSavedListings(saved);
    setSubscription(sub);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setClientBookings([]);
        setProviderBookings([]);
        setSavedCards([]);
        setSavedListings([]);
        setSubscription(null);
        setAuthReady(true);
        return;
      }
      try {
        const existing = await fetchUserProfile(user.uid);
        setProfile(existing);
        if (existing) {
          await loadPrivate(user.uid);
        }
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'No pudimos cargar tu perfil.'
        );
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [loadPrivate]);

  const combinedOfferings = useMemo(() => {
    const liveIds = new Set(liveOfferings.map((o) => o.id));
    return [...liveOfferings, ...BASELINE_OFFERINGS.filter((o) => !liveIds.has(o.id))];
  }, [liveOfferings]);

  const combinedRetreats = useMemo(() => {
    const liveIds = new Set(liveRetreats.map((r) => r.id));
    return [...liveRetreats, ...BASELINE_RETREATS.filter((r) => !liveIds.has(r.id))];
  }, [liveRetreats]);

  const savedIds = useMemo(
    () => new Set(savedListings.map((s) => s.listingId)),
    [savedListings]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      let existing = await fetchUserProfile(cred.user.uid);
      if (!existing) {
        existing = await saveUserProfile(
          cred.user.uid,
          {
            displayName: cred.user.displayName || 'Usuario prana',
            role: 'comprador',
            city: 'Madrid',
            bio: 'Miembro del marketplace prana.',
            photoUrl: PROFILE_AVATAR_PRESETS[0].url,
          },
          true
        );
      }
      setProfile(existing);
      await loadPrivate(cred.user.uid);
    } catch {
      setAuthError('No pudimos iniciar sesión con Google.');
    } finally {
      setAuthBusy(false);
    }
  }, [loadPrivate]);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setShowLegacyDashboard(false);
  }, []);

  const handleToggleSave = useCallback(
    async (target: BookingTarget) => {
      if (!firebaseUser) return;
      const listingId = target.item.id;
      if (savedIds.has(listingId)) {
        await removeListingBookmark(firebaseUser.uid, listingId);
        setSavedListings((prev) => prev.filter((s) => s.listingId !== listingId));
      } else {
        const created = await saveListingBookmark(firebaseUser.uid, {
          listingId,
          kind: target.kind,
          title: target.item.title,
          priceEur: target.item.priceEur,
        });
        setSavedListings((prev) => [created, ...prev]);
      }
    },
    [firebaseUser, savedIds]
  );

  const handleCreateOffering = useCallback(
    async (input: {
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
    }) => {
      if (!firebaseUser || !profile) return;
      const created = await createOffering({
        facilitatorId: firebaseUser.uid,
        facilitatorName: profile.displayName,
        ...input,
      });
      setLiveOfferings((prev) => [created, ...prev]);
    },
    [firebaseUser, profile]
  );

  const handleUpdateProfile = useCallback(
    async (input: {
      displayName: string;
      role: 'comprador' | 'vendedor';
      city: string;
      bio: string;
    }) => {
      if (!firebaseUser) return;
      const updated = await saveUserProfile(firebaseUser.uid, input, false);
      setProfile(updated);
    },
    [firebaseUser]
  );

  const handleActivateSellerPlan = useCallback(
    async (paymentMethodLabel: string, useStripe: boolean) => {
      if (!firebaseUser) return;
      const checkout = await initiateServerCheckout({
        kind: 'seller_subscription',
        targetId: 'vendedor_29',
        title: 'Plan Vendedor prana (29 €/mes)',
        unitPriceEur: 29,
        quantity: 1,
        paymentChannel: useStripe ? 'stripe' : 'card',
      });
      if (useStripe && checkout.mode === 'stripe' && checkout.url) {
        window.location.assign(checkout.url);
        return;
      }
      const updated = await upsertSellerSubscription(
        firebaseUser.uid,
        {
          status: 'activa',
          paymentMethodLabel,
          stripeSessionId: checkout.sessionId,
        },
        !subscription
      );
      setSubscription(updated);
    },
    [firebaseUser, subscription]
  );

  const handleConfirmBooking = async (payload: {
    clientName: string;
    scheduledFor: string;
    intentionNote: string;
    quantity: number;
    paymentMethodLabel: string;
    reminderEnabled: boolean;
    reminderLead: ReminderLead;
    useStripeCheckout: boolean;
  }) => {
    if (!firebaseUser || !bookingTarget) return;
    setBookingSubmitting(true);
    setBookingError(null);
    try {
      const checkout = await initiateServerCheckout({
        kind: 'ticket',
        targetId: bookingTarget.item.id,
        title: bookingTarget.item.title,
        unitPriceEur: bookingTarget.item.priceEur,
        quantity: payload.quantity,
        paymentChannel: payload.useStripeCheckout ? 'stripe' : 'card',
      });
      if (payload.useStripeCheckout && checkout.mode === 'stripe' && checkout.url) {
        window.location.assign(checkout.url);
        return;
      }
      const isOffering = bookingTarget.kind === 'offering';
      const created = await createBooking({
        kind: bookingTarget.kind,
        targetId: bookingTarget.item.id,
        targetTitle: bookingTarget.item.title,
        clientId: firebaseUser.uid,
        clientName: payload.clientName,
        providerId: isOffering
          ? bookingTarget.item.facilitatorId
          : bookingTarget.item.organizerId,
        providerName: isOffering
          ? bookingTarget.item.facilitatorName
          : bookingTarget.item.organizerName,
        scheduledFor: payload.scheduledFor,
        intentionNote: payload.intentionNote,
        quantity: payload.quantity,
        unitPriceEur: bookingTarget.item.priceEur,
        paymentMethodLabel: payload.paymentMethodLabel,
        reminderEnabled: payload.reminderEnabled,
        reminderLead: payload.reminderLead,
        stripeSessionId: checkout.sessionId,
      });
      setClientBookings((prev) => [created, ...prev]);
      setBookingTarget(null);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'No pudimos completar el pago.'
      );
    } finally {
      setBookingSubmitting(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen relative flex items-center justify-center px-6">
        <UniverseCanvas theme={theme} />
        <p className="relative z-10 eyebrow">Preparando prana...</p>
      </div>
    );
  }

  if (showLegacyDashboard) {
    return (
      <VinculoApp
        initialScreen={firebaseUser && profile ? 'dashboard' : 'marketplace'}
        onExitLegacy={() => setShowLegacyDashboard(false)}
      />
    );
  }

  return (
    <div className="min-h-screen relative">
      <UniverseCanvas theme={theme} />

      {mapQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={() => setMapQuotaExceeded(false)}
            className="underline font-semibold text-amber-950 hover:text-amber-800 bg-transparent border-0 cursor-pointer shrink-0"
          >
            Ocultar
          </button>
        </div>
      )}

      <MarketplaceStateProvider
        bridge={{
          theme,
          onToggleTheme: toggleTheme,
          isAuthenticated: Boolean(firebaseUser && profile),
          authEmail: firebaseUser?.email ?? null,
          authBusy,
          authError,
          userProfile: profile,
          offerings: combinedOfferings,
          retreats: combinedRetreats,
          creators: BASELINE_CREATORS,
          clientBookings,
          providerBookings,
          savedCards,
          savedIds,
          subscription,
          stripeConfigured,
          onGoogleSignIn: handleGoogleSignIn,
          onSignOut: handleSignOut,
          onToggleSave: handleToggleSave,
          onReserveBookingTarget: (t) => {
            if (!firebaseUser) {
              void handleGoogleSignIn();
              return;
            }
            setBookingTarget(t);
          },
          onCreateOffering: handleCreateOffering,
          onUpdateProfile: handleUpdateProfile,
          onActivateSellerPlan: handleActivateSellerPlan,
          onOpenLegacyDashboard: () => setShowLegacyDashboard(true),
        }}
      >
        <AppRouteView />
      </MarketplaceStateProvider>

      {bookingTarget && firebaseUser && (
        <BookingModal
          target={bookingTarget}
          defaultName={profile?.displayName || firebaseUser.displayName || ''}
          savedCards={savedCards}
          stripeConfigured={stripeConfigured}
          submitting={bookingSubmitting}
          error={bookingError}
          onClose={() => setBookingTarget(null)}
          onAddCard={async (input) => {
            const created = await addPaymentMethod(firebaseUser.uid, input);
            setSavedCards((prev) => [created, ...prev]);
            return created;
          }}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AppRouterProvider>
        <VinculoWithGeoState />
      </AppRouterProvider>
    </ErrorBoundary>
  );
}

export default App;
