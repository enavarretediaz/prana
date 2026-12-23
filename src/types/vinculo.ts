export type ThemeMode = 'dark' | 'light';

export type UserRole = 'comprador' | 'vendedor';
export type LegacyUserRole = UserRole | 'consultante' | 'constelador' | 'organizador';

export type AppScreen =
  | 'landing'
  | 'marketplace'
  | 'event-detail'
  | 'creator-profile'
  | 'auth'
  | 'dashboard';

export type HomeSection = 'marketplace' | 'academias' | 'presenciales' | 'mapa';

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export type DashboardTab =
  | 'marketplace'
  | 'agenda'
  | 'compras'
  | 'tarjetas'
  | 'suscripcion'
  | 'publicaciones'
  | 'ventas'
  | 'perfil';

export type OfferingCategory =
  | 'constelacion-1a1'
  | 'acompanamiento'
  | 'supervision'
  | 'taller-grupal'
  | 'coaching'
  | 'meditacion'
  | 'academia';

export type OfferingModality = 'Online' | 'Presencial' | 'Híbrido';
export type OfferingStatus = 'abierta' | 'pausada';

export type RetreatStatus = 'abierto' | 'completo' | 'cerrado';
export type BookingStatus = 'pendiente' | 'confirmada' | 'cancelada';
export type PaymentStatus = 'pagada' | 'pendiente_pago' | 'reembolsada';
export type ReminderLead = '24h' | '1h' | '15m' | 'sin_recordatorio';

export interface UserProfile {
  uid: string;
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
}

export interface CreatorProfile {
  id: string;
  name: string;
  roleLabel: string;
  city: string;
  modalitySummary: string;
  photoUrl: string;
  specialty: string;
  declaredTraining: string;
  yearsExperience: number;
  languages: string;
  bio: string;
  methodology: string;
  responseTime: string;
  verifiedPlan: boolean;
  websiteOrChannel?: string;
}

export interface EventItineraryStep {
  time: string;
  title: string;
  detail: string;
}

export interface EventFaqItem {
  q: string;
  a: string;
}

export interface PaymentMethod {
  id: string;
  ownerId: string;
  brand: 'Visa' | 'Mastercard' | 'Amex' | 'Tarjeta';
  last4: string;
  expMonth: number;
  expYear: number;
  holderName: string;
  isDefault: boolean;
}

export interface SavedListing {
  listingId: string;
  kind: 'offering' | 'retreat';
  title: string;
  priceEur: number;
}

export interface SellerSubscription {
  userId: string;
  plan: 'vendedor_29';
  priceEur: 29;
  status: 'activa' | 'inactiva' | 'cancelada';
  paymentMethodLabel: string;
  stripeSessionId: string;
  currentPeriodEnd: string;
}

export interface Offering {
  id: string;
  facilitatorId: string;
  facilitatorName: string;
  creatorId?: string;
  creatorAvatar?: string;
  title: string;
  subtitle?: string;
  category: OfferingCategory;
  modality: OfferingModality;
  city: string;
  durationMin: number;
  priceEur: number;
  nextSlot: string;
  scheduleOptions?: string[];
  description: string;
  highlights?: string[];
  itinerary?: EventItineraryStep[];
  included?: string[];
  requirements?: string[];
  cancellationPolicy?: string;
  venueNote?: string;
  faqs?: EventFaqItem[];
  galleryImages?: string[];
  status: OfferingStatus;
  topic?: string;
  tags?: string[];
  coordinates?: GeoCoordinates;
  declaredTraining?: string;
  spotsTotal?: number;
  spotsBooked?: number;
  imageUrl?: string;
  source?: 'firestore' | 'editorial';
}

export interface Retreat {
  id: string;
  organizerId: string;
  organizerName: string;
  creatorId?: string;
  creatorAvatar?: string;
  title: string;
  subtitle?: string;
  location: string;
  dateRange: string;
  scheduleOptions?: string[];
  spotsTotal: number;
  spotsBooked: number;
  priceEur: number;
  description: string;
  highlights?: string[];
  itinerary?: EventItineraryStep[];
  included?: string[];
  requirements?: string[];
  cancellationPolicy?: string;
  venueNote?: string;
  faqs?: EventFaqItem[];
  galleryImages?: string[];
  status: RetreatStatus;
  topic?: string;
  tags?: string[];
  coordinates?: GeoCoordinates;
  declaredTraining?: string;
  imageUrl?: string;
  source?: 'firestore' | 'editorial';
}

export interface Booking {
  id: string;
  kind: 'offering' | 'retreat';
  targetId: string;
  targetTitle: string;
  clientId: string;
  clientName: string;
  providerId: string;
  providerName: string;
  scheduledFor: string;
  intentionNote: string;
  status: BookingStatus;
  quantity?: number;
  unitPriceEur?: number;
  totalPriceEur?: number;
  paymentStatus?: PaymentStatus;
  paymentMethodLabel?: string;
  ticketCode?: string;
  reminderEnabled?: boolean;
  reminderLead?: ReminderLead;
  stripeSessionId?: string;
}

export type BookingTarget =
  | { kind: 'offering'; item: Offering }
  | { kind: 'retreat'; item: Retreat };

export interface MarketplaceFilterState {
  query: string;
  location: string;
  category: string;
  when: string;
  pricePreset: 'todos' | 'hasta-85' | '85-250' | 'mas-250';
  onlySaved: boolean;
}
