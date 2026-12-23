import { useEffect, useState } from 'react';
import { Filter, SlidersHorizontal } from 'lucide-react';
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
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';
import type { OrdenMarketplace } from '../../types/geoMarketplace';

const PAGE_SIZE = 9;

export function SearchCatalogPage({
  categoriaParam,
}: {
  categoriaParam?: string;
}) {
  const { route, navigate } = useAppRouter();
  const {
    ubicacion,
    filtroMapa,
    productosFiltrados,
    setFiltroMapa,
    resetFiltroMapa,
    setMobileFiltersOpen,
    viewStatusOverride,
    setViewStatusOverride,
    solicitarGeolocalizacion,
    seleccionarZonaManual,
  } = useMarketplaceState();

  const [page, setPage] = useState(1);

  useEffect(() => {
    const qParam = route.query.get('q');
    if (categoriaParam && filtroMapa.categoria !== categoriaParam) {
      setFiltroMapa({ categoria: categoriaParam });
    }
    if (qParam !== null && qParam !== filtroMapa.busqueda) {
      setFiltroMapa({ busqueda: qParam });
    }
  }, [categoriaParam, route.query, filtroMapa.categoria, filtroMapa.busqueda, setFiltroMapa]);

  const totalPages = Math.max(1, Math.ceil(productosFiltrados.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = productosFiltrados.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const status = resolveViewStatus({
    isLoading: ubicacion.statusCobertura === 'locating',
    isEmpty: pagedItems.length === 0,
    override: viewStatusOverride,
  });

  const categoriaNombre =
    GEO_CATEGORIES.find((c) => c.slug === (categoriaParam || filtroMapa.categoria))
      ?.nombre || 'Catálogo completo';

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            Catálogo local · Zona: {ubicacion.zonaLabel}
          </p>
          <h1
            className="mt-1 font-display text-3xl font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {categoriaNombre} ({productosFiltrados.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden btn-pu btn-pu-ghost btn-pu-sm"
          >
            <Filter className="w-4 h-4" />
            <span>Filtros</span>
          </button>

          <select
            value={filtroMapa.orden}
            onChange={(e) =>
              setFiltroMapa({ orden: e.target.value as OrdenMarketplace })
            }
            aria-label="Ordenar resultados"
            className="rounded-2xl px-4 py-2.5 text-xs font-semibold border-0 cursor-pointer"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          >
            <option value="relevancia">Orden: Relevancia</option>
            <option value="cercania">Más cercanos primero</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="valoracion">Mejor valorados</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Sidebar Facetado Desktop */}
        <aside className="hidden lg:block lg:col-span-3 vinculo-panel-surface rounded-3xl p-6 space-y-6 sticky top-24">
          <div className="flex items-center justify-between">
            <span className="eyebrow flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filtros facetados
            </span>
            <button
              type="button"
              onClick={() => {
                resetFiltroMapa();
                setPage(1);
                navigate('/buscar');
              }}
              className="text-xs font-semibold bg-transparent border-0 cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              Limpiar
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Categoría
            </p>
            <div className="flex flex-col gap-1">
              {GEO_CATEGORIES.map((cat) => {
                const active =
                  (categoriaParam || filtroMapa.categoria) === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      setPage(1);
                      setFiltroMapa({ categoria: cat.slug });
                      navigate(cat.slug === 'todos' ? '/buscar' : `/c/${cat.slug}`);
                    }}
                    className="text-left px-3 py-2 rounded-xl text-xs font-semibold border-0 cursor-pointer"
                    style={{
                      background: active ? 'var(--btn-primary-bg)' : 'transparent',
                      color: active ? 'var(--btn-primary-fg)' : 'var(--text-body)',
                    }}
                  >
                    {cat.nombre}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Radio de distancia
            </p>
            <select
              value={filtroMapa.radioKm}
              onChange={(e) => {
                setPage(1);
                setFiltroMapa({ radioKm: Number(e.target.value) });
              }}
              className="w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold border-0"
              style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
            >
              <option value={5}>5 km</option>
              <option value={15}>15 km</option>
              <option value={35}>35 km</option>
              <option value={50}>50 km</option>
              <option value={0}>Toda España</option>
            </select>
          </div>

          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filtroMapa.soloAbiertosAhora}
                onChange={(e) =>
                  setFiltroMapa({ soloAbiertosAhora: e.target.checked })
                }
              />
              <span>Abiertos ahora</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filtroMapa.soloConEnvio}
                onChange={(e) => setFiltroMapa({ soloConEnvio: e.target.checked })}
              />
              <span>Envío local disponible</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filtroMapa.soloConRecogida}
                onChange={(e) =>
                  setFiltroMapa({ soloConRecogida: e.target.checked })
                }
              />
              <span>Recogida en local</span>
            </label>
          </div>
        </aside>

        {/* Resultados + Paginación + Estados condicionales */}
        <div className="lg:col-span-9 space-y-6">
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
            <ViewStateWrapper
              status={status}
              skeletonCount={6}
              onRetry={() => setViewStatusOverride(null)}
              emptyCtaLabel="Limpiar todos los filtros"
              onResetEmpty={() => {
                resetFiltroMapa();
                setPage(1);
                navigate('/buscar');
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {pagedItems.map((prod) => (
                  <ProductoCard key={prod.id} producto={prod} />
                ))}
              </div>

              {/* Paginación */}
              <div className="flex items-center justify-between pt-4">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Página {safePage} de {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-pu btn-pu-ghost btn-pu-sm disabled:opacity-40"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="btn-pu btn-pu-ghost btn-pu-sm disabled:opacity-40"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </ViewStateWrapper>
          )}
        </div>
      </div>
    </div>
  );
}
