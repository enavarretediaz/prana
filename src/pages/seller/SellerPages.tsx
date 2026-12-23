import { type FormEvent, useState } from 'react';
import {
  Calendar,
  DollarSign,
  Edit3,
  Package,
  Plus,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { StateEmpty } from '../../components/states/ScreenStates';
import {
  ViewStateWrapper,
  resolveViewStatus,
} from '../../components/states/ViewStateWrapper';
import { AppLink, useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';
import type { OfferingCategory, OfferingModality } from '../../types/vinculo';

function SellerNav() {
  const { route } = useAppRouter();
  const tabs = [
    { to: '/vender/productos', label: 'Productos', icon: Package },
    { to: '/vender/productos/nuevo', label: 'Nuevo', icon: Plus },
    { to: '/vender/pedidos', label: 'Pedidos', icon: ShoppingBag },
    { to: '/vender/agenda', label: 'Agenda', icon: Calendar },
    { to: '/vender/finanzas', label: 'Finanzas', icon: DollarSign },
  ];

  return (
    <nav className="flex flex-wrap gap-2 pb-2">
      {tabs.map((t) => {
        const Icon = t.icon;
        const active = route.pathname === t.to;
        return (
          <AppLink
            key={t.to}
            to={t.to}
            className="btn-pu btn-pu-sm"
            style={{
              background: active ? 'var(--btn-primary-bg)' : 'var(--bg-surface)',
              color: active ? 'var(--btn-primary-fg)' : 'var(--text-primary)',
            }}
          >
            <Icon className="w-4 h-4" />
            <span>{t.label}</span>
          </AppLink>
        );
      })}
    </nav>
  );
}

export function SellerOnboardingPage() {
  const { navigate } = useAppRouter();
  const { bridge, showBannerToast, setAuthModalOpen } = useMarketplaceState();
  const [nombreLocal, setNombreLocal] = useState('');
  const [ciudad, setCiudad] = useState('Madrid');
  const [radioKm, setRadioKm] = useState(25);

  const handleActivate = async (e: FormEvent) => {
    e.preventDefault();
    if (!bridge.isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }
    await bridge.onActivateSellerPlan('Suscripción Local 29 €', false);
    showBannerToast('success', 'Alta de local completada.');
    navigate('/vender/productos');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-5">
        <div className="flex items-center gap-3">
          <Store className="w-6 h-6" style={{ color: 'var(--accent)' }} />
          <div>
            <p className="eyebrow">Alta de local</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Configura tu local y zona de cobertura
            </h1>
          </div>
        </div>

        <form onSubmit={handleActivate} className="space-y-4">
          <input
            type="text"
            required
            value={nombreLocal}
            onChange={(e) => setNombreLocal(e.target.value)}
            placeholder="Nombre comercial del local"
            className="w-full rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              placeholder="Ciudad base"
              className="w-full rounded-2xl px-4 py-3 text-sm border-0"
              style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
            />
            <input
              type="number"
              min={1}
              max={500}
              value={radioKm}
              onChange={(e) => setRadioKm(Number(e.target.value))}
              placeholder="Radio cobertura (km)"
              className="w-full rounded-2xl px-4 py-3 text-sm border-0"
              style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
            />
          </div>

          <button type="submit" className="btn-pu btn-pu-primary w-full">
            Activar local y publicar productos
          </button>
        </form>
      </div>
    </div>
  );
}

export function SellerProductsPage() {
  const { navigate } = useAppRouter();
  const { productos, usuario, viewStatusOverride, setViewStatusOverride } =
    useMarketplaceState();

  const mine = usuario
    ? productos.filter((p) => p.localId === usuario.id || p.localNombre === usuario.nombre)
    : productos.slice(0, 6);
  const displayList = mine.length > 0 ? mine : productos.slice(0, 6);

  const status = resolveViewStatus({
    isEmpty: displayList.length === 0,
    override: viewStatusOverride,
  });

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Panel vendedor</p>
          <h1 className="font-display text-3xl font-bold">
            Productos y convocatorias del local
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/vender/productos/nuevo')}
          className="btn-pu btn-pu-primary btn-pu-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo producto</span>
        </button>
      </div>

      <SellerNav />

      <ViewStateWrapper
        status={status}
        skeletonCount={3}
        onRetry={() => setViewStatusOverride(null)}
        emptyTitle="Tu local aún no tiene productos"
        emptyCtaLabel="Crear primer producto"
        onResetEmpty={() => {
          setViewStatusOverride(null);
          navigate('/vender/productos/nuevo');
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayList.map((prod) => (
            <div
              key={prod.id}
              className="vinculo-panel-surface rounded-3xl p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <p className="eyebrow">
                  {prod.ciudad} · Stock {prod.stock}
                </p>
                <h3 className="font-display text-lg font-bold line-clamp-2">
                  {prod.titulo}
                </h3>
                <p className="text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {prod.descripcion}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <strong className="font-display text-xl tabular-nums">
                  {prod.precioEur} €
                </strong>
                <button
                  type="button"
                  onClick={() => navigate(`/vender/productos/editar/${prod.id}`)}
                  className="btn-pu btn-pu-ghost btn-pu-sm !px-3 !py-1.5 !text-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </ViewStateWrapper>
    </div>
  );
}

export function SellerProductFormPage({ editId }: { editId?: string }) {
  const { navigate } = useAppRouter();
  const { productos, bridge, showBannerToast, setAuthModalOpen } = useMarketplaceState();
  const existing = editId ? productos.find((p) => p.id === editId) : undefined;

  const [titulo, setTitulo] = useState(existing?.titulo || '');
  const [categoria, setCategoria] = useState<OfferingCategory>('constelacion-1a1');
  const [modalidad, setModalidad] = useState<OfferingModality>(
    existing?.modalidad || 'Presencial'
  );
  const [ciudad, setCiudad] = useState(existing?.ciudad || 'Madrid');
  const [precioEur, setPrecioEur] = useState(existing?.precioEur || 65);
  const [stock, setStock] = useState(existing?.stock || 8);
  const [descripcion, setDescripcion] = useState(existing?.descripcion || '');
  const [horario, setHorario] = useState(
    existing?.horarioResumen || 'Jueves · 18:00'
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!bridge.isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await bridge.onCreateOffering({
        title: titulo,
        category: categoria,
        modality: modalidad,
        city: ciudad,
        durationMin: 60,
        priceEur: Number(precioEur) || 50,
        nextSlot: horario,
        description: descripcion,
        topic: 'Local y comunidad',
        tags: ['Evento presencial', 'Terapia holística'],
        declaredTraining: 'Local registrado en prana',
        spotsTotal: Number(stock) || 1,
      });
      showBannerToast(
        'success',
        editId ? 'Producto actualizado correctamente.' : 'Producto publicado en catálogo.'
      );
      navigate('/vender/productos');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <p className="eyebrow">
          {editId ? 'Edición de catálogo' : 'Nueva publicación'}
        </p>
        <h1 className="font-display text-3xl font-bold">
          {editId ? 'Editar producto / convocatoria' : 'Publicar producto con ubicación y stock'}
        </h1>
      </div>

      <SellerNav />

      <form
        onSubmit={handleSubmit}
        className="vinculo-panel-surface rounded-3xl p-6 sm:p-8 space-y-4"
      >
        <input
          type="text"
          required
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Título del producto o actividad"
          className="w-full rounded-2xl px-4 py-3 text-sm border-0"
          style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as OfferingCategory)}
            className="rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          >
            <option value="constelacion-1a1">Constelación 1:1</option>
            <option value="coaching">Coach 1:1</option>
            <option value="academia">Academia online</option>
            <option value="taller-grupal">Taller grupal</option>
            <option value="meditacion">Meditación guiada</option>
          </select>

          <select
            value={modalidad}
            onChange={(e) => setModalidad(e.target.value as OfferingModality)}
            className="rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          >
            <option value="Presencial">Presencial (en local / envío)</option>
            <option value="Híbrido">Híbrido</option>
            <option value="Online">Online</option>
          </select>

          <input
            type="text"
            required
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
            placeholder="Ubicación / Ciudad"
            className="rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="number"
            min={1}
            value={precioEur}
            onChange={(e) => setPrecioEur(Number(e.target.value))}
            placeholder="Precio (€)"
            className="rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            placeholder="Stock / plazas"
            className="rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <input
            type="text"
            value={horario}
            onChange={(e) => setHorario(e.target.value)}
            placeholder="Horario / disponibilidad"
            className="rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
        </div>

        <textarea
          rows={4}
          required
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Descripción breve (máx. 3 líneas destacadas en tarjeta)..."
          className="w-full rounded-2xl px-4 py-3 text-sm border-0"
          style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/vender/productos')}
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            {submitting ? 'Guardando...' : editId ? 'Guardar cambios' : 'Publicar'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function SellerOrdersPage() {
  const { pedidos, viewStatusOverride, setViewStatusOverride } =
    useMarketplaceState();

  const status = resolveViewStatus({
    isEmpty: pedidos.length === 0,
    override: viewStatusOverride,
  });

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="eyebrow">Panel vendedor</p>
        <h1 className="font-display text-3xl font-bold">Pedidos del local</h1>
      </div>

      <SellerNav />

      <ViewStateWrapper
        status={status}
        skeletonCount={3}
        onRetry={() => setViewStatusOverride(null)}
        emptyTitle="Sin pedidos entrantes todavía"
      >
        <div className="space-y-3">
          {pedidos.map((p) => (
            <div
              key={p.id}
              className="vinculo-panel-surface rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="eyebrow">
                  {p.codigo} · {p.modalidad}
                </p>
                <p className="font-display text-lg font-bold">{p.localNombre}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Franja: {p.franjaHoraria}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-bold tabular-nums">
                  {p.totalEur} €
                </p>
                <span className="text-xs" style={{ color: 'var(--text-accent-em)' }}>
                  {p.estado}
                </span>
              </div>
            </div>
          ))}
        </div>
      </ViewStateWrapper>
    </div>
  );
}

export function SellerAgendaPage() {
  const { bridge } = useMarketplaceState();

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="eyebrow">Panel vendedor</p>
        <h1 className="font-display text-3xl font-bold">Agenda y franjas del local</h1>
      </div>

      <SellerNav />

      <div className="vinculo-panel-surface rounded-3xl p-6 space-y-3">
        <p className="text-sm" style={{ color: 'var(--text-body)' }}>
          Reservas y entregas programadas ({bridge.providerBookings.length}).
        </p>
        {bridge.providerBookings.length === 0 ? (
          <StateEmpty titulo="No hay franjas reservadas en tu agenda hoy" />
        ) : (
          bridge.providerBookings.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl p-4 flex justify-between text-xs"
              style={{ background: 'var(--bg-surface-alt)' }}
            >
              <span>
                <strong>{b.targetTitle}</strong> · {b.clientName}
              </span>
              <span>{b.scheduledFor}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function SellerFinancesPage() {
  const { pedidos, bridge } = useMarketplaceState();
  const ingresosBrutos = pedidos.reduce((s, p) => s + p.totalEur, 0);

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="eyebrow">Panel vendedor</p>
        <h1 className="font-display text-3xl font-bold">Finanzas y liquidaciones</h1>
      </div>

      <SellerNav />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="vinculo-panel-surface rounded-3xl p-6 space-y-1">
          <p className="eyebrow">Volumen bruto</p>
          <p className="font-display text-3xl font-bold tabular-nums">
            {ingresosBrutos} €
          </p>
        </div>
        <div className="vinculo-panel-surface rounded-3xl p-6 space-y-1">
          <p className="eyebrow">Plan activo</p>
          <p className="font-display text-2xl font-bold">
            {bridge.subscription?.status === 'activa' ? 'Vendedor 29 €/mes' : 'Inactivo'}
          </p>
        </div>
        <div className="vinculo-panel-surface rounded-3xl p-6 space-y-1">
          <p className="eyebrow">Stripe Checkout</p>
          <p className="font-display text-2xl font-bold">
            {bridge.stripeConfigured ? 'Conectado' : 'Modo preview'}
          </p>
        </div>
      </div>
    </div>
  );
}
