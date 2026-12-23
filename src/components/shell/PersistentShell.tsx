import { type FormEvent, type ReactNode, useState } from 'react';
import {
  Bell,
  MessageSquare,
  Moon,
  Search,
  ShoppingCart,
  Store,
  Sun,
  User,
  X,
} from 'lucide-react';
import { GEO_CATEGORIES } from '../../data/geoLocalCatalog';
import { AppLink, useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';
import { PranaLogo } from '../brand/PranaLogo';
import { DevStateSwitcher } from '../dev/DevStateSwitcher';
import { HeaderMapTrigger } from '../map/HeaderMapTrigger';

export function PersistentShell({ children }: { children: ReactNode }) {
  const { route, navigate } = useAppRouter();
  const {
    usuario,
    filtroMapa,
    setFiltroMapa,
    resetFiltroMapa,
    totalItemsCarrito,
    authModalOpen,
    setAuthModalOpen,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    bannerToast,
    clearBannerToast,
    bridge,
  } = useMarketplaceState();

  const [globalQuery, setGlobalQuery] = useState(filtroMapa.busqueda);

  const handleGlobalSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = globalQuery.trim();
    setFiltroMapa({ busqueda: cleaned });
    navigate(cleaned ? `/buscar?q=${encodeURIComponent(cleaned)}` : '/buscar');
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* 1. HEADER PERSISTENTE */}
      <header className="site-header">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3 sm:gap-4">
          {/* Logo prana */}
          <AppLink
            to="/"
            onClick={() => resetFiltroMapa()}
            aria-label="prana — Inicio"
            className="inline-flex items-center shrink-0 no-underline transition-opacity hover:opacity-90"
          >
            <PranaLogo theme={bridge.theme} className="h-8 sm:h-9 w-auto object-contain" />
          </AppLink>

          {/* Buscador global */}
          <form
            onSubmit={handleGlobalSearch}
            className="hidden md:flex flex-1 max-w-md items-center gap-2 rounded-2xl px-3.5 py-2"
            style={{ background: 'var(--bg-input)' }}
          >
            <Search
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--accent)' }}
            />
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Buscar productos, locales o categorías..."
              aria-label="Buscador global del marketplace"
              className="w-full bg-transparent border-0 text-sm focus:outline-none p-0"
              style={{ color: 'var(--text-primary)' }}
            />
          </form>

          {/* Disparador de mapa / ubicación en el header */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <HeaderMapTrigger />

            {/* Vendedor / Local shortcut */}
            <button
              type="button"
              onClick={() =>
                navigate(
                  usuario?.rol === 'vendedor'
                    ? '/vender/productos'
                    : '/vender/onboarding'
                )
              }
              title="Panel de local / vendedor"
              className="hidden lg:inline-flex btn-pu btn-pu-ghost btn-pu-sm !px-3 !py-2 !text-xs"
            >
              <Store className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              <span>Locales</span>
            </button>

            {/* Mensajes / notificaciones */}
            <button
              type="button"
              onClick={() => navigate('/mensajes')}
              aria-label="Mensajes y notificaciones"
              title="Mensajes y notificaciones"
              className="header-icon-btn relative"
            >
              <MessageSquare size={16} />
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full absolute top-2.5 right-2.5"
                style={{ background: 'var(--accent)' }}
              />
            </button>

            {/* Carrito */}
            <button
              type="button"
              onClick={() => navigate('/carrito')}
              aria-label="Carrito de compras"
              title="Carrito"
              className="header-icon-btn relative"
            >
              <ShoppingCart size={16} />
              {totalItemsCarrito > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums"
                  style={{
                    background: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-fg)',
                  }}
                >
                  {totalItemsCarrito}
                </span>
              )}
            </button>

            {/* Tema */}
            <button
              type="button"
              onClick={bridge.onToggleTheme}
              aria-label={
                bridge.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
              }
              className="header-icon-btn"
            >
              {bridge.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Acceso / Cuenta */}
            <button
              type="button"
              onClick={() => {
                if (usuario) {
                  navigate('/cuenta');
                } else {
                  setAuthModalOpen(true);
                }
              }}
              className="btn-pu btn-pu-primary btn-pu-sm !px-3.5 !py-2"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {usuario ? usuario.nombre.split(' ')[0] : 'Entrar'}
              </span>
            </button>
          </div>
        </div>

        {/* Barra secundaria compacta para móvil (buscador + rutas rápidas) */}
        <div className="md:hidden px-4 pb-3 flex items-center gap-2">
          <form
            onSubmit={handleGlobalSearch}
            className="flex-1 flex items-center gap-2 rounded-2xl px-3.5 py-2"
            style={{ background: 'var(--bg-input)' }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Buscar..."
              className="w-full bg-transparent border-0 text-sm focus:outline-none p-0"
              style={{ color: 'var(--text-primary)' }}
            />
          </form>
          <button
            type="button"
            onClick={() => navigate('/buscar')}
            className="btn-pu btn-pu-ghost btn-pu-sm !px-3 !py-2 !text-xs"
          >
            Explorar
          </button>
        </div>
      </header>

      {/* Navegación principal del marketplace (oculta en vista full-width de mapa) */}
      {route.name !== 'mapa' && (
        <nav
          aria-label="Navegación del marketplace"
          className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs"
        >
          {[
            { to: '/', label: 'Inicio' },
            { to: '/buscar', label: 'Explorar catálogo' },
            { to: '/pedidos', label: 'Mis pedidos' },
            { to: '/cuenta', label: 'Mi cuenta' },
          ].map((item) => {
            const active = route.pathname === item.to;
            return (
              <AppLink
                key={item.to}
                to={item.to}
                className={`nav-link-pu text-xs ${active ? 'active' : ''}`}
              >
                {item.label}
              </AppLink>
            );
          })}
        </nav>
      )}

      {/* CONTENIDO DE RUTA ACTIVA */}
      <main className="flex-1 w-full">{children}</main>

      {/* 2. FOOTER PERSISTENTE (oculto en /mapa para aprovechar 100% del viewport) */}
      {route.name !== 'mapa' && (
        <footer className="backdrop-blur-md mt-16" style={{ background: 'var(--bg-header)' }}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3 col-span-2 md:col-span-1">
            <PranaLogo theme={bridge.theme} className="h-7 w-auto object-contain" />
            <p style={{ color: 'var(--text-secondary)' }}>
              Marketplace geo-local de prana conectado con reservas, carrito por local y mapa interactivo.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Marketplace y Locales
            </p>
            <div className="flex flex-col gap-1.5">
              <AppLink to="/" className="nav-link-pu w-fit text-xs">
                Inicio Marketplace
              </AppLink>
              <AppLink to="/buscar" className="nav-link-pu w-fit text-xs">
                Catálogo completo
              </AppLink>
              <AppLink to="/mapa" className="nav-link-pu w-fit text-xs">
                Locales cercanos en el mapa
              </AppLink>
              <AppLink to="/vender/onboarding" className="nav-link-pu w-fit text-xs">
                Suma tu local
              </AppLink>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Soporte y Cuenta
            </p>
            <div className="flex flex-col gap-1.5">
              <AppLink to="/ayuda" className="nav-link-pu w-fit text-xs">
                Centro de ayuda
              </AppLink>
              <AppLink to="/mensajes" className="nav-link-pu w-fit text-xs">
                Mensajes y soporte
              </AppLink>
              <AppLink to="/pedidos" className="nav-link-pu w-fit text-xs">
                Seguimiento de pedidos
              </AppLink>
              <AppLink to="/cuenta" className="nav-link-pu w-fit text-xs">
                Mi cuenta
              </AppLink>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Legal
            </p>
            <div className="flex flex-col gap-1.5">
              <AppLink to="/legal/terminos" className="nav-link-pu w-fit text-xs">
                Términos y condiciones
              </AppLink>
              <AppLink to="/legal/privacidad" className="nav-link-pu w-fit text-xs">
                Política de privacidad
              </AppLink>
              <AppLink to="/legal/cookies" className="nav-link-pu w-fit text-xs">
                Cookies
              </AppLink>
              <AppLink to="/legal/aviso-no-terapia" className="nav-link-pu w-fit text-xs">
                Aviso de no terapia
              </AppLink>
            </div>
          </div>
        </div>
      </footer>
      )}

      {/* 3. CONTENEDORES TRANSVERSALES */}

      {/* 3A. Toast / Banner de estados */}
      {bannerToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 vinculo-panel-surface rounded-2xl px-5 py-3.5 text-sm shadow-2xl flex items-center gap-3 max-w-md"
        >
          <Bell className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <span className="flex-1" style={{ color: 'var(--text-primary)' }}>
            {bannerToast.mensaje}
          </span>
          <button
            type="button"
            onClick={clearBannerToast}
            className="text-xs font-semibold bg-transparent border-0 cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Cerrar
          </button>
        </div>
      )}

      {/* 3B. Modal de Auth */}
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Acceso rápido"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
        >
          <div className="vinculo-panel-surface rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Acceso a cuenta</p>
                <h3
                  className="mt-1 font-display text-2xl font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Entra o crea tu cuenta
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                aria-label="Cerrar modal de acceso"
                className="header-icon-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={bridge.authBusy}
                onClick={async () => {
                  await bridge.onGoogleSignIn();
                  setAuthModalOpen(false);
                }}
                className="btn-pu btn-pu-primary w-full"
              >
                {bridge.authBusy ? 'Conectando...' : 'Continuar con Google'}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalOpen(false);
                    navigate('/login');
                  }}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalOpen(false);
                    navigate('/registro');
                  }}
                  className="btn-pu btn-pu-ghost btn-pu-sm"
                >
                  Crear cuenta
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(false);
                  navigate('/recuperar');
                }}
                className="bg-transparent border-0 cursor-pointer underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                Recuperar contraseña
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(false);
                  navigate('/verificacion');
                }}
                className="bg-transparent border-0 cursor-pointer underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                Verificar cuenta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3C. Drawer de Filtros Móviles */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtros móviles"
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
        >
          <div className="vinculo-panel-surface w-full max-w-sm h-full p-6 flex flex-col justify-between gap-6 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3
                  className="font-display text-xl font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Filtros del catálogo
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="header-icon-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="eyebrow">Categoría</p>
                <div className="flex flex-wrap gap-1.5">
                  {GEO_CATEGORIES.map((cat) => {
                    const active = filtroMapa.categoria === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => setFiltroMapa({ categoria: cat.slug })}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold border-0 cursor-pointer"
                        style={{
                          background: active
                            ? 'var(--btn-primary-bg)'
                            : 'var(--bg-surface-alt)',
                          color: active
                            ? 'var(--btn-primary-fg)'
                            : 'var(--text-primary)',
                        }}
                      >
                        {cat.nombre}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="eyebrow">Distancia máxima</p>
                <select
                  value={filtroMapa.radioKm}
                  onChange={(e) => setFiltroMapa({ radioKm: Number(e.target.value) })}
                  className="w-full rounded-2xl px-4 py-2.5 text-sm border-0"
                  style={{
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value={5}>5 km</option>
                  <option value={15}>15 km</option>
                  <option value={35}>35 km</option>
                  <option value={50}>50 km</option>
                  <option value={0}>Toda España</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={filtroMapa.soloConEnvio}
                  onChange={(e) => setFiltroMapa({ soloConEnvio: e.target.checked })}
                />
                <span>Solo con envío local disponible</span>
              </label>

              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={filtroMapa.soloConRecogida}
                  onChange={(e) => setFiltroMapa({ soloConRecogida: e.target.checked })}
                />
                <span>Solo recogida en local</span>
              </label>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  resetFiltroMapa();
                  setMobileFiltersOpen(false);
                }}
                className="btn-pu btn-pu-ghost flex-1"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-pu btn-pu-primary flex-1"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}

      {import.meta.env.DEV && <DevStateSwitcher />}
    </div>
  );
}
