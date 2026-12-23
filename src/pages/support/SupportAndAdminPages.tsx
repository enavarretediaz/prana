import { type FormEvent, useState } from 'react';
import {
  AlertTriangle,
  HelpCircle,
  MessageSquare,
  Send,
  Shield,
} from 'lucide-react';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';

export function MessagesPage() {
  const { showBannerToast } = useMarketplaceState();
  const [threads, setThreads] = useState([
    {
      id: 'm1',
      remitente: 'Espacio Elena Vidal · Madrid',
      asunto: 'Confirmación de horario presencial',
      ultimo: 'Te esperamos 10 minutos antes en la sala de Alcalá.',
      fecha: 'Hoy · 11:20',
    },
    {
      id: 'm2',
      remitente: 'Soporte prana',
      asunto: 'Recordatorio de pedido #PRN-482190',
      ultimo: 'Tu ticket está listo para presentar en recepción.',
      fecha: 'Ayer · 18:45',
    },
  ]);
  const [draft, setDraft] = useState('');

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setThreads((prev) => [
      {
        id: `m_${Date.now()}`,
        remitente: 'Tú → Soporte / Local',
        asunto: 'Nuevo mensaje',
        ultimo: draft.trim(),
        fecha: 'Ahora',
      },
      ...prev,
    ]);
    setDraft('');
    showBannerToast('success', 'Mensaje enviado.');
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="eyebrow">Bandeja de mensajes</p>
        <h1 className="font-display text-3xl font-bold">Mensajes y notificaciones</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          {threads.map((t) => (
            <div key={t.id} className="vinculo-panel-surface rounded-3xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <strong style={{ color: 'var(--text-accent-em)' }}>{t.remitente}</strong>
                <span style={{ color: 'var(--text-secondary)' }}>{t.fecha}</span>
              </div>
              <p className="font-display text-base font-bold">{t.asunto}</p>
              <p className="text-xs" style={{ color: 'var(--text-body)' }}>
                {t.ultimo}
              </p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSend}
          className="lg:col-span-5 vinculo-panel-surface rounded-3xl p-6 space-y-4 h-fit"
        >
          <p className="eyebrow flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            Escribir mensaje rápido
          </p>
          <textarea
            rows={4}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Escribe una consulta para un local o para soporte..."
            className="w-full rounded-2xl px-4 py-3 text-sm border-0"
            style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
          />
          <button type="submit" className="btn-pu btn-pu-primary btn-pu-sm w-full">
            <Send className="w-3.5 h-3.5" />
            <span>Enviar mensaje</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function HelpPage() {
  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <HelpCircle className="w-6 h-6" style={{ color: 'var(--accent)' }} />
        <div>
          <p className="eyebrow">Soporte</p>
          <h1 className="font-display text-3xl font-bold">Centro de ayuda</h1>
        </div>
      </div>

      <div className="space-y-4">
        {[
          {
            q: '¿Cómo funciona la cobertura por ubicación y radio en el mapa?',
            a: 'Desde el selector del header puedes activar tu ubicación GPS o elegir ciudad manualmente. El radio filtra locales cercanos y ajusta el catálogo sin recargar la página.',
          },
          {
            q: '¿Por qué mi carrito se agrupa por local?',
            a: 'Cada local gestiona sus propias franjas de recogida, envío local y stock. En el checkout puedes elegir la modalidad para cada tienda.',
          },
          {
            q: '¿Cómo abro una disputa o devolución de pedido?',
            a: 'En tu historial de pedidos puedes abrir una solicitud directa sobre cualquier compra para que intervenga soporte.',
          },
        ].map((faq) => (
          <div key={faq.q} className="vinculo-panel-surface rounded-3xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold">{faq.q}</h2>
            <p className="text-sm" style={{ color: 'var(--text-body)' }}>
              {faq.a}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LegalDocPage({ doc }: { doc: string }) {
  const titles: Record<string, string> = {
    terminos: 'Términos y condiciones del marketplace',
    privacidad: 'Política de privacidad y protección de datos',
    cookies: 'Política de cookies',
    'aviso-no-terapia': 'Aviso legal de no terapia',
  };

  return (
    <div className="max-w-[860px] mx-auto px-4 sm:px-6 py-10">
      <div className="vinculo-panel-surface rounded-3xl p-7 sm:p-10 space-y-4">
        <p className="eyebrow">Documentación legal</p>
        <h1 className="font-display text-3xl font-bold">
          {titles[doc] || `Documento legal: ${doc}`}
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
          prana opera como plataforma intermediaria geo-local entre compradores y locales o
          facilitadores independientes. La información de ubicación se utiliza únicamente para
          calcular distancias y cobertura de entrega o recogida.
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
          Las sesiones holísticas, constelaciones y prácticas publicadas no sustituyen
          diagnóstico ni tratamiento médico o psicológico profesional.
        </p>
      </div>
    </div>
  );
}

export function AdminPanelPage() {
  const { navigate } = useAppRouter();
  const { usuario, locales, pedidos } = useMarketplaceState();
  const [tab, setTab] = useState<'moderacion' | 'locales' | 'comisiones' | 'disputas'>(
    'moderacion'
  );

  if (usuario?.rol !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="vinculo-panel-surface rounded-3xl p-8 text-center space-y-4">
          <Shield className="w-7 h-7 mx-auto" style={{ color: 'var(--accent)' }} />
          <p className="eyebrow">Acceso restringido</p>
          <h1 className="font-display text-2xl font-bold">
            Solo disponible para administradores
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Esta sección no forma parte de la navegación pública y requiere permisos de administración.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            Volver al marketplace
          </button>
        </div>
      </div>
    );
  }

  const disputas = pedidos.filter((p) => p.estado === 'disputa');

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6" style={{ color: 'var(--accent)' }} />
        <div>
          <p className="eyebrow">Control de plataforma</p>
          <h1 className="font-display text-3xl font-bold">Consola de administración</h1>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'moderacion', label: 'Moderación' },
            { id: 'locales', label: `Locales (${locales.length})` },
            { id: 'comisiones', label: 'Comisiones' },
            { id: 'disputas', label: `Disputas (${disputas.length})` },
          ] as const
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="btn-pu btn-pu-sm"
              style={{
                background: active ? 'var(--btn-primary-bg)' : 'var(--bg-surface)',
                color: active ? 'var(--btn-primary-fg)' : 'var(--text-primary)',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="vinculo-panel-surface rounded-3xl p-6 space-y-4">
        {tab === 'moderacion' && (
          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold">Cola de moderación</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              No hay anuncios reportados pendientes de revisión manual.
            </p>
          </div>
        )}

        {tab === 'locales' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold">Locales activos en red</h2>
            {locales.map((l) => (
              <div
                key={l.id}
                className="rounded-2xl p-4 flex flex-wrap justify-between gap-2 text-xs"
                style={{ background: 'var(--bg-surface-alt)' }}
              >
                <strong>
                  {l.nombre} ({l.ciudad})
                </strong>
                <span>
                  Radio {l.radioCoberturaKm} km · {l.verificado ? 'Verificado' : 'Estándar'}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === 'comisiones' && (
          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold">Esquema de comisiones</h2>
            <p className="text-sm" style={{ color: 'var(--text-body)' }}>
              Plan Local / Vendedor fijo: 29 €/mes · 0% comisión variable por entrada o pedido.
            </p>
          </div>
        )}

        {tab === 'disputas' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" style={{ color: 'var(--warning-text)' }} />
              Disputas y devoluciones abiertas
            </h2>
            {disputas.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                No hay disputas abiertas en este momento.
              </p>
            ) : (
              disputas.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl p-4 text-xs space-y-1"
                  style={{ background: 'var(--bg-surface-alt)' }}
                >
                  <strong>
                    {d.codigo} · {d.localNombre} ({d.totalEur} €)
                  </strong>
                  <p style={{ color: 'var(--text-secondary)' }}>{d.notaDisputa}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
