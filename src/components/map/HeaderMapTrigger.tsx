import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LocateFixed,
  MapPin,
  Maximize2,
} from 'lucide-react';
import { MANUAL_ZONE_PRESETS } from '../../data/geoLocalCatalog';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';

const RADIO_OPTIONS = [
  { km: 5, label: '5 km' },
  { km: 15, label: '15 km' },
  { km: 35, label: '35 km' },
  { km: 50, label: '50 km' },
  { km: 0, label: 'Sin límite' },
];

export function HeaderMapTrigger() {
  const { navigate } = useAppRouter();
  const {
    ubicacion,
    filtroMapa,
    localesFiltrados,
    setFiltroMapa,
    solicitarGeolocalizacion,
    seleccionarZonaManual,
  } = useMarketplaceState();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Ubicación y mapa de locales cercanos"
        className="btn-pu btn-pu-ghost btn-pu-sm !px-3.5 !py-2 max-w-[230px]"
      >
        <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
        <span className="truncate text-xs font-semibold">
          {ubicacion.cargando
            ? 'Ubicando...'
            : `${ubicacion.zonaLabel}${
                filtroMapa.radioKm > 0 ? ` · ${filtroMapa.radioKm} km` : ''
              }`}
        </span>
        <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-80 sm:w-96 vinculo-panel-surface rounded-3xl p-5 shadow-2xl z-50 space-y-4"
          style={{ background: 'var(--bg-dropdown)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Ubicación y cobertura</p>
              <p
                className="text-sm font-semibold mt-0.5"
                style={{ color: 'var(--text-primary)' }}
              >
                {ubicacion.zonaLabel} ({localesFiltrados.length} locales activos)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                solicitarGeolocalizacion();
              }}
              className="btn-pu btn-pu-primary btn-pu-sm !px-3 !py-1.5 !text-xs"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>Mi GPS</span>
            </button>
          </div>

          {ubicacion.statusCobertura === 'permission-denied' && (
            <p className="text-xs" style={{ color: 'var(--warning-text)' }}>
              Permiso GPS denegado. Elige una zona manual o reintenta.
            </p>
          )}

          {/* Manual Zone Switcher */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Cambio manual de zona
            </p>
            <div className="flex flex-wrap gap-1.5">
              {MANUAL_ZONE_PRESETS.map((preset) => {
                const active =
                  ubicacion.ciudad.toLowerCase() === preset.ciudad.toLowerCase();
                return (
                  <button
                    key={preset.ciudad}
                    type="button"
                    onClick={() => {
                      seleccionarZonaManual(preset.ciudad, preset.coords, preset.label);
                    }}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border-0 cursor-pointer transition-colors"
                    style={{
                      background: active
                        ? 'var(--btn-primary-bg)'
                        : 'var(--bg-surface-alt)',
                      color: active
                        ? 'var(--btn-primary-fg)'
                        : 'var(--text-primary)',
                    }}
                  >
                    {preset.ciudad}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Distance Radius Selector */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Radio de búsqueda
            </p>
            <div className="flex flex-wrap gap-1.5">
              {RADIO_OPTIONS.map((opt) => {
                const active = filtroMapa.radioKm === opt.km;
                return (
                  <button
                    key={opt.km}
                    type="button"
                    onClick={() => setFiltroMapa({ radioKm: opt.km, bounds: null })}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border-0 cursor-pointer"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--text-accent-em)' : 'var(--text-secondary)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full-page map trigger */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/mapa');
              }}
              className="btn-pu btn-pu-primary btn-pu-sm w-full !py-2.5 !text-xs"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Abrir página de mapa</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
