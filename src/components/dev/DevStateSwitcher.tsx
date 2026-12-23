import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';
import type { MapCoverageStatus, RolUsuario, ViewStatus } from '../../types/geoMarketplace';

export function DevStateSwitcher() {
  const {
    viewStatusOverride,
    setViewStatusOverride,
    mapCoverageOverride,
    setMapCoverageOverride,
    stockAgotadoSimulado,
    setStockAgotadoSimulado,
    devRoleOverride,
    setDevRoleOverride,
  } = useMarketplaceState();

  const [open, setOpen] = useState(false);

  const hasOverride =
    viewStatusOverride !== null ||
    mapCoverageOverride !== null ||
    stockAgotadoSimulado ||
    devRoleOverride !== null;

  return (
    <div className="fixed bottom-4 left-4 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Simulador de estados (modo desarrollo)"
          className="px-3 py-1.5 rounded-full text-[11px] font-semibold border-0 cursor-pointer shadow-lg flex items-center gap-1.5 opacity-75 hover:opacity-100"
          style={{
            background: hasOverride ? 'var(--accent-soft)' : 'var(--bg-surface)',
            color: hasOverride ? 'var(--text-accent-em)' : 'var(--text-secondary)',
          }}
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>Estados</span>
        </button>
      ) : (
        <div
          className="vinculo-panel-surface rounded-3xl p-4 w-72 shadow-2xl space-y-3 text-xs"
          style={{ background: 'var(--bg-dropdown)' }}
        >
          <div className="flex items-center justify-between">
            <span className="eyebrow">Simulación (Dev)</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar simulador"
              className="header-icon-btn !w-7 !h-7"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Estado de vista
            </p>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: null, label: 'auto' },
                  { id: 'idle', label: 'idle' },
                  { id: 'loading', label: 'loading' },
                  { id: 'empty', label: 'empty' },
                  { id: 'error', label: 'error' },
                  { id: 'ready', label: 'ready' },
                ] as { id: ViewStatus | null; label: string }[]
              ).map((item) => {
                const active = viewStatusOverride === item.id;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setViewStatusOverride(item.id)}
                    className="px-2 py-1 rounded-xl border-0 cursor-pointer text-[11px] font-semibold"
                    style={{
                      background: active ? 'var(--btn-primary-bg)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--btn-primary-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Ubicación / Mapa
            </p>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: null, label: 'auto' },
                  { id: 'ready', label: 'ready' },
                  { id: 'permission-denied', label: 'permiso denegado' },
                  { id: 'no-coverage', label: 'sin cobertura' },
                ] as { id: MapCoverageStatus | null; label: string }[]
              ).map((item) => {
                const active = mapCoverageOverride === item.id;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setMapCoverageOverride(item.id)}
                    className="px-2 py-1 rounded-xl border-0 cursor-pointer text-[11px] font-semibold"
                    style={{
                      background: active ? 'var(--btn-primary-bg)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--btn-primary-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={stockAgotadoSimulado}
                onChange={(e) => setStockAgotadoSimulado(e.target.checked)}
              />
              <span>Sin stock en ficha</span>
            </label>
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Rol de acceso
            </p>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: null, label: 'real' },
                  { id: 'comprador', label: 'comprador' },
                  { id: 'vendedor', label: 'vendedor' },
                  { id: 'admin', label: 'admin' },
                ] as { id: RolUsuario | null; label: string }[]
              ).map((r) => {
                const active = devRoleOverride === r.id;
                return (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => setDevRoleOverride(r.id)}
                    className="px-2 py-1 rounded-xl border-0 cursor-pointer text-[11px] font-semibold"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--text-accent-em)' : 'var(--text-primary)',
                    }}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {hasOverride && (
            <button
              type="button"
              onClick={() => {
                setViewStatusOverride(null);
                setMapCoverageOverride(null);
                setStockAgotadoSimulado(false);
                setDevRoleOverride(null);
              }}
              className="btn-pu btn-pu-ghost btn-pu-sm w-full !text-xs"
            >
              Restablecer todo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
