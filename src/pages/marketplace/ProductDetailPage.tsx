import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ShoppingCart,
  Store,
  Ticket,
} from 'lucide-react';
import { StateSinStock } from '../../components/states/ScreenStates';
import {
  ViewStateWrapper,
  resolveViewStatus,
} from '../../components/states/ViewStateWrapper';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { navigate } = useAppRouter();
  const {
    productos,
    locales,
    agregarAlCarrito,
    stockAgotadoSimulado,
    viewStatusOverride,
    setViewStatusOverride,
    bridge,
  } = useMarketplaceState();

  const producto =
    productos.find((p) => p.slug === slug || p.id === slug) || productos[0];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVarianteId, setSelectedVarianteId] = useState<string>(
    producto?.variantes[0]?.id || ''
  );

  useEffect(() => {
    setSelectedImageIdx(0);
    if (producto?.variantes[0]) {
      setSelectedVarianteId(producto.variantes[0].id);
    }
  }, [producto]);

  const status = resolveViewStatus({
    isEmpty: !producto,
    override: viewStatusOverride,
  });

  const local = producto
    ? locales.find(
        (l) => l.id === producto.localId || l.slug === producto.localSlug
      ) || locales[0]
    : undefined;

  const activeVariant = producto
    ? producto.variantes.find((v) => v.id === selectedVarianteId) ||
      producto.variantes[0]
    : undefined;
  const activeStock = stockAgotadoSimulado
    ? 0
    : activeVariant
    ? activeVariant.stock
    : producto?.stock ?? 0;
  const activePrice = activeVariant
    ? activeVariant.precioEur
    : producto?.precioEur ?? 0;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <ViewStateWrapper
        status={status}
        skeletonCount={3}
        onRetry={() => setViewStatusOverride(null)}
        emptyTitle="Producto no encontrado"
        emptyCtaLabel="Volver al marketplace"
        onResetEmpty={() => {
          setViewStatusOverride(null);
          navigate('/buscar');
        }}
      >
      {producto && (
      <>
      <button
        type="button"
        onClick={() => navigate('/buscar')}
        className="nav-link-pu inline-flex items-center gap-1.5 bg-transparent border-0 cursor-pointer text-xs"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver al listado</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Galería */}
        <div className="lg:col-span-7 space-y-3">
          <div className="vinculo-panel-surface rounded-3xl overflow-hidden aspect-[16/10] bg-black/25">
            {producto.imagenes[selectedImageIdx] && (
              <img
                src={producto.imagenes[selectedImageIdx]}
                alt={producto.titulo}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {producto.imagenes.length > 1 && (
            <div className="flex gap-3">
              {producto.imagenes.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className="w-24 aspect-[16/10] rounded-2xl overflow-hidden border-0 cursor-pointer opacity-80 hover:opacity-100"
                >
                  <img
                    src={img}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Descripción & Ficha del vendedor */}
          <div className="vinculo-panel-surface rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Detalle y descripción
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
              {producto.descripcion}
            </p>
            <div className="flex flex-wrap gap-2">
              {producto.etiquetas.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold"
                  style={{
                    background: 'var(--accent-soft)',
                    color: 'var(--text-accent-em)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Columna derecha: Variantes, disponibilidad por local, ficha vendedor, CTA */}
        <div className="lg:col-span-5 space-y-5">
          <div className="vinculo-panel-surface rounded-3xl p-6 sm:p-8 space-y-5">
            <div>
              <p className="eyebrow">
                {producto.categoriaLabel} · {producto.modalidad}
              </p>
              <h1
                className="mt-1 font-display text-2xl sm:text-3xl font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {producto.titulo}
              </h1>
            </div>

            <div className="flex items-baseline justify-between">
              <span
                className="font-display text-4xl font-bold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {activePrice} €
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Stock en local: {activeStock} uds.
              </span>
            </div>

            {/* Variantes */}
            {producto.variantes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Modalidad / Variante
                </p>
                <div className="space-y-2">
                  {producto.variantes.map((v) => {
                    const selected = activeVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVarianteId(v.id)}
                        className="w-full rounded-2xl p-3.5 text-left flex items-center justify-between border-0 cursor-pointer"
                        style={{
                          background: selected
                            ? 'var(--accent-soft)'
                            : 'var(--bg-surface-alt)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span className="text-xs font-semibold">{v.nombre}</span>
                        <span className="font-display text-sm font-bold tabular-nums">
                          {v.precioEur} €
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Disponibilidad por local */}
            <div
              className="rounded-2xl p-4 space-y-2 text-xs"
              style={{ background: 'var(--bg-surface-alt)' }}
            >
              <p className="font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Disponibilidad en {producto.localNombre} ({producto.ciudad})
              </p>
              <p className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                Próxima franja: {producto.horarioResumen}
              </p>
              <p style={{ color: 'var(--text-secondary)' }}>
                {producto.disponibleEnvio ? 'Envío local disponible · ' : ''}
                {producto.disponibleRecogida ? 'Recogida / asistencia en local' : ''}
              </p>
            </div>

            {activeStock <= 0 ? (
              <StateSinStock onVerSimilares={() => navigate('/buscar')} />
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    agregarAlCarrito(producto, activeVariant?.id, 1);
                    navigate('/carrito');
                  }}
                  className="btn-pu btn-pu-primary w-full"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Añadir al carrito</span>
                </button>

                {producto.bookingTarget && (
                  <button
                    type="button"
                    onClick={() =>
                      bridge.onReserveBookingTarget(producto.bookingTarget!)
                    }
                    className="btn-pu btn-pu-ghost w-full"
                  >
                    <Ticket className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    <span>Reserva directa con entrada #PRN</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Ficha del vendedor / local */}
          {local && (
            <div className="vinculo-panel-surface rounded-3xl p-6 space-y-3">
              <p className="eyebrow">Vendedor / Local</p>
              <div className="flex items-center justify-between gap-3">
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
                    <h3
                      className="font-display text-lg font-bold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {local.nombre}
                    </h3>
                    <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {local.ciudad} · ★ {local.valoracion}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/local/${local.slug}`)}
                  className="btn-pu btn-pu-ghost btn-pu-sm shrink-0"
                >
                  <Store className="w-4 h-4" />
                  <span>Ver local</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      </>
      )}
      </ViewStateWrapper>
    </div>
  );
}
