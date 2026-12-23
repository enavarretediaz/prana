import {
  CATEGORY_LABELS,
  VINCULO_IMAGES,
  resolveCoordinatesForLocation,
} from './vinculoCatalog';
import type { Local, Producto } from '../types/geoMarketplace';
import type { CreatorProfile, GeoCoordinates, Offering, Retreat } from '../types/vinculo';

export const MANUAL_ZONE_PRESETS: {
  label: string;
  ciudad: string;
  coords: GeoCoordinates;
}[] = [
  { label: 'Madrid Centro', ciudad: 'Madrid', coords: { lat: 40.4238, lng: -3.6889 } },
  { label: 'Barcelona Eixample', ciudad: 'Barcelona', coords: { lat: 41.3902, lng: 2.1645 } },
  { label: 'Valencia Ruzafa', ciudad: 'Valencia', coords: { lat: 39.4622, lng: -0.3712 } },
  { label: 'Sevilla Triana', ciudad: 'Sevilla', coords: { lat: 37.3826, lng: -6.0046 } },
  { label: 'Bilbao Centro', ciudad: 'Bilbao', coords: { lat: 43.263, lng: -2.935 } },
  { label: 'Granada Albaicín', ciudad: 'Granada', coords: { lat: 37.1815, lng: -3.5937 } },
  { label: 'Málaga Centro', ciudad: 'Málaga', coords: { lat: 36.7213, lng: -4.4214 } },
];

export const GEO_CATEGORIES: { slug: string; nombre: string }[] = [
  { slug: 'todos', nombre: 'Todas las categorías' },
  { slug: 'constelacion-1a1', nombre: 'Constelaciones 1:1' },
  { slug: 'coaching', nombre: 'Coaches y acompañamiento' },
  { slug: 'academia', nombre: 'Academias online' },
  { slug: 'meditacion', nombre: 'Meditación y silencio' },
  { slug: 'taller-grupal', nombre: 'Talleres grupales' },
  { slug: 'retiros', nombre: 'Retiros locales' },
];

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function calculateDistanceKm(
  a: GeoCoordinates | null,
  b: GeoCoordinates | undefined | null
): number | null {
  if (!a || !b) return null;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function buildLocalesFromCreators(
  creators: CreatorProfile[],
  userCoords: GeoCoordinates | null
): Local[] {
  return creators.map((creator, idx) => {
    const baseCity = creator.city.split('·')[0].trim() || 'Madrid';
    const coords =
      resolveCoordinatesForLocation(baseCity, 'Presencial', idx) ||
      MANUAL_ZONE_PRESETS[idx % MANUAL_ZONE_PRESETS.length].coords;
    const distance = calculateDistanceKm(userCoords, coords);
    return {
      id: creator.id,
      slug: slugifyText(creator.name),
      nombre: creator.name,
      categoriaPrincipal: creator.specialty.split(',')[0].trim() || 'Espacio local',
      descripcion: creator.bio,
      direccion: `${baseCity} · Zona centro y atención presencial`,
      ciudad: baseCity,
      coordenadas: coords,
      radioCoberturaKm: 35,
      distanciaKm: distance,
      abiertoAhora: idx % 4 !== 3,
      horarios: [
        { dias: 'Lunes a Viernes', horario: '09:30 – 20:00' },
        { dias: 'Sábados', horario: '10:00 – 14:30' },
      ],
      imagenPortada:
        idx % 2 === 0 ? VINCULO_IMAGES.sessionTable : VINCULO_IMAGES.forestPavilion,
      avatarUrl: creator.photoUrl,
      valoracion: Number((4.7 + ((idx % 3) * 0.1)).toFixed(1)),
      totalResenas: 18 + idx * 7,
      etiquetas: [
        creator.yearsExperience ? `${creator.yearsExperience} años exp.` : 'Verificado',
        creator.modalitySummary.split('y')[0].trim() || 'Presencial',
      ],
      envioLocal: true,
      recogidaEnLocal: true,
      verificado: creator.verifiedPlan,
      resenas: [
        {
          id: `rev_${creator.id}_1`,
          autor: 'Marina R.',
          puntuacion: 5,
          comentario:
            'Muy buena atención, información clara y cumplimiento puntual del horario.',
          fecha: 'Hace 4 días',
        },
        {
          id: `rev_${creator.id}_2`,
          autor: 'Javier G.',
          puntuacion: 5,
          comentario: 'Experiencia cuidada desde el primer mensaje hasta el cierre.',
          fecha: 'Hace 2 semanas',
        },
      ],
    };
  });
}

export function buildProductosFromCatalog(
  offerings: Offering[],
  retreats: Retreat[],
  locales: Local[],
  userCoords: GeoCoordinates | null
): Producto[] {
  const localById = new Map<string, Local>();
  const localByName = new Map<string, Local>();
  locales.forEach((l) => {
    localById.set(l.id, l);
    localByName.set(l.nombre.toLowerCase(), l);
  });

  const fallbackLocal = locales[0];

  const offProducts: Producto[] = offerings.map((o, idx) => {
    const matchedLocal =
      localById.get(o.creatorId || o.facilitatorId) ||
      localByName.get(o.facilitatorName.toLowerCase()) ||
      fallbackLocal;
    const coords =
      o.coordinates ||
      resolveCoordinatesForLocation(o.city, o.modality, idx) ||
      matchedLocal?.coordenadas;
    const stock = Math.max(0, (o.spotsTotal ?? 8) - (o.spotsBooked ?? 0));
    const cat =
      o.category === 'acompanamiento' || o.category === 'supervision'
        ? 'coaching'
        : o.category;

    return {
      id: o.id,
      slug: `${slugifyText(o.title)}-${o.id}`,
      localId: matchedLocal?.id || o.facilitatorId,
      localSlug: matchedLocal?.slug || slugifyText(o.facilitatorName),
      localNombre: matchedLocal?.nombre || o.facilitatorName,
      titulo: o.title,
      categoria: cat,
      categoriaLabel: CATEGORY_LABELS[o.category] || 'Sesión',
      modalidad: o.modality,
      ciudad: o.city,
      coordenadas: coords,
      distanciaKm: calculateDistanceKm(userCoords, coords),
      descripcion: o.description,
      precioEur: o.priceEur,
      imagenes: o.galleryImages?.length
        ? o.galleryImages
        : [o.imageUrl || VINCULO_IMAGES.sessionTable],
      variantes: [
        {
          id: `${o.id}_std`,
          nombre: o.modality === 'Online' ? 'Acceso estándar online' : 'Plaza estándar',
          precioEur: o.priceEur,
          stock,
        },
        {
          id: `${o.id}_ext`,
          nombre: 'Pase ampliado con seguimiento',
          precioEur: o.priceEur + 25,
          stock: Math.max(0, Math.min(stock, 3)),
        },
      ],
      stock,
      disponibleEnvio: o.modality !== 'Online',
      disponibleRecogida: true,
      etiquetas: o.tags || [CATEGORY_LABELS[o.category] || 'Sesión', o.modality],
      horarioResumen: o.nextSlot,
      estado: stock <= 0 ? 'sin-stock' : o.status === 'pausada' ? 'borrador' : 'activo',
      valoracion: Number((4.8 + ((idx % 2) * 0.1)).toFixed(1)),
      bookingTarget: { kind: 'offering', item: o },
    };
  });

  const retProducts: Producto[] = retreats.map((r, idx) => {
    const matchedLocal =
      localById.get(r.creatorId || r.organizerId) ||
      localByName.get(r.organizerName.toLowerCase()) ||
      fallbackLocal;
    const coords =
      r.coordinates ||
      resolveCoordinatesForLocation(r.location, 'Presencial', idx + 2) ||
      matchedLocal?.coordenadas;
    const stock = Math.max(0, r.spotsTotal - r.spotsBooked);

    return {
      id: r.id,
      slug: `${slugifyText(r.title)}-${r.id}`,
      localId: matchedLocal?.id || r.organizerId,
      localSlug: matchedLocal?.slug || slugifyText(r.organizerName),
      localNombre: matchedLocal?.nombre || r.organizerName,
      titulo: r.title,
      categoria: 'retiros',
      categoriaLabel: 'Retiro presencial',
      modalidad: 'Presencial',
      ciudad: r.location,
      coordenadas: coords,
      distanciaKm: calculateDistanceKm(userCoords, coords),
      descripcion: r.description,
      precioEur: r.priceEur,
      imagenes: r.galleryImages?.length
        ? r.galleryImages
        : [r.imageUrl || VINCULO_IMAGES.retreatValley],
      variantes: [
        {
          id: `${r.id}_comp`,
          nombre: 'Habitación compartida',
          precioEur: r.priceEur,
          stock,
        },
        {
          id: `${r.id}_indiv`,
          nombre: 'Habitación individual',
          precioEur: r.priceEur + 95,
          stock: Math.max(0, Math.min(stock, 2)),
        },
      ],
      stock,
      disponibleEnvio: false,
      disponibleRecogida: true,
      etiquetas: r.tags || ['Retiro presencial', 'Terapia holística'],
      horarioResumen: r.dateRange,
      estado: stock <= 0 ? 'sin-stock' : r.status === 'cerrado' ? 'borrador' : 'activo',
      valoracion: 4.9,
      bookingTarget: { kind: 'retreat', item: r },
    };
  });

  return [...offProducts, ...retProducts];
}
