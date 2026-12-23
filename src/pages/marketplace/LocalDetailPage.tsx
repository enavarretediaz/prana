import { ArrowLeft, Clock3, MapPin, ShieldCheck, Star } from 'lucide-react';
import { ProductoCard } from '../../components/marketplace/ProductoCard';
import { StateEmpty } from '../../components/states/ScreenStates';
import {
  ViewStateWrapper,
  resolveViewStatus,
} from '../../components/states/ViewStateWrapper';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';

export function LocalDetailPage({ slug }: { slug: string }) {
  const { navigate } = useAppRouter();
  const {
    locales,
    productos,
    viewStatusOverride,
    setViewStatusOverride,
  } = useMarketplaceState();

  const local = locales.find((l) => l.slug === slug) || locales[0];
  const status = resolveViewStatus({
    isEmpty: !local,
    override: viewStatusOverride,
  });

  const localProducts = local
    ? productos.filter((p) => p.localId === local.id || p.localSlug === local.slug)
    : [];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <ViewStateWrapper
        status={status}
        skeletonCount={3}
        onRetry={() => setViewStatusOverride(null)}
        emptyTitle="Local no encontrado"
        emptyCtaLabel="Volver al marketplace"
        onResetEmpty={() => {
          setViewStatusOverride(null);
          navigate('/');
        }}
      >
      {local && (
      <>
      <button
        type="button"
        onClick={() => navigate('/buscar')}
        className="nav-link-pu inline-flex items-center gap-1.5 bg-transparent border-0 cursor-pointer text-xs"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver al catálogo</span>
      </button>

      {/* Storefront Header Card */}
      <section className="vinculo-panel-surface rounded-3xl p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {local.avatarUrl && (
              <img
                src={local.avatarUrl}
                alt={local.nombre}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover"
              />
            )}
            <div>
              <p className="eyebrow">
                Local · {local.abiertoAhora ? 'Abierto ahora' : 'Cerrado hoy'}
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {local.nombre}
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base" style={{ color: 'var(--text-body)' }}>
            {local.descripcion}
          </p>

          <div className="flex flex-wrap gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              {local.direccion}
              {local.distanciaKm !== null
                ? ` · a ${Math.round(local.distanciaKm)} km`
                : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              {local.valoracion} ({local.totalResenas} reseñas)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              Cobertura local hasta {local.radioCoberturaKm} km
            </span>
          </div>
        </div>

        {/* Horarios y cobertura */}
        <div
          className="lg:col-span-4 rounded-2xl p-5 space-y-3"
          style={{ background: 'var(--bg-surface-alt)' }}
        >
          <p className="eyebrow flex items-center gap-1.5">
            <Clock3 className="w-3.5 h-3.5" />
            Horarios y modalidades
          </p>
          <div className="space-y-1.5 text-xs">
            {local.horarios.map((h) => (
              <div key={h.dias} className="flex justify-between gap-2">
                <span style={{ color: 'var(--text-secondary)' }}>{h.dias}</span>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {h.horario}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/mapa')}
              className="btn-pu btn-pu-ghost btn-pu-sm w-full"
            >
              Ver ubicación exacta en mapa
            </button>
          </div>
        </div>
      </section>

      {/* Catálogo del local */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Catálogo de {local.nombre} ({localProducts.length})
        </h2>
        {localProducts.length === 0 ? (
          <StateEmpty
            titulo="Este local aún no tiene productos publicados"
            ctaLabel="Explorar otros locales"
            onAction={() => navigate('/buscar')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {localProducts.map((prod) => (
              <ProductoCard key={prod.id} producto={prod} />
            ))}
          </div>
        )}
      </section>

      {/* Reseñas */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Reseñas recientes
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {local.resenas.map((rev) => (
            <div key={rev.id} className="vinculo-panel-surface rounded-3xl p-6 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <strong style={{ color: 'var(--text-primary)' }}>{rev.autor}</strong>
                <span style={{ color: 'var(--text-secondary)' }}>{rev.fecha}</span>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-body)' }}>
                {rev.comentario}
              </p>
            </div>
          ))}
        </div>
      </section>
      </>
      )}
      </ViewStateWrapper>
    </div>
  );
}
