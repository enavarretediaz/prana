import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  MARKETPLACE_CATEGORIES,
  VINCULO_IMAGES,
  getCreatorForListing,
  resolveCoordinatesForLocation,
} from '../data/vinculoCatalog';
import { getDefaultListingTags } from './EventListingCard';
import type {
  BookingTarget,
  CreatorProfile,
  GeoCoordinates,
  MarketplaceFilterState,
  Offering,
  Retreat,
} from '../types/vinculo';

interface MarketplaceMapViewProps {
  offerings: Offering[];
  retreats: Retreat[];
  creators: CreatorProfile[];
  filters: MarketplaceFilterState;
  savedIds: Set<string>;
  onChangeFilters: (next: MarketplaceFilterState) => void;
  onOpenListing: (target: BookingTarget) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
  onToggleSave: (target: BookingTarget) => void;
}

interface MapActivityItem {
  id: string;
  kind: 'offering' | 'retreat';
  title: string;
  categoryKey: string;
  categoryLabel: string;
  modality: string;
  locationLabel: string;
  schedule: string;
  priceEur: number;
  spotsLeft: number;
  description: string;
  tags: string[];
  imageUrl: string;
  sellerName: string;
  coords: GeoCoordinates;
  distanceKm: number | null;
  target: BookingTarget;
}

const DEFAULT_SPAIN_CENTER: GeoCoordinates = { lat: 40.35, lng: -3.65 };

function computeHaversineKm(a: GeoCoordinates, b: GeoCoordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(h)));
}

function MapCameraController({
  lat,
  lng,
  zoom,
  seq,
}: {
  lat: number | null;
  lng: number | null;
  zoom: number;
  seq: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || seq === 0 || lat === null || lng === null) return;
    map.panTo({ lat, lng });
    map.setZoom(zoom);
  }, [map, lat, lng, zoom, seq]);

  return null;
}

function EventMapPin({
  item,
  isSelected,
  onSelect,
  onOpenListing,
}: {
  item: MapActivityItem;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onOpenListing: (target: BookingTarget) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={item.coords}
        zIndex={isSelected ? 40 : 10}
        onClick={() => onSelect(item.id)}
        title={`${item.title} · ${item.priceEur} €`}
      >
        <button
          type="button"
          onClick={() => onSelect(item.id)}
          className="px-3 py-1.5 rounded-full text-xs font-bold shadow-xl cursor-pointer border-0 transition-transform duration-150 flex items-center gap-1.5"
          style={{
            background: isSelected ? '#7c3aed' : '#181427',
            color: '#ffffff',
            transform: isSelected ? 'scale(1.12)' : 'scale(1)',
            boxShadow: isSelected
              ? '0 10px 24px rgba(124, 58, 237, 0.55)'
              : '0 6px 18px rgba(0, 0, 0, 0.45)',
          }}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{
              background: isSelected ? '#fde68a' : '#a78bfa',
            }}
          />
          <span className="tabular-nums">{item.priceEur} €</span>
        </button>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={290}
          onCloseClick={() => onSelect('')}
        >
          <div
            style={{
              color: '#14131c',
              fontFamily: 'Lato, system-ui, sans-serif',
              padding: '2px',
            }}
          >
            <div
              style={{
                borderRadius: '12px',
                overflow: 'hidden',
                height: '112px',
                marginBottom: '10px',
                backgroundColor: '#1f1b2e',
              }}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <p
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#6d28d9',
                margin: '0 0 4px 0',
              }}
            >
              {item.categoryLabel} · {item.locationLabel}
              {item.distanceKm !== null ? ` · a ${Math.round(item.distanceKm)} km` : ''}
            </p>

            <h4
              style={{
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
                fontSize: '15px',
                fontWeight: 700,
                lineHeight: 1.25,
                margin: '0 0 6px 0',
                color: '#14131c',
              }}
            >
              {item.title}
            </h4>

            <p
              style={{
                fontSize: '12px',
                lineHeight: 1.45,
                color: '#4b5563',
                margin: '0 0 8px 0',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {item.description}
            </p>

            {item.tags.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px',
                  marginBottom: '10px',
                }}
              >
                {item.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '8px',
                      backgroundColor: '#ede9fe',
                      color: '#5b21b6',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                paddingTop: '4px',
              }}
            >
              <span
                style={{
                  fontFamily: '"Space Grotesk", system-ui, sans-serif',
                  fontSize: '16px',
                  fontWeight: 700,
                  color: '#14131c',
                }}
              >
                {item.priceEur} €
              </span>

              <button
                type="button"
                onClick={() => onOpenListing(item.target)}
                style={{
                  backgroundColor: '#7c3aed',
                  color: '#ffffff',
                  border: 0,
                  borderRadius: '10px',
                  padding: '7px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Abrir evento
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function MarketplaceMapView({
  offerings,
  retreats,
  creators,
  filters,
  savedIds,
  onChangeFilters,
  onOpenListing,
  onOpenCreator,
  onToggleSave,
}: MarketplaceMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const [userCoords, setUserCoords] = useState<GeoCoordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string>('');
  const [sortBy, setSortBy] = useState<'destacados' | 'precio-asc' | 'precio-desc'>(
    'destacados'
  );
  const [modalityFilter, setModalityFilter] = useState<
    'todos' | 'Presencial' | 'Híbrido' | 'Retiro'
  >('todos');
  const [cameraTarget, setCameraTarget] = useState<{
    lat: number | null;
    lng: number | null;
    zoom: number;
    seq: number;
  }>({
    lat: null,
    lng: null,
    zoom: 6,
    seq: 0,
  });

  const panMapTo = useCallback((coords: GeoCoordinates, zoom: number) => {
    setCameraTarget((prev) => ({
      lat: coords.lat,
      lng: coords.lng,
      zoom,
      seq: prev.seq + 1,
    }));
  }, []);

  const allMappedActivities = useMemo<MapActivityItem[]>(() => {
    const offMapped: MapActivityItem[] = [];
    offerings.forEach((o, index) => {
      const coords =
        o.coordinates || resolveCoordinatesForLocation(o.city, o.modality, index);
      if (!coords) return;
      const target: BookingTarget = { kind: 'offering', item: o };
      const total = o.spotsTotal ?? 8;
      const booked = o.spotsBooked ?? 0;
      const mappedCategory =
        o.category === 'acompanamiento' || o.category === 'supervision'
          ? 'coaching'
          : o.category;
      offMapped.push({
        id: o.id,
        kind: 'offering',
        title: o.title,
        categoryKey: mappedCategory,
        categoryLabel: CATEGORY_LABELS[o.category] || 'Sesión',
        modality: o.modality,
        locationLabel: o.city,
        schedule: o.nextSlot,
        priceEur: o.priceEur,
        spotsLeft: Math.max(0, total - booked),
        description: o.description,
        tags: getDefaultListingTags(target),
        imageUrl: o.imageUrl || VINCULO_IMAGES.sessionTable,
        sellerName: o.facilitatorName,
        coords,
        distanceKm: userCoords ? computeHaversineKm(userCoords, coords) : null,
        target,
      });
    });

    const retMapped: MapActivityItem[] = [];
    retreats.forEach((r, index) => {
      const coords =
        r.coordinates || resolveCoordinatesForLocation(r.location, 'Presencial', index + 2);
      if (!coords) return;
      const target: BookingTarget = { kind: 'retreat', item: r };
      retMapped.push({
        id: r.id,
        kind: 'retreat',
        title: r.title,
        categoryKey: 'retiros',
        categoryLabel: 'Retiro presencial',
        modality: 'Retiro',
        locationLabel: r.location,
        schedule: r.dateRange,
        priceEur: r.priceEur,
        spotsLeft: Math.max(0, r.spotsTotal - r.spotsBooked),
        description: r.description,
        tags: getDefaultListingTags(target),
        imageUrl:
          r.imageUrl ||
          (index % 2 === 0
            ? VINCULO_IMAGES.retreatValley
            : VINCULO_IMAGES.forestPavilion),
        sellerName: r.organizerName,
        coords,
        distanceKm: userCoords ? computeHaversineKm(userCoords, coords) : null,
        target,
      });
    });

    const combined = [...offMapped, ...retMapped];
    if (userCoords) {
      combined.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }
    return combined;
  }, [offerings, retreats, userCoords]);

  const filteredActivities = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = allMappedActivities.filter((item) => {
      if (modalityFilter === 'Presencial' && item.modality !== 'Presencial') {
        return false;
      }
      if (modalityFilter === 'Híbrido' && item.modality !== 'Híbrido') {
        return false;
      }
      if (modalityFilter === 'Retiro' && item.kind !== 'retreat') {
        return false;
      }
      if (filters.category !== 'todos' && item.categoryKey !== filters.category) {
        return false;
      }
      if (
        userCoords &&
        maxRadiusKm > 0 &&
        item.distanceKm !== null &&
        item.distanceKm > maxRadiusKm
      ) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.title} ${item.description} ${item.tags.join(' ')} ${item.locationLabel} ${item.sellerName} ${item.categoryLabel}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'precio-asc') {
      return [...list].sort((a, b) => a.priceEur - b.priceEur);
    }
    if (sortBy === 'precio-desc') {
      return [...list].sort((a, b) => b.priceEur - a.priceEur);
    }
    return list;
  }, [
    allMappedActivities,
    filters.query,
    filters.category,
    modalityFilter,
    userCoords,
    maxRadiusKm,
    sortBy,
  ]);

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setGeoStatus('Tu navegador no admite geolocalización directa.');
      return;
    }
    setLocating(true);
    setGeoStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserCoords(nextCoords);
        setLocating(false);
        setGeoStatus('Actividades ordenadas por cercanía a tu ubicación.');
        panMapTo(nextCoords, 10);
      },
      () => {
        setLocating(false);
        setGeoStatus('No pudimos acceder a tu ubicación. Puedes explorar cualquier ciudad en el mapa.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  function handleFocusActivity(item: MapActivityItem) {
    setSelectedId(item.id);
    panMapTo(item.coords, 11);
  }

  const clearAllFilters = () => {
    onChangeFilters({ ...filters, query: '', category: 'todos' });
    setModalityFilter('todos');
    setMaxRadiusKm(0);
  };

  const hasActiveFilters = Boolean(
    filters.query ||
      filters.category !== 'todos' ||
      modalityFilter !== 'todos' ||
      maxRadiusKm > 0
  );

  const inputStyle = {
    background: 'var(--bg-input)',
    color: 'var(--text-primary)',
  };

  return (
    <section
      aria-label="Mapa interactivo de actividades"
      className="w-full flex flex-col lg:flex-row lg:h-[calc(100vh-72px)] lg:min-h-[640px]"
    >
      {/* LEFT FULL-HEIGHT SIDEBAR: Scrollable Event Cards (Top to Bottom) */}
      <aside
        className="w-full lg:w-[440px] xl:w-[500px] shrink-0 flex flex-col h-[520px] lg:h-full backdrop-blur-2xl z-10 order-2 lg:order-1"
        style={{ background: 'var(--bg-header)' }}
      >
        {/* Sidebar Sticky Top Header */}
        <div className="px-5 sm:px-6 pt-5 pb-4 shrink-0 flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Eventos en el mapa</p>
            <h1
              className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {filteredActivities.length}{' '}
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                {filteredActivities.length === 1 ? 'actividad' : 'actividades'}
              </span>
            </h1>
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'destacados' | 'precio-asc' | 'precio-desc')
            }
            aria-label="Ordenar eventos del mapa"
            className="rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none border-0 cursor-pointer"
            style={inputStyle}
          >
            <option value="destacados">
              {userCoords ? 'Más cercanos' : 'Destacados'}
            </option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
          </select>
        </div>

        {/* Full-Height Scrollable Cards Column */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-6 space-y-4">
          {filteredActivities.length === 0 ? (
            <div
              className="rounded-3xl p-8 text-center space-y-3"
              style={{ background: 'var(--bg-surface-alt)' }}
            >
              <p
                className="font-display text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                No hay actividades con estos filtros
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="btn-pu btn-pu-primary btn-pu-sm"
              >
                Mostrar todo en mapa
              </button>
            </div>
          ) : (
            filteredActivities.map((item) => {
              const active = selectedId === item.id;
              const isSaved = savedIds.has(item.id);
              const creator = getCreatorForListing(item.target, creators);
              return (
                <article
                  key={`${item.kind}-${item.id}`}
                  onClick={() => handleFocusActivity(item)}
                  className="vinculo-card rounded-3xl p-4 sm:p-5 cursor-pointer transition-all space-y-3.5 group"
                  style={{
                    background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-24 sm:w-28 aspect-[4/3] rounded-2xl overflow-hidden shrink-0 bg-black/25">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className="text-[11px] font-semibold truncate inline-flex items-center gap-1"
                          style={{ color: 'var(--text-accent-em)' }}
                        >
                          <span>
                            {item.categoryLabel} · {item.locationLabel}
                          </span>
                          {item.distanceKm !== null && (
                            <span className="tabular-nums">
                              · {Math.round(item.distanceKm)} km
                            </span>
                          )}
                        </p>
                        <span
                          className="font-display text-lg font-bold tabular-nums shrink-0"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.priceEur} €
                        </span>
                      </div>

                      <h3
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenListing(item.target);
                        }}
                        className="font-display text-base font-bold leading-snug line-clamp-2 hover:underline underline-offset-4"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.title}
                      </h3>

                      <p
                        className="text-xs leading-relaxed line-clamp-3"
                        style={{ color: 'var(--text-body)' }}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Tags + Meta + Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.tags.slice(0, 3).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onChangeFilters({
                              ...filters,
                              query:
                                filters.query.toLowerCase() === tag.toLowerCase()
                                  ? ''
                                  : tag,
                            });
                          }}
                          className="px-2.5 py-1 rounded-xl text-[11px] font-semibold border-0 cursor-pointer transition-opacity hover:opacity-85"
                          style={{
                            background: 'var(--bg-surface-alt)',
                            color: 'var(--text-accent-em)',
                          }}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(item.target);
                        }}
                        aria-label={isSaved ? 'Quitar de guardados' : 'Guardar'}
                        className="w-8 h-8 rounded-xl flex items-center justify-center border-0 cursor-pointer"
                        style={{
                          background: isSaved
                            ? 'var(--btn-primary-bg)'
                            : 'var(--bg-surface-alt)',
                          color: isSaved ? '#ffffff' : 'var(--text-secondary)',
                        }}
                      >
                        <Bookmark
                          className="w-3.5 h-3.5"
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenListing(item.target);
                        }}
                        className="btn-pu btn-pu-primary btn-pu-sm !py-1.5 !px-3.5 !text-xs"
                      >
                        <span>Ver ficha</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 text-[11px] pt-0.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Calendar className="w-3 h-3 shrink-0" style={{ color: 'var(--accent)' }} />
                      <span className="truncate">{item.schedule}</span>
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCreator(creator);
                      }}
                      className="inline-flex items-center gap-1.5 bg-transparent border-0 p-0 cursor-pointer hover:underline shrink-0"
                      style={{ color: 'var(--text-body)' }}
                    >
                      <img
                        src={creator.photoUrl}
                        alt={item.sellerName}
                        referrerPolicy="no-referrer"
                        className="w-4 h-4 rounded-full object-cover"
                      />
                      <span>{item.sellerName}</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>

      {/* RIGHT PANE: Top Filters Strip + Full-Width/Full-Height Interactive Map */}
      <div className="flex-1 min-w-0 flex flex-col h-[620px] lg:h-full order-1 lg:order-2">
        {/* TOP FILTERS ON THE MAP SIDE */}
        <div
          className="px-4 sm:px-6 py-3.5 shrink-0 backdrop-blur-2xl z-20 space-y-2.5"
          style={{ background: 'var(--bg-header)' }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--accent)' }}
              />
              <input
                type="text"
                value={filters.query}
                onChange={(e) =>
                  onChangeFilters({ ...filters, query: e.target.value })
                }
                placeholder="Buscar ciudad, práctica, facilitador o etiqueta..."
                className="w-full rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none border-0"
                style={inputStyle}
              />
            </div>

            {/* Category Dropdown */}
            <select
              value={filters.category}
              onChange={(e) =>
                onChangeFilters({ ...filters, category: e.target.value })
              }
              aria-label="Filtrar por categoría en el mapa"
              className="rounded-2xl px-4 py-2.5 text-xs font-semibold focus:outline-none border-0 cursor-pointer"
              style={inputStyle}
            >
              {MARKETPLACE_CATEGORIES.filter((c) => c.id !== 'academia').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            {/* Format Dropdown */}
            <select
              value={modalityFilter}
              onChange={(e) =>
                setModalityFilter(
                  e.target.value as 'todos' | 'Presencial' | 'Híbrido' | 'Retiro'
                )
              }
              aria-label="Filtrar por formato en el mapa"
              className="rounded-2xl px-4 py-2.5 text-xs font-semibold focus:outline-none border-0 cursor-pointer"
              style={inputStyle}
            >
              <option value="todos">Todos los formatos</option>
              <option value="Presencial">Presencial</option>
              <option value="Híbrido">Híbrido</option>
              <option value="Retiro">Retiros de varios días</option>
            </select>

            {/* Geolocation CTA */}
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={locating}
              className="btn-pu btn-pu-primary btn-pu-sm"
            >
              <LocateFixed className="w-4 h-4" />
              <span>{locating ? 'Localizando...' : 'Cerca de mí'}</span>
            </button>

            {userCoords && (
              <button
                type="button"
                onClick={() => {
                  setUserCoords(null);
                  setMaxRadiusKm(0);
                  setGeoStatus(null);
                  panMapTo(DEFAULT_SPAIN_CENTER, 6);
                }}
                className="btn-pu btn-pu-ghost btn-pu-sm"
              >
                <X className="w-3.5 h-3.5" />
                <span>Toda España</span>
              </button>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-3 py-2 rounded-2xl text-xs font-semibold border-0 cursor-pointer"
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--text-accent-em)',
                }}
              >
                Limpiar
              </button>
            )}
          </div>

          {/* Quick Category & Distance Pills Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {MARKETPLACE_CATEGORIES.filter((c) => c.id !== 'academia').map((cat) => {
                const active = filters.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      onChangeFilters({ ...filters, category: cat.id })
                    }
                    className="px-3 py-1.5 rounded-xl text-[11px] font-semibold border-0 cursor-pointer transition-colors"
                    style={{
                      background: active ? 'var(--btn-primary-bg)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--btn-primary-fg)' : 'var(--text-secondary)',
                    }}
                  >
                    {cat.shortLabel}
                  </button>
                );
              })}

              {userCoords && (
                <>
                  <span className="mx-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    ·
                  </span>
                  {[
                    { km: 0, label: 'Todas las dist.' },
                    { km: 50, label: '< 50 km' },
                    { km: 150, label: '< 150 km' },
                    { km: 350, label: '< 350 km' },
                  ].map((opt) => {
                    const active = maxRadiusKm === opt.km;
                    return (
                      <button
                        key={opt.km}
                        type="button"
                        onClick={() => setMaxRadiusKm(opt.km)}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-semibold border-0 cursor-pointer transition-colors"
                        style={{
                          background: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                          color: active ? 'var(--text-accent-em)' : 'var(--text-secondary)',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {geoStatus && (
              <span className="text-[11px] font-medium" style={{ color: 'var(--text-accent-em)' }}>
                {geoStatus}
              </span>
            )}
          </div>
        </div>

        {/* FULL-BLEED MAP CANVAS */}
        <div className="relative flex-1 w-full min-h-[400px]">
          {apiKey ? (
            <APIProvider
              apiKey={apiKey}
              libraries={['marker']}
              language="es"
              region="ES"
            >
              <GoogleMap
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                defaultCenter={DEFAULT_SPAIN_CENTER}
                defaultZoom={6}
                gestureHandling="greedy"
                className="w-full h-full"
              >
                <MapCameraController
                  lat={cameraTarget.lat}
                  lng={cameraTarget.lng}
                  zoom={cameraTarget.zoom}
                  seq={cameraTarget.seq}
                />

                {userCoords && (
                  <AdvancedMarker position={userCoords} zIndex={50} title="Tu ubicación">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center shadow-lg"
                      style={{
                        background: '#ffffff',
                      }}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ background: '#7c3aed' }}
                      />
                    </div>
                  </AdvancedMarker>
                )}

                {filteredActivities.map((item) => (
                  <EventMapPin
                    key={item.id}
                    item={item}
                    isSelected={selectedId === item.id}
                    onSelect={setSelectedId}
                    onOpenListing={onOpenListing}
                  />
                ))}
              </GoogleMap>
            </APIProvider>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3 vinculo-panel-surface">
              <MapPin className="w-8 h-8" style={{ color: 'var(--accent)' }} />
              <p
                className="font-display text-lg font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Mapa temporalmente sin clave activa
              </p>
              <p className="text-xs max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                Puedes seguir filtrando todas las ubicaciones y abriendo eventos desde la barra lateral.
              </p>
            </div>
          )}

          {/* Bottom-Left Map Pin Counter Overlay */}
          <div className="pointer-events-none absolute bottom-5 left-5">
            <div
              className="pointer-events-auto rounded-2xl px-4 py-2 text-xs font-semibold backdrop-blur-xl shadow-lg inline-flex items-center gap-2"
              style={{
                background: 'rgba(12, 10, 24, 0.84)',
                color: '#f5f3ff',
              }}
            >
              <Navigation className="w-3.5 h-3.5" style={{ color: '#a78bfa' }} />
              <span>
                {filteredActivities.length}{' '}
                {filteredActivities.length === 1 ? 'pin visible' : 'pines visibles'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
