import { type FormEvent, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  KeyRound,
  LogOut,
  MapPin,
  Settings,
  User,
} from 'lucide-react';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';

export function LoginPage() {
  const { navigate } = useAppRouter();
  const { bridge, showBannerToast } = useMarketplaceState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await bridge.onGoogleSignIn();
    showBannerToast('success', 'Sesión iniciada.');
    navigate('/cuenta');
  };

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-6">
        <div>
          <p className="eyebrow">Acceso</p>
          <h1 className="mt-1 font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Iniciar sesión
          </h1>
        </div>

        <button
          type="button"
          onClick={async () => {
            await bridge.onGoogleSignIn();
            navigate('/cuenta');
          }}
          disabled={bridge.authBusy}
          className="btn-pu btn-pu-primary w-full"
        >
          {bridge.authBusy ? 'Conectando...' : 'Continuar con Google'}
        </button>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electrónico"
            className="w-full rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            className="w-full rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <button type="submit" className="btn-pu btn-pu-ghost w-full">
            Entrar con correo
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => navigate('/registro')}
            className="bg-transparent border-0 cursor-pointer underline"
            style={{ color: 'var(--text-accent-em)' }}
          >
            Crear cuenta
          </button>
          <button
            type="button"
            onClick={() => navigate('/recuperar')}
            className="bg-transparent border-0 cursor-pointer underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            Recuperar contraseña
          </button>
        </div>
      </div>
    </section>
  );
}

export function RegisterPage() {
  const { navigate } = useAppRouter();
  const { bridge, showBannerToast } = useMarketplaceState();
  const [nombre, setNombre] = useState('');
  const [ciudad, setCiudad] = useState('Madrid');
  const [rol, setRol] = useState<'comprador' | 'vendedor'>('comprador');

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    await bridge.onGoogleSignIn();
    showBannerToast('success', 'Registro iniciado. Revisa la verificación de cuenta.');
    navigate('/verificacion');
  };

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-6">
        <div>
          <p className="eyebrow">Registro</p>
          <h1 className="mt-1 font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Crear cuenta en prana
          </h1>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre o nombre del local"
            className="w-full rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <input
            type="text"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
            placeholder="Ciudad principal"
            className="w-full rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <select
            value={rol}
            onChange={(e) => setRol(e.target.value as 'comprador' | 'vendedor')}
            className="w-full rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          >
            <option value="comprador">Comprador en marketplace</option>
            <option value="vendedor">Local / Vendedor</option>
          </select>

          <button type="submit" className="btn-pu btn-pu-primary w-full">
            Continuar y verificar
          </button>
        </form>

        <button
          type="button"
          onClick={() => navigate('/login')}
          className="text-xs bg-transparent border-0 cursor-pointer underline"
          style={{ color: 'var(--text-secondary)' }}
        >
          Ya tengo cuenta
        </button>
      </div>
    </section>
  );
}

export function RecoverPasswordPage() {
  const { navigate } = useAppRouter();
  const { showBannerToast } = useMarketplaceState();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-5">
        <div className="flex items-center gap-3">
          <KeyRound className="w-5 h-5" style={{ color: 'var(--accent)' }} />
          <div>
            <p className="eyebrow">Recuperación de acceso</p>
            <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Recuperar acceso
            </h1>
          </div>
        </div>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Tu correo registrado"
          className="w-full rounded-2xl px-4 py-3 text-sm border-0"
          style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
        />

        <button
          type="button"
          onClick={() => {
            setSent(true);
            showBannerToast('info', 'Enlace de recuperación enviado.');
          }}
          className="btn-pu btn-pu-primary w-full"
        >
          {sent ? 'Enlace enviado' : 'Enviar instrucciones'}
        </button>

        <button
          type="button"
          onClick={() => navigate('/login')}
          className="btn-pu btn-pu-ghost btn-pu-sm w-full"
        >
          Volver al inicio de sesión
        </button>
      </div>
    </section>
  );
}

export function VerificationPage() {
  const { navigate } = useAppRouter();
  const { showBannerToast } = useMarketplaceState();
  const [code, setCode] = useState('');

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-9 space-y-5">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--accent)' }} />
          <div>
            <p className="eyebrow">Verificación</p>
            <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Verificar cuenta
            </h1>
          </div>
        </div>

        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Introduce el código de 6 dígitos enviado a tu correo o confirma tu identidad.
        </p>

        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Código de verificación (ej. 482910)"
          className="w-full rounded-2xl px-4 py-3 text-sm border-0"
          style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
        />

        <button
          type="button"
          onClick={() => {
            showBannerToast('success', 'Cuenta verificada.');
            navigate('/cuenta');
          }}
          className="btn-pu btn-pu-primary w-full"
        >
          Confirmar verificación
        </button>
      </div>
    </section>
  );
}

export function AccountPage() {
  const { navigate } = useAppRouter();
  const { usuario, ubicacion, pedidos, bridge, showBannerToast } = useMarketplaceState();
  const [activeTab, setActiveTab] = useState<
    'perfil' | 'direcciones' | 'ajustes' | 'notificaciones'
  >('perfil');
  const [displayName, setDisplayName] = useState(
    usuario?.nombre || 'Invitado en prana'
  );
  const [city, setCity] = useState(usuario?.ciudad || ubicacion.ciudad);
  const [notifPedidos, setNotifPedidos] = useState(true);
  const [notifCercanos, setNotifCercanos] = useState(true);

  if (!usuario) {
    return (
      <section className="max-w-xl mx-auto px-4 py-14">
        <div className="vinculo-panel-surface rounded-3xl p-8 text-center space-y-4">
          <p className="eyebrow">Área privada</p>
          <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Inicia sesión para gestionar tu perfil
          </h1>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn-pu btn-pu-primary btn-pu-sm"
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => navigate('/registro')}
              className="btn-pu btn-pu-ghost btn-pu-sm"
            >
              Crear cuenta
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Área privada</p>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Hola, {usuario.nombre}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/vender/productos')}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            Ir a panel de local
          </button>
          <button
            type="button"
            onClick={async () => {
              await bridge.onSignOut();
              navigate('/');
            }}
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'perfil', label: 'Perfil', icon: User },
          { id: 'direcciones', label: 'Direcciones', icon: MapPin },
          { id: 'ajustes', label: 'Ajustes', icon: Settings },
          { id: 'notificaciones', label: 'Notificaciones', icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(
                  tab.id as 'perfil' | 'direcciones' | 'ajustes' | 'notificaciones'
                )
              }
              className="btn-pu btn-pu-sm"
              style={{
                background: active ? 'var(--btn-primary-bg)' : 'var(--bg-surface)',
                color: active ? 'var(--btn-primary-fg)' : 'var(--text-primary)',
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="vinculo-panel-surface rounded-3xl p-6 sm:p-8 space-y-5">
        {activeTab === 'perfil' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Nombre visible
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-2xl px-4 py-3 text-sm border-0"
                style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Ciudad principal
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-2xl px-4 py-3 text-sm border-0"
                style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-between pt-2">
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Pedidos registrados: {pedidos.length} · Rol: {usuario.rol}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await bridge.onUpdateProfile({
                    displayName,
                    role: usuario.rol === 'vendedor' ? 'vendedor' : 'comprador',
                    city,
                    bio: '',
                  });
                  showBannerToast('success', 'Perfil actualizado.');
                }}
                className="btn-pu btn-pu-primary btn-pu-sm"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        )}

        {activeTab === 'direcciones' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Direcciones de entrega y zonas habituales
            </h2>
            {usuario.direcciones.map((dir) => (
              <div
                key={dir.id}
                className="rounded-2xl p-4 flex items-center justify-between gap-4"
                style={{ background: 'var(--bg-surface-alt)' }}
              >
                <div>
                  <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {dir.etiqueta} · {dir.ciudad}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {dir.calle}, CP {dir.codigoPostal}
                  </p>
                </div>
                {dir.predeterminada && (
                  <span className="eyebrow">Predeterminada</span>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'ajustes' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Ajustes de cuenta y apariencia
            </h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={bridge.onToggleTheme}
                className="btn-pu btn-pu-ghost btn-pu-sm"
              >
                Alternar tema ({bridge.theme})
              </button>
              <button
                type="button"
                onClick={() => navigate('/pedidos')}
                className="btn-pu btn-pu-ghost btn-pu-sm"
              >
                Ver historial de pedidos
              </button>
            </div>
          </div>
        )}

        {activeTab === 'notificaciones' && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Preferencias de notificaciones
            </h2>
            <label className="flex items-center gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifPedidos}
                onChange={(e) => setNotifPedidos(e.target.checked)}
              />
              <span>Estado de pedidos y confirmaciones</span>
            </label>
            <label className="flex items-center gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifCercanos}
                onChange={(e) => setNotifCercanos(e.target.checked)}
              />
              <span>Novedades de locales cercanos en mi radio activo</span>
            </label>
          </div>
        )}
      </div>
    </section>
  );
}
