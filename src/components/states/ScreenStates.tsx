import {
  AlertTriangle,
  Compass,
  LocateOff,
  PackageX,
  RefreshCw,
  SearchX,
} from 'lucide-react';

export function StateLoadingSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Cargando contenido"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="vinculo-panel-surface rounded-3xl p-5 space-y-4 animate-pulse"
        >
          <div
            className="w-full aspect-[16/10] rounded-2xl"
            style={{ background: 'var(--bg-surface-alt)' }}
          />
          <div className="space-y-2.5 px-1">
            <div
              className="h-3 w-1/3 rounded-lg"
              style={{ background: 'var(--bg-surface-alt)' }}
            />
            <div
              className="h-5 w-4/5 rounded-lg"
              style={{ background: 'var(--bg-surface-alt)' }}
            />
            <div
              className="h-3 w-full rounded-lg"
              style={{ background: 'var(--bg-surface-alt)' }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StateEmpty({
  titulo = 'Sin resultados disponibles',
  descripcion = 'Ajusta tus filtros o cambia la búsqueda para ver otras opciones.',
  ctaLabel,
  onAction,
}: {
  titulo?: string;
  descripcion?: string;
  ctaLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="vinculo-panel-surface rounded-3xl p-10 text-center space-y-4 max-w-xl mx-auto">
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
      >
        <SearchX className="w-6 h-6" />
      </div>
      <h3
        className="font-display text-xl font-bold"
        style={{ color: 'var(--text-primary)' }}
      >
        {titulo}
      </h3>
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        {descripcion}
      </p>
      {ctaLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="btn-pu btn-pu-primary btn-pu-sm"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}

export function StateError({
  titulo = 'No pudimos cargar esta sección',
  descripcion = 'Ocurrió un error al consultar los datos. Inténtalo de nuevo.',
  onRetry,
}: {
  titulo?: string;
  descripcion?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="vinculo-panel-surface rounded-3xl p-10 text-center space-y-4 max-w-xl mx-auto">
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{ background: 'var(--bg-surface-alt)', color: 'var(--error-text)' }}
      >
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3
        className="font-display text-xl font-bold"
        style={{ color: 'var(--text-primary)' }}
      >
        {titulo}
      </h3>
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        {descripcion}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn-pu btn-pu-ghost btn-pu-sm"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reintentar</span>
        </button>
      )}
    </div>
  );
}

export function StateSinStock({
  titulo = 'Sin stock o plazas disponibles',
  descripcion = 'Este producto o convocatoria no tiene unidades disponibles ahora mismo.',
  onVerSimilares,
}: {
  titulo?: string;
  descripcion?: string;
  onVerSimilares?: () => void;
}) {
  return (
    <div className="vinculo-panel-surface rounded-3xl p-6 space-y-3">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'var(--bg-surface-alt)', color: 'var(--warning-text)' }}
        >
          <PackageX className="w-5 h-5" />
        </div>
        <div>
          <h4
            className="font-display text-base font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {titulo}
          </h4>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {descripcion}
          </p>
        </div>
      </div>
      {onVerSimilares && (
        <button
          type="button"
          onClick={onVerSimilares}
          className="btn-pu btn-pu-ghost btn-pu-sm"
        >
          Explorar locales cercanos con stock
        </button>
      )}
    </div>
  );
}

export function StateSinCobertura({
  zonaLabel,
  radioKm,
  onExpandRadius,
  onChangeZone,
}: {
  zonaLabel: string;
  radioKm: number;
  onExpandRadius?: () => void;
  onChangeZone?: () => void;
}) {
  return (
    <div className="vinculo-panel-surface rounded-3xl p-8 sm:p-10 text-center space-y-4 max-w-xl mx-auto">
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
      >
        <Compass className="w-6 h-6" />
      </div>
      <h3
        className="font-display text-xl font-bold"
        style={{ color: 'var(--text-primary)' }}
      >
        Sin cobertura en {zonaLabel} ({radioKm} km)
      </h3>
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        Todavía no hay locales activos dentro de ese radio. Amplía la distancia o cambia de zona.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {onExpandRadius && (
          <button
            type="button"
            onClick={onExpandRadius}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            Ampliar radio de búsqueda
          </button>
        )}
        {onChangeZone && (
          <button
            type="button"
            onClick={onChangeZone}
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            Cambiar zona manual
          </button>
        )}
      </div>
    </div>
  );
}

export function StatePermisoMapaDenegado({
  onSelectManualZone,
  onRetryGeolocation,
}: {
  onSelectManualZone: (ciudad: string) => void;
  onRetryGeolocation?: () => void;
}) {
  return (
    <div className="vinculo-panel-surface rounded-3xl p-8 text-center space-y-4 max-w-xl mx-auto">
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{ background: 'var(--bg-surface-alt)', color: 'var(--warning-text)' }}
      >
        <LocateOff className="w-6 h-6" />
      </div>
      <h3
        className="font-display text-lg font-bold"
        style={{ color: 'var(--text-primary)' }}
      >
        Permiso de ubicación denegado
      </h3>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        No pudimos acceder a tu ubicación GPS. Selecciona una ciudad manualmente o vuelve a intentarlo.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {['Madrid', 'Barcelona', 'Valencia', 'Sevilla'].map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => onSelectManualZone(city)}
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            {city}
          </button>
        ))}
        {onRetryGeolocation && (
          <button
            type="button"
            onClick={onRetryGeolocation}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            Reintentar permiso
          </button>
        )}
      </div>
    </div>
  );
}
