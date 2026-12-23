import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { StateEmpty } from '../../components/states/ScreenStates';
import {
  ViewStateWrapper,
  resolveViewStatus,
} from '../../components/states/ViewStateWrapper';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';
import type { ModalidadEntrega } from '../../types/geoMarketplace';

export function CartPage() {
  const { navigate } = useAppRouter();
  const {
    carritoPorLocal,
    totalCarritoEur,
    actualizarCantidadCarrito,
    quitarDelCarrito,
    vaciarLocalCarrito,
    viewStatusOverride,
    setViewStatusOverride,
  } = useMarketplaceState();

  const status = resolveViewStatus({
    isEmpty: carritoPorLocal.length === 0,
    override: viewStatusOverride,
  });

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="eyebrow">Carrito de compra</p>
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Tu carrito agrupado por local
        </h1>
      </div>

      <ViewStateWrapper
        status={status}
        skeletonCount={3}
        onRetry={() => setViewStatusOverride(null)}
        emptyTitle="Tu carrito está vacío"
        emptyDescription="Añade productos o sesiones desde cualquier local o convocatoria del marketplace."
        emptyCtaLabel="Explorar marketplace"
        onResetEmpty={() => {
          setViewStatusOverride(null);
          navigate('/buscar');
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 space-y-5">
            {carritoPorLocal.map((grupo) => (
              <div
                key={grupo.localId}
                className="vinculo-panel-surface rounded-3xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/local/${grupo.localSlug}`)}
                    className="inline-flex items-center gap-2 bg-transparent border-0 p-0 cursor-pointer hover:underline"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Store className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    <span className="font-display text-lg font-bold">
                      {grupo.localNombre} · {grupo.ciudad}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => vaciarLocalCarrito(grupo.localId)}
                    className="text-xs bg-transparent border-0 cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Vaciar local
                  </button>
                </div>

                <div className="space-y-3">
                  {grupo.items.map((item) => (
                    <div
                      key={`${item.productoId}-${item.varianteId || 'base'}`}
                      className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      style={{ background: 'var(--bg-surface-alt)' }}
                    >
                      <div className="min-w-0">
                        <p
                          onClick={() => navigate(`/producto/${item.productoSlug}`)}
                          className="font-display text-base font-bold cursor-pointer hover:underline"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.titulo}
                        </p>
                        {item.varianteNombre && (
                          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {item.varianteNombre}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              actualizarCantidadCarrito(
                                grupo.localId,
                                item.productoId,
                                item.varianteId,
                                item.cantidad - 1
                              )
                            }
                            className="header-icon-btn !w-8 !h-8"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold tabular-nums w-6 text-center">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              actualizarCantidadCarrito(
                                grupo.localId,
                                item.productoId,
                                item.varianteId,
                                item.cantidad + 1
                              )
                            }
                            className="header-icon-btn !w-8 !h-8"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-display text-lg font-bold tabular-nums">
                          {item.precioUnitarioEur * item.cantidad} €
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            quitarDelCarrito(
                              grupo.localId,
                              item.productoId,
                              item.varianteId
                            )
                          }
                          className="header-icon-btn !w-8 !h-8"
                          aria-label="Quitar del carrito"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Subtotal {grupo.localNombre}
                  </span>
                  <strong className="font-display text-xl tabular-nums">
                    {grupo.subtotalEur} €
                  </strong>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 vinculo-panel-surface rounded-3xl p-6 space-y-4 sticky top-24">
            <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Resumen de compra
            </h2>
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>
                Locales en carrito
              </span>
              <strong>{carritoPorLocal.length}</strong>
            </div>
            <div className="flex justify-between text-base">
              <span>Total estimado</span>
              <strong className="font-display text-2xl tabular-nums">
                {totalCarritoEur} €
              </strong>
            </div>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-pu btn-pu-primary w-full"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Continuar al checkout</span>
            </button>
          </aside>
        </div>
      </ViewStateWrapper>
    </div>
  );
}

export function CheckoutPage() {
  const { navigate } = useAppRouter();
  const {
    carritoPorLocal,
    totalCarritoEur,
    usuario,
    confirmarCheckoutCarrito,
  } = useMarketplaceState();

  const [modalidadPorLocal, setModalidadPorLocal] = useState<
    Record<string, ModalidadEntrega>
  >({});
  const [franjaPorLocal, setFranjaPorLocal] = useState<Record<string, string>>({});
  const [direccionEntrega, setDireccionEntrega] = useState(
    usuario?.direcciones[0]?.calle || 'Calle de Alcalá 42, Madrid'
  );

  if (carritoPorLocal.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <StateEmpty
          titulo="No hay productos pendientes en checkout"
          ctaLabel="Volver al marketplace"
          onAction={() => navigate('/buscar')}
        />
      </div>
    );
  }

  const handleConfirm = () => {
    const orders = confirmarCheckoutCarrito({
      localIds: carritoPorLocal.map((g) => g.localId),
      modalidadPorLocal,
      franjaPorLocal,
      direccionEntrega,
    });
    const firstId = orders[0]?.id || 'ultimo';
    navigate(`/pedido/${firstId}/confirmacion`);
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="eyebrow">Finalizar compra</p>
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Envío local, recogida y franjas horarias
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 space-y-5">
          {carritoPorLocal.map((grupo) => {
            const modalidad =
              modalidadPorLocal[grupo.localId] ||
              (grupo.envioDisponible ? 'envio-local' : 'recogida');
            const franja =
              franjaPorLocal[grupo.localId] || 'Hoy · 17:00 – 19:00';
            return (
              <div
                key={grupo.localId}
                className="vinculo-panel-surface rounded-3xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold">
                    {grupo.localNombre}
                  </h2>
                  <span className="font-display text-lg font-bold tabular-nums">
                    {grupo.subtotalEur} €
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={!grupo.envioDisponible}
                    onClick={() =>
                      setModalidadPorLocal((prev) => ({
                        ...prev,
                        [grupo.localId]: 'envio-local',
                      }))
                    }
                    className="rounded-2xl p-4 text-left border-0 cursor-pointer disabled:opacity-45"
                    style={{
                      background:
                        modalidad === 'envio-local'
                          ? 'var(--accent-soft)'
                          : 'var(--bg-surface-alt)',
                    }}
                  >
                    <p className="text-xs font-bold flex items-center gap-1.5">
                      <Truck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                      Envío local en zona
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={!grupo.recogidaDisponible}
                    onClick={() =>
                      setModalidadPorLocal((prev) => ({
                        ...prev,
                        [grupo.localId]: 'recogida',
                      }))
                    }
                    className="rounded-2xl p-4 text-left border-0 cursor-pointer"
                    style={{
                      background:
                        modalidad === 'recogida'
                          ? 'var(--accent-soft)'
                          : 'var(--bg-surface-alt)',
                    }}
                  >
                    <p className="text-xs font-bold flex items-center gap-1.5">
                      <Store className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                      Recogida en local
                    </p>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Franja horaria disponible
                  </label>
                  <select
                    value={franja}
                    onChange={(e) =>
                      setFranjaPorLocal((prev) => ({
                        ...prev,
                        [grupo.localId]: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl px-4 py-3 text-sm border-0"
                    style={{
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="Hoy · 17:00 – 19:00">Hoy · 17:00 – 19:00</option>
                    <option value="Mañana · 10:00 – 13:00">Mañana · 10:00 – 13:00</option>
                    <option value="Mañana · 17:00 – 20:00">Mañana · 17:00 – 20:00</option>
                  </select>
                </div>
              </div>
            );
          })}

          <div className="vinculo-panel-surface rounded-3xl p-6 space-y-3">
            <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Dirección para envío local
            </label>
            <input
              type="text"
              value={direccionEntrega}
              onChange={(e) => setDireccionEntrega(e.target.value)}
              className="w-full rounded-2xl px-4 py-3 text-sm border-0"
              style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        <aside className="lg:col-span-4 vinculo-panel-surface rounded-3xl p-6 space-y-4 sticky top-24">
          <h2 className="font-display text-xl font-bold">Confirmar pago</h2>
          <div className="flex justify-between text-base">
            <span>Total a pagar</span>
            <strong className="font-display text-2xl tabular-nums">
              {totalCarritoEur} €
            </strong>
          </div>
          <button
            type="button"
            onClick={handleConfirm}
            className="btn-pu btn-pu-primary w-full"
          >
            <CreditCard className="w-4 h-4" />
            <span>Pagar y confirmar pedido</span>
          </button>
        </aside>
      </div>
    </div>
  );
}

export function OrderConfirmationPage({ orderId }: { orderId: string }) {
  const { navigate } = useAppRouter();
  const { pedidos } = useMarketplaceState();

  const pedido = pedidos.find((p) => p.id === orderId) || pedidos[0];

  return (
    <section className="max-w-xl mx-auto px-4 py-12">
      <div className="vinculo-panel-surface rounded-3xl p-8 space-y-5 text-center">
        <div
          className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <p className="eyebrow">Confirmación de pedido</p>
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Pedido confirmado
        </h1>
        {pedido && (
          <div
            className="rounded-2xl p-5 text-left space-y-2 text-xs"
            style={{ background: 'var(--bg-surface-alt)' }}
          >
            <div className="flex justify-between">
              <span>Código</span>
              <strong className="font-code">{pedido.codigo}</strong>
            </div>
            <div className="flex justify-between">
              <span>Local</span>
              <strong>{pedido.localNombre}</strong>
            </div>
            <div className="flex justify-between">
              <span>Franja</span>
              <strong>{pedido.franjaHoraria}</strong>
            </div>
            <div className="flex justify-between">
              <span>Total</span>
              <strong>{pedido.totalEur} €</strong>
            </div>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/pedidos')}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            Ver seguimiento de pedidos
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    </section>
  );
}

export function OrdersHistoryPage() {
  const { navigate } = useAppRouter();
  const {
    pedidos,
    registrarDisputaPedido,
    viewStatusOverride,
    setViewStatusOverride,
  } = useMarketplaceState();

  const status = resolveViewStatus({
    isEmpty: pedidos.length === 0,
    override: viewStatusOverride,
  });

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="eyebrow">Mis compras</p>
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Historial, seguimiento y devoluciones
        </h1>
      </div>

      <ViewStateWrapper
        status={status}
        skeletonCount={3}
        onRetry={() => setViewStatusOverride(null)}
        emptyTitle="Aún no tienes pedidos registrados"
        emptyCtaLabel="Explorar marketplace"
        onResetEmpty={() => {
          setViewStatusOverride(null);
          navigate('/buscar');
        }}
      >
        <div className="space-y-4">
          {pedidos.map((pedido) => (
            <article
              key={pedido.id}
              className="vinculo-panel-surface rounded-3xl p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">
                    {pedido.codigo} · {pedido.creadoEn}
                  </p>
                  <h3 className="font-display text-xl font-bold">
                    {pedido.localNombre}
                  </h3>
                </div>
                <span
                  className="px-3 py-1 rounded-xl text-xs font-semibold"
                  style={{
                    background: 'var(--accent-soft)',
                    color: 'var(--text-accent-em)',
                  }}
                >
                  {pedido.estado}
                </span>
              </div>

              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Modalidad: {pedido.modalidad} · Franja: {pedido.franjaHoraria} · Total:{' '}
                <strong>{pedido.totalEur} €</strong>
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate(`/pedido/${pedido.id}/confirmacion`)}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  Ver ficha de pedido
                </button>
                {pedido.estado !== 'disputa' && (
                  <button
                    type="button"
                    onClick={() =>
                      registrarDisputaPedido(
                        pedido.id,
                        'Solicitud de revisión o devolución abierta por el comprador.'
                      )
                    }
                    className="btn-pu btn-pu-ghost btn-pu-sm"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Abrir disputa / devolución</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </ViewStateWrapper>
    </div>
  );
}
