import { auth } from '../lib/firebase';

export interface PaymentConfig {
  stripeConfigured: boolean;
  sellerFeeEur: number;
  currency: string;
}

export interface CheckoutInitResult {
  mode: 'stripe' | 'preview';
  sessionId: string;
  url?: string;
  amountEur: number;
}

export interface VerifySessionResult {
  verified: boolean;
  paymentStatus?: string;
  kind?: string;
  targetId?: string;
  quantity?: number;
}

export async function fetchPaymentConfig(): Promise<PaymentConfig> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) {
      return { stripeConfigured: false, sellerFeeEur: 29, currency: 'eur' };
    }
    return (await res.json()) as PaymentConfig;
  } catch {
    return { stripeConfigured: false, sellerFeeEur: 29, currency: 'eur' };
  }
}

export async function initiateServerCheckout(payload: {
  kind: 'ticket' | 'seller_subscription';
  targetId: string;
  title: string;
  unitPriceEur: number;
  quantity: number;
  paymentChannel?: 'card' | 'stripe';
}): Promise<CheckoutInitResult> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Debes iniciar sesión antes de completar un pago.');
  }
  const idToken = await user.getIdToken();
  const res = await fetch('/api/payments/create-checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'No se pudo procesar la pasarela de pago.');
  }

  return (await res.json()) as CheckoutInitResult;
}

export async function verifyStripeCheckoutSession(
  sessionId: string
): Promise<VerifySessionResult> {
  const user = auth.currentUser;
  if (!user) return { verified: false };
  const idToken = await user.getIdToken();
  const res = await fetch(
    `/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`,
    {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    }
  );
  if (!res.ok) return { verified: false };
  return (await res.json()) as VerifySessionResult;
}
