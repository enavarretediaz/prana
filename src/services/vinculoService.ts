import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { resolveCoordinatesForLocation, VINCULO_IMAGES } from '../data/vinculoCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Booking,
  BookingStatus,
  LegacyUserRole,
  Offering,
  OfferingCategory,
  OfferingModality,
  OfferingStatus,
  PaymentMethod,
  PaymentStatus,
  ReminderLead,
  Retreat,
  RetreatStatus,
  SavedListing,
  SellerSubscription,
  UserProfile,
  UserRole,
} from '../types/vinculo';

const clampText = (value: string, max: number): string => value.trim().slice(0, max);

export function normalizeUserRole(rawRole: unknown): UserRole {
  if (rawRole === 'vendedor' || rawRole === 'constelador' || rawRole === 'organizador') {
    return 'vendedor';
  }
  return 'comprador';
}

export function generateTicketCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `PRN-${num}`;
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid ?? uid),
      displayName: String(data.displayName ?? 'Persona en prana'),
      role: normalizeUserRole(data.role as LegacyUserRole),
      city: String(data.city ?? ''),
      bio: String(data.bio ?? ''),
      photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : '',
      specialty: typeof data.specialty === 'string' ? data.specialty : '',
      declaredTraining:
        typeof data.declaredTraining === 'string' ? data.declaredTraining : '',
      yearsExperience:
        typeof data.yearsExperience === 'number' ? data.yearsExperience : 0,
      languages: typeof data.languages === 'string' ? data.languages : 'Español',
      websiteOrChannel:
        typeof data.websiteOrChannel === 'string' ? data.websiteOrChannel : '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  uid: string,
  input: {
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
  },
  isNew: boolean
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const cleanName = clampText(input.displayName, 80) || 'Persona en prana';
  const cleanCity = clampText(input.city, 80);
  const cleanBio = clampText(input.bio, 400);
  const cleanPhotoUrl = clampText(input.photoUrl ?? '', 500);
  const cleanSpecialty = clampText(input.specialty ?? '', 120);
  const cleanTraining = clampText(input.declaredTraining ?? '', 200);
  const cleanYears = Math.min(
    60,
    Math.max(0, Math.round(Number(input.yearsExperience ?? 0) || 0))
  );
  const cleanLanguages = clampText(input.languages ?? 'Español', 120);
  const cleanWebsite = clampText(input.websiteOrChannel ?? '', 160);

  const profileFields = {
    displayName: cleanName,
    role: input.role,
    city: cleanCity,
    bio: cleanBio,
    photoUrl: cleanPhotoUrl,
    specialty: cleanSpecialty,
    declaredTraining: cleanTraining,
    yearsExperience: cleanYears,
    languages: cleanLanguages,
    websiteOrChannel: cleanWebsite,
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        uid,
        ...profileFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        ...profileFields,
        updatedAt: serverTimestamp(),
      });
    }
    return {
      uid,
      ...profileFields,
    };
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

/* ==================== PAYMENT METHODS (MASKED) ==================== */

export async function fetchPaymentMethods(uid: string): Promise<PaymentMethod[]> {
  const path = `users/${uid}/paymentMethods`;
  try {
    const q = query(collection(db, 'users', uid, 'paymentMethods'), limit(12));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        brand: (data.brand as PaymentMethod['brand']) ?? 'Tarjeta',
        last4: String(data.last4 ?? '0000'),
        expMonth: Number(data.expMonth ?? 12),
        expYear: Number(data.expYear ?? 2028),
        holderName: String(data.holderName ?? ''),
        isDefault: Boolean(data.isDefault),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addPaymentMethod(
  uid: string,
  input: {
    brand: PaymentMethod['brand'];
    last4: string;
    expMonth: number;
    expYear: number;
    holderName: string;
    isDefault: boolean;
  }
): Promise<PaymentMethod> {
  const ref = doc(collection(db, 'users', uid, 'paymentMethods'));
  const path = `users/${uid}/paymentMethods/${ref.id}`;
  const cleanLast4 = input.last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  const payload = {
    ownerId: uid,
    brand: input.brand,
    last4: cleanLast4,
    expMonth: Math.min(12, Math.max(1, Math.round(input.expMonth))),
    expYear: Math.min(2045, Math.max(2025, Math.round(input.expYear))),
    holderName: clampText(input.holderName, 80) || 'Titular',
    isDefault: Boolean(input.isDefault),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return {
      id: ref.id,
      ownerId: payload.ownerId,
      brand: payload.brand,
      last4: payload.last4,
      expMonth: payload.expMonth,
      expYear: payload.expYear,
      holderName: payload.holderName,
      isDefault: payload.isDefault,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function setDefaultPaymentMethod(
  uid: string,
  cardId: string,
  allCards: PaymentMethod[]
): Promise<void> {
  try {
    await Promise.all(
      allCards.map((card) =>
        updateDoc(doc(db, 'users', uid, 'paymentMethods', card.id), {
          isDefault: card.id === cardId,
          updatedAt: serverTimestamp(),
        })
      )
    );
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `users/${uid}/paymentMethods/${cardId}`
    );
  }
}

export async function removePaymentMethod(uid: string, cardId: string): Promise<void> {
  const path = `users/${uid}/paymentMethods/${cardId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'paymentMethods', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ==================== SAVED LISTINGS ==================== */

export async function fetchSavedListings(uid: string): Promise<SavedListing[]> {
  const path = `users/${uid}/savedListings`;
  try {
    const q = query(collection(db, 'users', uid, 'savedListings'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        listingId: String(data.listingId ?? d.id),
        kind: (data.kind as 'offering' | 'retreat') ?? 'offering',
        title: String(data.title ?? ''),
        priceEur: Number(data.priceEur ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveListingBookmark(
  uid: string,
  item: SavedListing
): Promise<SavedListing> {
  const path = `users/${uid}/savedListings/${item.listingId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedListings', item.listingId), {
      ownerId: uid,
      listingId: item.listingId,
      kind: item.kind,
      title: clampText(item.title, 140),
      priceEur: Math.min(15000, Math.max(0, Math.round(item.priceEur))),
      createdAt: serverTimestamp(),
    });
    return item;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeListingBookmark(uid: string, listingId: string): Promise<void> {
  const path = `users/${uid}/savedListings/${listingId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedListings', listingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ==================== SELLER SUBSCRIPTION (29 EUR / MONTH) ==================== */

export async function fetchSellerSubscription(
  uid: string
): Promise<SellerSubscription | null> {
  const path = `subscriptions/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'subscriptions', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      userId: String(data.userId ?? uid),
      plan: 'vendedor_29',
      priceEur: 29,
      status: (data.status as SellerSubscription['status']) ?? 'inactiva',
      paymentMethodLabel: String(data.paymentMethodLabel ?? 'Tarjeta'),
      stripeSessionId: String(data.stripeSessionId ?? ''),
      currentPeriodEnd: String(data.currentPeriodEnd ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertSellerSubscription(
  uid: string,
  input: {
    status: 'activa' | 'inactiva' | 'cancelada';
    paymentMethodLabel: string;
    stripeSessionId: string;
  },
  isNew: boolean
): Promise<SellerSubscription> {
  const path = `subscriptions/${uid}`;
  const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const formattedEnd = nextMonth.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const label = clampText(input.paymentMethodLabel, 80) || 'Tarjeta';
  const sessionId = clampText(input.stripeSessionId, 160);

  try {
    if (isNew) {
      await setDoc(doc(db, 'subscriptions', uid), {
        userId: uid,
        plan: 'vendedor_29',
        priceEur: 29,
        status: input.status,
        paymentMethodLabel: label,
        stripeSessionId: sessionId,
        currentPeriodEnd: formattedEnd,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'subscriptions', uid), {
        status: input.status,
        paymentMethodLabel: label,
        stripeSessionId: sessionId,
        currentPeriodEnd: formattedEnd,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      userId: uid,
      plan: 'vendedor_29',
      priceEur: 29,
      status: input.status,
      paymentMethodLabel: label,
      stripeSessionId: sessionId,
      currentPeriodEnd: formattedEnd,
    };
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

/* ==================== OFFERINGS & RETREATS ==================== */

function mapOfferingDoc(id: string, data: Record<string, unknown>): Offering {
  const category = (data.category as OfferingCategory) ?? 'constelacion-1a1';
  const modality = (data.modality as OfferingModality) ?? 'Online';
  const city = String(data.city ?? '');
  const rawTags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t)).filter(Boolean)
    : [];
  const rawCoords =
    data.coordinates &&
    typeof data.coordinates === 'object' &&
    typeof (data.coordinates as { lat?: unknown }).lat === 'number' &&
    typeof (data.coordinates as { lng?: unknown }).lng === 'number'
      ? {
          lat: Number((data.coordinates as { lat: number }).lat),
          lng: Number((data.coordinates as { lng: number }).lng),
        }
      : resolveCoordinatesForLocation(city, modality);

  return {
    id,
    facilitatorId: String(data.facilitatorId ?? ''),
    facilitatorName: String(data.facilitatorName ?? ''),
    title: String(data.title ?? ''),
    category,
    modality,
    city,
    durationMin: Number(data.durationMin ?? 60),
    priceEur: Number(data.priceEur ?? 60),
    nextSlot: String(data.nextSlot ?? ''),
    description: String(data.description ?? ''),
    topic: data.topic ? String(data.topic) : undefined,
    tags: rawTags.length > 0 ? rawTags : undefined,
    coordinates: rawCoords,
    declaredTraining: data.declaredTraining ? String(data.declaredTraining) : undefined,
    spotsTotal: typeof data.spotsTotal === 'number' ? data.spotsTotal : 8,
    spotsBooked: typeof data.spotsBooked === 'number' ? data.spotsBooked : 0,
    imageUrl: VINCULO_IMAGES.sessionTable,
    status: (data.status as OfferingStatus) ?? 'abierta',
    source: 'firestore',
  };
}

export async function fetchPublicOfferings(): Promise<Offering[]> {
  const path = 'offerings';
  try {
    const q = query(collection(db, path), where('status', '==', 'abierta'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapOfferingDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchFacilitatorOfferings(uid: string): Promise<Offering[]> {
  const path = 'offerings';
  try {
    const q = query(collection(db, path), where('facilitatorId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapOfferingDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createOffering(input: {
  facilitatorId: string;
  facilitatorName: string;
  title: string;
  category: OfferingCategory;
  modality: OfferingModality;
  city: string;
  durationMin: number;
  priceEur: number;
  nextSlot: string;
  description: string;
  topic?: string;
  tags?: string[];
  declaredTraining?: string;
  spotsTotal?: number;
}): Promise<Offering> {
  const ref = doc(collection(db, 'offerings'));
  const path = `offerings/${ref.id}`;
  const spotsTotal = Math.min(200, Math.max(1, Math.round(input.spotsTotal ?? 6)));
  const cleanCity = clampText(input.city, 80);
  const cleanTags = (input.tags ?? [])
    .map((t) => clampText(t, 40))
    .filter(Boolean)
    .slice(0, 4);
  const coordinates = resolveCoordinatesForLocation(cleanCity, input.modality);
  const payload = {
    facilitatorId: input.facilitatorId,
    facilitatorName: clampText(input.facilitatorName, 80) || 'Creador en prana',
    title: clampText(input.title, 120),
    category: input.category,
    modality: input.modality,
    city: cleanCity,
    durationMin: Math.min(240, Math.max(20, Math.round(input.durationMin))),
    priceEur: Math.min(5000, Math.max(0, Math.round(input.priceEur))),
    nextSlot: clampText(input.nextSlot, 80),
    description: clampText(input.description, 500),
    topic: clampText(input.topic || 'Familia de origen', 80),
    tags: cleanTags,
    ...(coordinates ? { coordinates } : {}),
    declaredTraining: clampText(
      input.declaredTraining || 'Formación declarada en perfil prana',
      180
    ),
    spotsTotal,
    spotsBooked: 0,
    status: 'abierta' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return {
      id: ref.id,
      ...payload,
      imageUrl: VINCULO_IMAGES.sessionTable,
      source: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOfferingStatus(
  offeringId: string,
  status: OfferingStatus
): Promise<void> {
  const path = `offerings/${offeringId}`;
  try {
    await updateDoc(doc(db, 'offerings', offeringId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeOffering(offeringId: string): Promise<void> {
  const path = `offerings/${offeringId}`;
  try {
    await deleteDoc(doc(db, 'offerings', offeringId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function mapRetreatDoc(id: string, data: Record<string, unknown>): Retreat {
  const location = String(data.location ?? '');
  const rawTags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t)).filter(Boolean)
    : ['Retiro presencial', 'Terapia holística'];
  const rawCoords =
    data.coordinates &&
    typeof data.coordinates === 'object' &&
    typeof (data.coordinates as { lat?: unknown }).lat === 'number' &&
    typeof (data.coordinates as { lng?: unknown }).lng === 'number'
      ? {
          lat: Number((data.coordinates as { lat: number }).lat),
          lng: Number((data.coordinates as { lng: number }).lng),
        }
      : resolveCoordinatesForLocation(location, 'Presencial');

  return {
    id,
    organizerId: String(data.organizerId ?? ''),
    organizerName: String(data.organizerName ?? ''),
    title: String(data.title ?? ''),
    location,
    dateRange: String(data.dateRange ?? ''),
    spotsTotal: Number(data.spotsTotal ?? 12),
    spotsBooked: Number(data.spotsBooked ?? 0),
    priceEur: Number(data.priceEur ?? 300),
    description: String(data.description ?? ''),
    topic: data.topic ? String(data.topic) : undefined,
    tags: rawTags,
    coordinates: rawCoords,
    declaredTraining: data.declaredTraining ? String(data.declaredTraining) : undefined,
    imageUrl: VINCULO_IMAGES.retreatValley,
    status: (data.status as RetreatStatus) ?? 'abierto',
    source: 'firestore',
  };
}

export async function fetchPublicRetreats(): Promise<Retreat[]> {
  const path = 'retreats';
  try {
    const q = query(collection(db, path), where('status', '==', 'abierto'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapRetreatDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOrganizerRetreats(uid: string): Promise<Retreat[]> {
  const path = 'retreats';
  try {
    const q = query(collection(db, path), where('organizerId', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapRetreatDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createRetreat(input: {
  organizerId: string;
  organizerName: string;
  title: string;
  location: string;
  dateRange: string;
  spotsTotal: number;
  priceEur: number;
  description: string;
  topic?: string;
  tags?: string[];
  declaredTraining?: string;
}): Promise<Retreat> {
  const ref = doc(collection(db, 'retreats'));
  const path = `retreats/${ref.id}`;
  const spotsTotal = Math.min(200, Math.max(2, Math.round(input.spotsTotal)));
  const cleanLocation = clampText(input.location, 100);
  const cleanTags = (input.tags ?? ['Retiro presencial', 'Terapia holística'])
    .map((t) => clampText(t, 40))
    .filter(Boolean)
    .slice(0, 4);
  const coordinates = resolveCoordinatesForLocation(cleanLocation, 'Presencial');
  const payload = {
    organizerId: input.organizerId,
    organizerName: clampText(input.organizerName, 80) || 'Creador en prana',
    title: clampText(input.title, 120),
    location: cleanLocation,
    dateRange: clampText(input.dateRange, 80),
    spotsTotal,
    spotsBooked: 0,
    priceEur: Math.min(15000, Math.max(0, Math.round(input.priceEur))),
    description: clampText(input.description, 500),
    topic: clampText(input.topic || 'Silencio y meditación', 80),
    tags: cleanTags,
    ...(coordinates ? { coordinates } : {}),
    declaredTraining: clampText(
      input.declaredTraining || 'Formación declarada en perfil prana',
      180
    ),
    status: 'abierto' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return {
      id: ref.id,
      ...payload,
      imageUrl: VINCULO_IMAGES.retreatValley,
      source: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRetreatStatus(
  retreatId: string,
  status: RetreatStatus
): Promise<void> {
  const path = `retreats/${retreatId}`;
  try {
    await updateDoc(doc(db, 'retreats', retreatId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeRetreat(retreatId: string): Promise<void> {
  const path = `retreats/${retreatId}`;
  try {
    await deleteDoc(doc(db, 'retreats', retreatId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ==================== TICKET BOOKINGS & REMINDERS ==================== */

function mapBookingDoc(id: string, data: Record<string, unknown>): Booking {
  return {
    id,
    kind: (data.kind as 'offering' | 'retreat') ?? 'offering',
    targetId: String(data.targetId ?? ''),
    targetTitle: String(data.targetTitle ?? ''),
    clientId: String(data.clientId ?? ''),
    clientName: String(data.clientName ?? ''),
    providerId: String(data.providerId ?? ''),
    providerName: String(data.providerName ?? ''),
    scheduledFor: String(data.scheduledFor ?? ''),
    intentionNote: String(data.intentionNote ?? ''),
    status: (data.status as BookingStatus) ?? 'pendiente',
    quantity: typeof data.quantity === 'number' ? data.quantity : 1,
    unitPriceEur: typeof data.unitPriceEur === 'number' ? data.unitPriceEur : undefined,
    totalPriceEur: typeof data.totalPriceEur === 'number' ? data.totalPriceEur : undefined,
    paymentStatus: (data.paymentStatus as PaymentStatus) ?? 'pagada',
    paymentMethodLabel: data.paymentMethodLabel
      ? String(data.paymentMethodLabel)
      : undefined,
    ticketCode: data.ticketCode ? String(data.ticketCode) : undefined,
    reminderEnabled:
      typeof data.reminderEnabled === 'boolean' ? data.reminderEnabled : true,
    reminderLead: (data.reminderLead as ReminderLead) ?? '24h',
    stripeSessionId: data.stripeSessionId ? String(data.stripeSessionId) : undefined,
  };
}

export async function fetchClientBookings(uid: string): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('clientId', '==', uid), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapBookingDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchProviderBookings(uid: string): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('providerId', '==', uid), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapBookingDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBooking(input: {
  kind: 'offering' | 'retreat';
  targetId: string;
  targetTitle: string;
  clientId: string;
  clientName: string;
  providerId: string;
  providerName: string;
  scheduledFor: string;
  intentionNote: string;
  quantity: number;
  unitPriceEur: number;
  paymentMethodLabel: string;
  reminderEnabled: boolean;
  reminderLead: ReminderLead;
  stripeSessionId?: string;
}): Promise<Booking> {
  const ref = doc(collection(db, 'bookings'));
  const path = `bookings/${ref.id}`;
  const quantity = Math.min(20, Math.max(1, Math.round(input.quantity)));
  const unitPriceEur = Math.min(15000, Math.max(0, Math.round(input.unitPriceEur)));
  const totalPriceEur = quantity * unitPriceEur;
  const ticketCode = generateTicketCode();
  const payload = {
    kind: input.kind,
    targetId: input.targetId,
    targetTitle: clampText(input.targetTitle, 140),
    clientId: input.clientId,
    clientName: clampText(input.clientName, 80) || 'Participante',
    providerId: input.providerId,
    providerName: clampText(input.providerName, 80) || 'Creador',
    scheduledFor: clampText(input.scheduledFor, 100),
    intentionNote: clampText(input.intentionNote, 320),
    status: 'confirmada' as const,
    quantity,
    unitPriceEur,
    totalPriceEur,
    paymentStatus: 'pagada' as const,
    paymentMethodLabel: clampText(input.paymentMethodLabel, 80) || 'Tarjeta',
    ticketCode,
    reminderEnabled: Boolean(input.reminderEnabled),
    reminderLead: input.reminderLead,
    stripeSessionId: clampText(input.stripeSessionId || '', 160),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return {
      id: ref.id,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    const updateData: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
    }
    await updateDoc(doc(db, 'bookings', bookingId), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBookingReminder(
  bookingId: string,
  reminderEnabled: boolean,
  reminderLead: ReminderLead
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      reminderEnabled,
      reminderLead,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
