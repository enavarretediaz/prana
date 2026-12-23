import { type FormEvent, useMemo, useState } from 'react';
import { Bell, CreditCard, Lock, Plus, Ticket, X } from 'lucide-react';
import type {
  BookingTarget,
  PaymentMethod,
  ReminderLead,
} from '../types/vinculo';

interface BookingModalProps {
  target: BookingTarget;
  defaultName: string;
  initialSchedule?: string;
  initialQuantity?: number;
  savedCards: PaymentMethod[];
  stripeConfigured: boolean;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onAddCard: (input: {
    brand: PaymentMethod['brand'];
    last4: string;
    expMonth: number;
    expYear: number;
    holderName: string;
    isDefault: boolean;
  }) => Promise<PaymentMethod>;
  onConfirm: (payload: {
    clientName: string;
    scheduledFor: string;
    intentionNote: string;
    quantity: number;
    paymentMethodLabel: string;
    reminderEnabled: boolean;
    reminderLead: ReminderLead;
    useStripeCheckout: boolean;
  }) => Promise<void>;
}

function detectCardBrand(digits: string): PaymentMethod['brand'] {
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Tarjeta';
}

export function BookingModal({
  target,
  defaultName,
  initialSchedule,
  initialQuantity,
  savedCards,
  stripeConfigured,
  submitting,
  error,
  onClose,
  onAddCard,
  onConfirm,
}: BookingModalProps) {
  const isOffering = target.kind === 'offering';
  const defaultSchedule =
    initialSchedule || (isOffering ? target.item.nextSlot : target.item.dateRange);
  const maxSpots = Math.max(
    1,
    Math.min(
      10,
      (target.item.spotsTotal ?? (isOffering ? 8 : 14)) -
        (target.item.spotsBooked ?? 0)
    )
  );

  const defaultCard = useMemo(
    () => savedCards.find((c) => c.isDefault) || savedCards[0] || null,
    [savedCards]
  );

  const [clientName, setClientName] = useState(defaultName);
  const [scheduledFor, setScheduledFor] = useState(defaultSchedule);
  const [quantity, setQuantity] = useState(
    Math.min(maxSpots, Math.max(1, initialQuantity ?? 1))
  );
  const [intentionNote, setIntentionNote] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderLead, setReminderLead] = useState<ReminderLead>('24h');

  const [selectedCardId, setSelectedCardId] = useState<string>(
    defaultCard?.id || (stripeConfigured ? 'stripe_checkout' : 'new_card')
  );
  const [rawCardNumber, setRawCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('09/28');
  const [cardHolder, setCardHolder] = useState(defaultName);
  const [localError, setLocalError] = useState<string | null>(null);

  const unitPrice = target.item.priceEur;
  const totalEur = unitPrice * quantity;

  const inputStyle = {
    background: 'var(--bg-input)',
    color: 'var(--text-primary)',
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = clientName.trim();
    const cleanSchedule = scheduledFor.trim();
    if (cleanName.length < 2) {
      setLocalError('Indica tu nombre completo para la entrada.');
      return;
    }
    if (cleanSchedule.length < 3) {
      setLocalError('Confirma la fecha o franja horaria.');
      return;
    }

    let paymentMethodLabel = 'Stripe Checkout';
    let useStripeCheckout = false;

    if (selectedCardId === 'stripe_checkout' && stripeConfigured) {
      useStripeCheckout = true;
      paymentMethodLabel = 'Stripe Checkout';
    } else if (selectedCardId === 'new_card') {
      const digits = rawCardNumber.replace(/\D/g, '');
      if (digits.length < 12 || digits.length > 19) {
        setLocalError('Introduce un número de tarjeta válido para guardarla.');
        return;
      }
      const [mmStr, yyStr] = cardExpiry.split('/');
      const expMonth = Number(mmStr);
      const expYearRaw = Number(yyStr);
      const expYear = expYearRaw < 100 ? 2000 + expYearRaw : expYearRaw;
      if (
        !Number.isFinite(expMonth) ||
        expMonth < 1 ||
        expMonth > 12 ||
        !Number.isFinite(expYear) ||
        expYear < 2025
      ) {
        setLocalError('Indica una caducidad válida en formato MM/AA.');
        return;
      }

      setLocalError(null);
      const brand = detectCardBrand(digits);
      const last4 = digits.slice(-4);
      const saved = await onAddCard({
        brand,
        last4,
        expMonth,
        expYear,
        holderName: cardHolder.trim() || cleanName,
        isDefault: savedCards.length === 0,
      });
      setRawCardNumber('');
      paymentMethodLabel = `${saved.brand} •••• ${saved.last4}`;
    } else {
      const chosen = savedCards.find((c) => c.id === selectedCardId) || defaultCard;
      if (!chosen) {
        setLocalError('Selecciona o añade una tarjeta para completar la compra.');
        return;
      }
      paymentMethodLabel = `${chosen.brand} •••• ${chosen.last4}`;
    }

    setLocalError(null);
    await onConfirm({
      clientName: cleanName,
      scheduledFor: cleanSchedule,
      intentionNote: intentionNote.trim(),
      quantity,
      paymentMethodLabel,
      reminderEnabled,
      reminderLead: reminderEnabled ? reminderLead : 'sin_recordatorio',
      useStripeCheckout,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="vinculo-panel-surface w-full max-w-xl rounded-3xl p-8 sm:p-10 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4 pb-2">
          <div>
            <p className="eyebrow mb-1">
              {isOffering ? 'Checkout · Entrada 1:1 / Taller' : 'Checkout · Entrada de Retiro'}
            </p>
            <h2
              id="booking-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-balance"
              style={{ color: 'var(--text-primary)' }}
            >
              {target.item.title}
            </h2>
            <p className="mt-1.5 text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {isOffering
                ? `${target.item.facilitatorName} · ${target.item.modality} · ${unitPrice} €/plaza`
                : `${target.item.organizerName} · ${target.item.location} · ${unitPrice} €/plaza`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="header-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="booking-client-name"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Nombre del asistente
              </label>
              <input
                id="booking-client-name"
                type="text"
                required
                maxLength={80}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                style={inputStyle}
                className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-quantity"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Entradas / plazas
              </label>
              <select
                id="booking-quantity"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                style={inputStyle}
                className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
              >
                {Array.from({ length: maxSpots }, (_, idx) => idx + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'entrada' : 'entradas'} ({n * unitPrice} €)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="booking-schedule"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Fecha del encuentro
              </label>
              <input
                id="booking-schedule"
                type="text"
                required
                maxLength={100}
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                style={inputStyle}
                className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-reminder"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Recordatorio en agenda
              </label>
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <select
                  id="booking-reminder"
                  value={reminderEnabled ? reminderLead : 'sin_recordatorio'}
                  onChange={(e) => {
                    const val = e.target.value as ReminderLead;
                    setReminderEnabled(val !== 'sin_recordatorio');
                    setReminderLead(val);
                  }}
                  style={inputStyle}
                  className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
                >
                  <option value="24h">Avisar 24 horas antes</option>
                  <option value="1h">Avisar 1 hora antes</option>
                  <option value="15m">Avisar 15 min antes</option>
                  <option value="sin_recordatorio">Sin recordatorio</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" />
                Método de pago
              </p>
              <span
                className="text-xs flex items-center gap-1"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Lock className="w-3 h-3" />
                {stripeConfigured ? 'Stripe activo' : 'Solo últimos 4 dígitos'}
              </span>
            </div>

            <div className="space-y-3">
              {stripeConfigured && (
                <label
                  className="flex items-center justify-between gap-3 rounded-2xl p-4 cursor-pointer transition-colors"
                  style={{
                    background:
                      selectedCardId === 'stripe_checkout'
                        ? 'var(--accent-soft)'
                        : 'var(--bg-input)',
                  }}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedCardId === 'stripe_checkout'}
                      onChange={() => setSelectedCardId('stripe_checkout')}
                    />
                    Pagar con Stripe Checkout
                  </span>
                  <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                    Pasarela
                  </span>
                </label>
              )}

              {savedCards.map((card) => (
                <label
                  key={card.id}
                  className="flex items-center justify-between gap-3 rounded-2xl p-4 cursor-pointer transition-colors"
                  style={{
                    background:
                      selectedCardId === card.id ? 'var(--accent-soft)' : 'var(--bg-input)',
                  }}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium font-code">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedCardId === card.id}
                      onChange={() => setSelectedCardId(card.id)}
                    />
                    {card.brand} •••• {card.last4}
                  </span>
                  <span className="font-code text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {String(card.expMonth).padStart(2, '0')}/{String(card.expYear).slice(-2)}
                  </span>
                </label>
              ))}

              <label
                className="flex items-center gap-2.5 rounded-2xl p-4 cursor-pointer text-sm font-medium transition-colors"
                style={{
                  background:
                    selectedCardId === 'new_card' ? 'var(--accent-soft)' : 'var(--bg-input)',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedCardId === 'new_card'}
                  onChange={() => setSelectedCardId('new_card')}
                />
                <Plus className="w-3.5 h-3.5" />
                Añadir nueva tarjeta
              </label>
            </div>

            {selectedCardId === 'new_card' && (
              <div
                className="rounded-2xl p-5 space-y-4"
                style={{ background: 'var(--bg-surface-alt)' }}
              >
                <div>
                  <label
                    htmlFor="new-card-number"
                    className="block text-xs font-medium mb-1"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Número de tarjeta
                  </label>
                  <input
                    id="new-card-number"
                    type="text"
                    inputMode="numeric"
                    maxLength={22}
                    value={rawCardNumber}
                    onChange={(e) => setRawCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    style={inputStyle}
                    className="w-full rounded-2xl border-0 px-4 py-3 text-sm font-code focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="new-card-exp"
                      className="block text-xs font-medium mb-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Caducidad (MM/AA)
                    </label>
                    <input
                      id="new-card-exp"
                      type="text"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="09/28"
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm font-code focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-card-holder"
                      className="block text-xs font-medium mb-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Titular
                    </label>
                    <input
                      id="new-card-holder"
                      type="text"
                      maxLength={80}
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      style={inputStyle}
                      className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-intention"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Nota breve para quien imparte (opcional)
            </label>
            <textarea
              id="booking-intention"
              rows={2}
              maxLength={320}
              value={intentionNote}
              onChange={(e) => setIntentionNote(e.target.value)}
              style={inputStyle}
              className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none"
              placeholder="Comparte brevemente el tema o preferencia."
            />
          </div>

          {(localError || error) && (
            <p className="text-sm" style={{ color: 'var(--error-text)' }} role="alert">
              {localError || error}
            </p>
          )}

          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
            style={{ background: 'var(--bg-surface-alt)' }}
          >
            <div>
              <p className="eyebrow">Total a pagar</p>
              <p
                className="font-display text-3xl font-semibold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {totalEur} €
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="btn-pu btn-pu-ghost btn-pu-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-pu btn-pu-primary btn-pu-sm disabled:opacity-60"
              >
                <Ticket className="w-4 h-4" />
                <span>
                  {submitting ? 'Procesando pago...' : `Pagar ${totalEur} € y emitir entrada`}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
