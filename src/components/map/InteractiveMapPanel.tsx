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
  LocateFixed,
  MapPin,
  RefreshCw,
  Star,
} from 'lucide-react';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';
import type { Local, MapBounds } from '../../types/geoMarketplace';
import type { GeoCoordinates } from '../../types/vinculo';
import {
  StatePermisoMapaDenegado,
  StateSinCobertura,
} from '../states/ScreenStates';

interface ClusterNode {
  id: string;
  coords: GeoCoordinates;
  locales: Local[];
}

function MapCameraSync({
  lat,
  lng,
  zoom,
  seq,
  onCameraIdle,
}: {
  lat: number | null;
  lng: number | null;
  zoom: number;
  seq: number;
  onCameraIdle: (zoomLevel: number, bounds: MapBounds | null) => void;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || seq === 0 || lat === null || lng === null) return;
    map.panTo({ lat, lng });
    map.setZoom(zoom);
  }, [map, lat, lng, zoom, seq]);

  useEffect(() => {
    if (!map) return;
    const listener = map.addListener('idle', () => {
      const z = map.getZoom() ?? 6;
      const b = map.getBounds();
      if (!b) {
        onCameraIdle(z, null);
        return;
      }
      const ne = b.getNorthEast();
      const sw = b.getSouthWest();
      onCameraIdle(z, {
        north: ne.lat(),
        south: sw.lat(),
        east: ne.lng(),
        west: sw.lng(),
      });
    });
    return () => listener.remove();
  }, [map, onCameraIdle]);

  return null;
}

function LocalPin({
  local,
  selected,
  onSelect,
  onOpenLocal,
}: {
  local: Local;
  selected: boolean;
  onSelect: (id: string) => void;
  onOpenLocal: (slug: string) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={local.coordenadas}
        zIndex={selected ? 40 : 12}
        onClick={() => onSelect(local.id)}
        title={local.nombre}
      >
        <button
          type="button"
          onClick={() => onSelect(local.id)}
          className="px-3 py-1.5 rounded-full text-xs font-bold shadow-xl border-0 cursor-pointer flex items-center gap-1.5"
          style={{
            background: selected ? '#7c3aed' : '#181427',
            color: '#ffffff',
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: local.abiertoAhora ? '#86efac' : '#a78bfa' }}
          />
          <span className="max-w-[110px] truncate">{local.nombre.split(' ')[0]}</span>
        </button>
      </AdvancedMarker>

      {selected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => onSelect('')}
        >
          <div style={{ color: '#14131c', fontFamily: 'Lato, system-ui, sans-serif' }}>
            <p
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#6d28d9',
                margin: '0 0 4px 0',
              }}
            >
              {local.ciudad}
              {local.distanciaKm !== null ? ` · a ${Math.round(local.distanciaKm)} km` : ''}
            </p>
            <h4
              style={{
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
                fontSize: '14px',
                fontWeight: 700,
                margin: '0 0 4px 0',
              }}
            >
              {local.nombre}
            </h4>
            <p style={{ fontSize: '12px', color: '#4b5563', margin: '0 0 8px 0' }}>
              {local.categoriaPrincipal} · ★ {local.valoracion} ({local.totalResenas})
            </p>
            <button
              type="button"
              onClick={() => onOpenLocal(local.slug)}
              style={{
                backgroundColor: '#7c3aed',
                color: '#ffffff',
                border: 0,
                borderRadius: '10px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Ver local
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function InteractiveMapPanel({
  heightClass = 'h-[520px] lg:h-[calc(100vh-140px)]',
  onAfterNavigate,
}: {
  heightClass?: string;
  onAfterNavigate?: () => void;
}) {
  const { navigate } = useAppRouter();
  const {
    ubicacion,
    filtroMapa,
    localesFiltrados,
    setFiltroMapa,
    solicitarGeolocalizacion,
    seleccionarZonaManual,
    buscarEnEstaArea,
  } = useMarketplaceState();

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const [selectedLocalId, setSelectedLocalId] = useState<string>('');
  const [mapZoom, setMapZoom] = useState<number>(6);
  const [pendingBounds, setPendingBounds] = useState<MapBounds | null>(null);
  const [boundsDirty, setBoundsDirty] = useState<boolean>(false);
  const [cameraState, setCameraState] = useState<{
    lat: number | null;
    lng: number | null;
    zoom: number;
    seq: number;
  }>({
    lat: ubicacion.coordenadas?.lat ?? 40.35,
    lng: ubicacion.coordenadas?.lng ?? -3.65,
    zoom: 6,
    seq: 1,
  });

  const panTo = useCallback((coords: GeoCoordinates, zoom: number) => {
    setCameraState((prev) => ({
      lat: coords.lat,
      lng: coords.lng,
      zoom,
      seq: prev.seq + 1,
    }));
  }, []);

  const handleCameraIdle = useCallback((zoomLevel: number, bounds: MapBounds | null) => {
    setMapZoom(zoomLevel);
    if (bounds) {
      setPendingBounds(bounds);
      setBoundsDirty(true);
    }
  }, []);

  // Simple grid-based clustering at zoomed-out overview levels
  const clusters = useMemo<ClusterNode[]>(() => {
    if (mapZoom >= 9 || localesFiltrados.length <= 3) {
      return [];
    }
    const cellSize = mapZoom <= 6 ? 1.8 : 0.7;
    const buckets = new globalThis.Map<string, Local[]>();
    localesFiltrados.forEach((loc) => {
      const gx = Math.round(loc.coordenadas.lat / cellSize);
      const gy = Math.round(loc.coordenadas.lng / cellSize);
      const key = `${gx}_${gy}`;
      const arr = buckets.get(key) || [];
      arr.push(loc);
      buckets.set(key, arr);
    });
    const out: ClusterNode[] = [];
    buckets.forEach((locs, id) => {
      if (locs.length > 1) {
        const lat = locs.reduce((s, l) => s + l.coordenadas.lat, 0) / locs.length;
        const lng = locs.reduce((s, l) => s + l.coordenadas.lng, 0) / locs.length;
        out.push({ id, coords: { lat, lng }, locales: locs });
      }
    });
    return out;
  }, [localesFiltrados, mapZoom]);

  const clusteredLocalIds = useMemo(() => {
    const ids = new Set<string>();
    clusters.forEach((c) => c.locales.forEach((l) => ids.add(l.id)));
    return ids;
  }, [clusters]);

  const selectedLocal = useMemo(
    () => localesFiltrados.find((l) => l.id === selectedLocalId) || null,
    [localesFiltrados, selectedLocalId]
  );

  const openLocalPage = (slug: string) => {
    if (onAfterNavigate) onAfterNavigate();
    navigate(`/local/${slug}`);
  };

  if (ubicacion.statusCobertura === 'permission-denied') {
    return (
      <div className="p-4 sm:p-6 space-y-6">
        <StatePermisoMapaDenegado
          onSelectManualZone={(ciudad) => seleccionarZonaManual(ciudad)}
          onRetryGeolocation={solicitarGeolocalizacion}
        />
      </div>
    );
  }

  return (
    <div className={`w-full flex flex-col lg:flex-row gap-4 ${heightClass}`}>
      {/* Left Column: Full-height Locales Sidebar */}
      <div className="w-full lg:w-[390px] xl:w-[430px] shrink-0 flex flex-col gap-3 h-full overflow-hidden">
        <div className="vinculo-panel-surface rounded-3xl px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <span className="eyebrow">
            {localesFiltrados.length} locales · {ubicacion.zonaLabel}
          </span>
          <button
            type="button"
            onClick={solicitarGeolocalizacion}
            className="btn-pu btn-pu-primary btn-pu-sm !px-3 !py-1.5 !text-xs"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>Cerca de mí</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {ubicacion.statusCobertura === 'no-coverage' || localesFiltrados.length === 0 ? (
            <StateSinCobertura
              zonaLabel={ubicacion.zonaLabel}
              radioKm={filtroMapa.radioKm}
              onExpandRadius={() => setFiltroMapa({ radioKm: 0, bounds: null })}
              onChangeZone={() => seleccionarZonaManual('Madrid')}
            />
          ) : (
            localesFiltrados.map((local) => {
              const active = selectedLocalId === local.id;
              return (
                <article
                  key={local.id}
                  onClick={() => {
                    setSelectedLocalId(local.id);
                    panTo(local.coordenadas, 11);
                  }}
                  className="vinculo-card rounded-3xl p-4 cursor-pointer space-y-2"
                  style={{
                    background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className="text-[11px] font-semibold truncate"
                        style={{ color: 'var(--text-accent-em)' }}
                      >
                        {local.ciudad}
                        {local.distanciaKm !== null
                          ? ` · a ${Math.round(local.distanciaKm)} km`
                          : ''}
                      </p>
                      <h3
                        className="font-display text-base font-bold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {local.nombre}
                      </h3>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold shrink-0"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <Star className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                      {local.valoracion}
                    </span>
                  </div>

                  <p className="text-xs line-clamp-2" style={{ color: 'var(--text-body)' }}>
                    {local.descripcion}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span
                      className="text-[11px]"
                      style={{
                        color: local.abiertoAhora
                          ? 'var(--success-text)'
                          : 'var(--text-secondary)',
                      }}
                    >
                      {local.abiertoAhora ? 'Abierto ahora' : 'Cerrado hoy'} · Cob.{' '}
                      {local.radioCoberturaKm} km
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLocalPage(local.slug);
                      }}
                      className="btn-pu btn-pu-primary btn-pu-sm !py-1.5 !px-3 !text-xs"
                    >
                      <span>Ver local</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Full-Width Map + Top Filter Bar + "Buscar en esta área" + Preview Card */}
      <div className="flex-1 flex flex-col gap-3 min-w-0 h-full">
        {/* Top Filters on the Map side */}
        <div className="vinculo-panel-surface rounded-3xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Radio de distancia"
              value={filtroMapa.radioKm}
              onChange={(e) =>
                setFiltroMapa({ radioKm: Number(e.target.value), bounds: null })
              }
              className="rounded-2xl px-3 py-1.5 text-xs font-semibold border-0 cursor-pointer"
              style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
            >
              <option value={5}>Radio 5 km</option>
              <option value={15}>Radio 15 km</option>
              <option value={35}>Radio 35 km</option>
              <option value={50}>Radio 50 km</option>
              <option value={0}>Toda España</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setFiltroMapa((prev) => ({
                  ...prev,
                  soloAbiertosAhora: !prev.soloAbiertosAhora,
                }))
              }
              className="px-3 py-1.5 rounded-2xl text-xs font-semibold border-0 cursor-pointer"
              style={{
                background: filtroMapa.soloAbiertosAhora
                  ? 'var(--btn-primary-bg)'
                  : 'var(--bg-surface-alt)',
                color: filtroMapa.soloAbiertosAhora
                  ? 'var(--btn-primary-fg)'
                  : 'var(--text-secondary)',
              }}
            >
              Abiertos ahora
            </button>

            <button
              type="button"
              onClick={() =>
                setFiltroMapa((prev) => ({
                  ...prev,
                  soloConEnvio: !prev.soloConEnvio,
                }))
              }
              className="px-3 py-1.5 rounded-2xl text-xs font-semibold border-0 cursor-pointer"
              style={{
                background: filtroMapa.soloConEnvio
                  ? 'var(--btn-primary-bg)'
                  : 'var(--bg-surface-alt)',
                color: filtroMapa.soloConEnvio
                  ? 'var(--btn-primary-fg)'
                  : 'var(--text-secondary)',
              }}
            >
              Envío local
            </button>

            <button
              type="button"
              onClick={() =>
                setFiltroMapa((prev) => ({
                  ...prev,
                  soloConRecogida: !prev.soloConRecogida,
                }))
              }
              className="px-3 py-1.5 rounded-2xl text-xs font-semibold border-0 cursor-pointer"
              style={{
                background: filtroMapa.soloConRecogida
                  ? 'var(--btn-primary-bg)'
                  : 'var(--bg-surface-alt)',
                color: filtroMapa.soloConRecogida
                  ? 'var(--btn-primary-fg)'
                  : 'var(--text-secondary)',
              }}
            >
              Recogida en local
            </button>
          </div>

          {boundsDirty && pendingBounds && (
            <button
              type="button"
              onClick={() => {
                buscarEnEstaArea(pendingBounds);
                setBoundsDirty(false);
              }}
              className="btn-pu btn-pu-primary btn-pu-sm !py-1.5 !px-3.5 !text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Buscar en esta área</span>
            </button>
          )}
        </div>

        <div className="relative flex-1 w-full rounded-3xl overflow-hidden vinculo-panel-surface min-h-[380px]">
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
                defaultCenter={ubicacion.coordenadas || { lat: 40.35, lng: -3.65 }}
                defaultZoom={6}
                gestureHandling="greedy"
                className="w-full h-full"
              >
                <MapCameraSync
                  lat={cameraState.lat}
                  lng={cameraState.lng}
                  zoom={cameraState.zoom}
                  seq={cameraState.seq}
                  onCameraIdle={handleCameraIdle}
                />

                {/* Cluster Markers when zoomed out */}
                {clusters.map((cluster) => (
                  <AdvancedMarker
                    key={cluster.id}
                    position={cluster.coords}
                    zIndex={30}
                    onClick={() => panTo(cluster.coords, Math.min(12, mapZoom + 3))}
                  >
                    <button
                      type="button"
                      onClick={() => panTo(cluster.coords, Math.min(12, mapZoom + 3))}
                      className="w-10 h-10 rounded-full text-xs font-bold border-0 cursor-pointer shadow-xl flex items-center justify-center"
                      style={{ background: '#7c3aed', color: '#ffffff' }}
                    >
                      +{cluster.locales.length}
                    </button>
                  </AdvancedMarker>
                ))}

                {/* Individual Local Markers */}
                {localesFiltrados
                  .filter((l) => !clusteredLocalIds.has(l.id))
                  .map((local) => (
                    <LocalPin
                      key={local.id}
                      local={local}
                      selected={selectedLocalId === local.id}
                      onSelect={setSelectedLocalId}
                      onOpenLocal={openLocalPage}
                    />
                  ))}
              </GoogleMap>
            </APIProvider>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-2">
              <MapPin className="w-7 h-7" style={{ color: 'var(--accent)' }} />
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Mapa interactivo no disponible sin clave activa
              </p>
            </div>
          )}

        {/* Bottom Preview Card for Selected Local */}
        {selectedLocal && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 vinculo-panel-surface rounded-3xl p-4 shadow-2xl z-20 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="eyebrow truncate">{selectedLocal.ciudad}</p>
                <h4
                  className="font-display text-base font-bold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {selectedLocal.nombre}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLocalId('')}
                className="text-xs bg-transparent border-0 cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                Cerrar
              </button>
            </div>
            <p className="text-xs line-clamp-2" style={{ color: 'var(--text-body)' }}>
              {selectedLocal.categoriaPrincipal} · Radio {selectedLocal.radioCoberturaKm} km
            </p>
            <button
              type="button"
              onClick={() => openLocalPage(selectedLocal.slug)}
              className="btn-pu btn-pu-primary btn-pu-sm w-full"
            >
              Ir a ficha del local
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
