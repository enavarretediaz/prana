import { ArrowRight, MapPin, Search, Star, Store } from 'lucide-react';
import { ProductoCard } from '../../components/marketplace/ProductoCard';
import {
  StatePermisoMapaDenegado,
  StateSinCobertura,
} from '../../components/states/ScreenStates';
import {
  ViewStateWrapper,
  resolveViewStatus,
} from '../../components/states/ViewStateWrapper';
import { GEO_CATEGORIES } from '../../data/geoLocalCatalog';
import { AppLink, useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';

export function HomeMarketplacePage() {
  const { navigate } = useAppRouter();
  const {
    ubicacion,
    filtroMapa,
    localesFiltrados,
    productosFiltrados,
    setFiltroMapa,
    resetFiltroMapa,
    viewStatusOverride,
    setViewStatusOverride,
    solicitarGeolocalizacion,
    seleccionarZonaManual,
  } = useMarketplaceState();

  const localesStatus = resolveViewStatus({
    isLoading: ubicacion.statusCobertura === 'locating',
    isEmpty: localesFiltrados.length === 0,
    override: viewStatusOverride,
  });

  const productosStatus = resolveViewStatus({
    isEmpty: productosFiltrados.length === 0,
    override: viewStatusOverride,
  });

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* 1. HERO MODULAR DEL MARKETPLACE (el mapa NO reemplaza la home) */}
      <section className="vinculo-panel-surface rounded-3xl p-7 sm:p-11 text-center space-y-6">
        <div className="max-w-3xl mx-auto space-y-3">
          <p className="eyebrow">
            Marketplace geo-local · Zona: {ubicacion.zonaLabel}
            {filtroMapa.radioKm > 0 ? ` (${filtroMapa.radioKm} km)` : ''}
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Descubre locales y productos <span className="accent-it">cerca de ti</span>
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-body)' }}>
            Explora sesiones, talleres, academias y productos con disponibilidad real por local.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(
              filtroMapa.busqueda.trim()
                ? `/buscar?q=${encodeURIComponent(filtroMapa.busqueda.trim())}`
                : '/buscar'
            );
          }}
          className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5"
        >
          <div
            className="flex-1 flex items-center gap-2.5 rounded-2xl px-4 py-3"
            style={{ background: 'var(--bg-input)' }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <input
              type="text"
              value={filtroMapa.busqueda}
              onChange={(e) => setFiltroMapa({ busqueda: e.target.value })}
              placeholder="Buscar producto, actividad, coach o ciudad..."
              className="w-full bg-transparent border-0 text-sm focus:outline-none p-0"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
          <button type="submit" className="btn-pu btn-pu-primary">
            Buscar en catálogo
          </button>
          <button
            type="button"
            onClick={() => navigate('/mapa')}
            className="btn-pu btn-pu-ghost"
          >
            <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Ver mapa</span>
          </button>
        </form>
      </section>

      {/* 2. CATEGORÍAS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Categorías
          </h2>
          <AppLink to="/buscar" className="nav-link-pu text-xs font-semibold">
            Ver todo el catálogo →
          </AppLink>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {GEO_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setFiltroMapa({ categoria: cat.slug });
                navigate(cat.slug === 'todos' ? '/buscar' : `/c/${cat.slug}`);
              }}
              className="btn-pu btn-pu-ghost btn-pu-sm"
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      </section>

      {/* 3. LOCALES CERCANOS (slots estructurales sincronizados con ubicación) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Cercanía · {ubicacion.zonaLabel}</p>
            <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Locales en tu área ({localesFiltrados.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/mapa')}
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Ver mapa de locales</span>
          </button>
        </div>

        <ViewStateWrapper
          status={localesStatus}
          skeletonCount={3}
          onRetry={() => setViewStatusOverride(null)}
          emptyFallback={
            ubicacion.statusCobertura === 'permission-denied' ? (
              <StatePermisoMapaDenegado
                onSelectManualZone={(ciudad) => seleccionarZonaManual(ciudad)}
                onRetryGeolocation={solicitarGeolocalizacion}
              />
            ) : (
              <StateSinCobertura
                zonaLabel={ubicacion.zonaLabel}
                radioKm={filtroMapa.radioKm}
                onExpandRadius={() => {
                  setViewStatusOverride(null);
                  setFiltroMapa({ radioKm: 0, bounds: null });
                }}
                onChangeZone={() => {
                  setViewStatusOverride(null);
                  seleccionarZonaManual('Madrid');
                }}
              />
            )
          }
        >
          {ubicacion.statusCobertura === 'permission-denied' ? (
            <StatePermisoMapaDenegado
              onSelectManualZone={(ciudad) => seleccionarZonaManual(ciudad)}
              onRetryGeolocation={solicitarGeolocalizacion}
            />
          ) : ubicacion.statusCobertura === 'no-coverage' ? (
            <StateSinCobertura
              zonaLabel={ubicacion.zonaLabel}
              radioKm={filtroMapa.radioKm}
              onExpandRadius={() => setFiltroMapa({ radioKm: 0, bounds: null })}
              onChangeZone={() => seleccionarZonaManual('Madrid')}
            />
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {localesFiltrados.slice(0, 6).map((local) => (
              <article
                key={local.id}
                onClick={() => navigate(`/local/${local.slug}`)}
                className="vinculo-card rounded-3xl p-5 cursor-pointer space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {local.avatarUrl && (
                      <img
                        src={local.avatarUrl}
                        alt={local.nombre}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-2xl object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="eyebrow truncate">
                        {local.ciudad}
                        {local.distanciaKm !== null
                          ? ` · a ${Math.round(local.distanciaKm)} km`
                          : ''}
                      </p>
                      <h3
                        className="font-display text-lg font-bold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {local.nombre}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                    <Star className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    {local.valoracion}
                  </span>
                </div>

                <p className="text-xs line-clamp-2" style={{ color: 'var(--text-body)' }}>
                  {local.descripcion}
                </p>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span
                    style={{
                      color: local.abiertoAhora
                        ? 'var(--success-text)'
                        : 'var(--text-secondary)',
                    }}
                  >
                    {local.abiertoAhora ? 'Abierto' : 'Cerrado'} · Cob.{' '}
                    {local.radioCoberturaKm} km
                  </span>
                  <span style={{ color: 'var(--accent)' }}>Ver local →</span>
                </div>
              </article>
            ))}
          </div>
          )}
        </ViewStateWrapper>
      </section>

      {/* 4. PRODUCTOS Y CONVOCATORIAS DESTACADAS */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Catálogo en vivo</p>
            <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Productos y sesiones disponibles
            </h2>
          </div>
          <AppLink to="/buscar" className="btn-pu btn-pu-primary btn-pu-sm">
            <span>Abrir buscador facetado</span>
            <ArrowRight className="w-4 h-4" />
          </AppLink>
        </div>

        <ViewStateWrapper
          status={productosStatus}
          skeletonCount={6}
          onRetry={() => setViewStatusOverride(null)}
          emptyCtaLabel="Restablecer filtros"
          onResetEmpty={resetFiltroMapa}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {productosFiltrados.slice(0, 9).map((prod) => (
              <ProductoCard key={prod.id} producto={prod} />
            ))}
          </div>
        </ViewStateWrapper>
      </section>

      {/* 5. CAPTACIÓN DE LOCALES */}
      <section className="vinculo-panel-surface rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="eyebrow">Para locales y profesionales</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            ¿Tienes un local, academia o consultas presenciales?
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-body)' }}>
            Publica tu catálogo geo-local, configura tu radio de cobertura, stock y franjas de entrega o recogida.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/vender/onboarding')}
          className="btn-pu btn-pu-primary shrink-0"
        >
          <Store className="w-4 h-4" />
          <span>Registrar mi local</span>
        </button>
      </section>
    </div>
  );
}
