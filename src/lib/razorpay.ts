/**
 * Razorpay helpers for the subscription checkout.
 *
 * The browser never sees the Razorpay secret. The server must expose:
 *   POST /api/payments/create-order  { planId }  -> { orderId, amount, currency }
 *   POST /api/payments/verify        { ...razorpayCheckoutPayload } -> 2xx when the
 *                                    signature is valid
 *
 * Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to switch the checkout
 * on. The browser reads the public key id from GET /api/payments/config, so no
 * VITE_ variable is needed.
 */

import { authHeaders, refreshSession } from '../context/AuthContext';

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (payload: any) => void) => void;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

export interface CreatedOrder {
  orderId: string;
  /** Amount in paise, as Razorpay expects. */
  amount: number;
  currency: string;
}

export type CheckoutResult =
  | ({ status: 'paid' } & RazorpaySuccessPayload)
  | { status: 'dismissed' }
  | { status: 'failed'; reason: string };

export const NOT_CONFIGURED_MESSAGE =
  'Payments are not switched on yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local and restart the server.';

export interface PaymentConfig {
  configured: boolean;
  keyId: string | null;
  currency: string;
}

/** Reads the public Razorpay key id from the server, so only one key pair is needed. */
export async function fetchPaymentConfig(): Promise<PaymentConfig | null> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) return null;
    const data = await res.json();
    return {
      configured: Boolean(data?.configured),
      keyId: typeof data?.keyId === 'string' && data.keyId.trim() ? data.keyId.trim() : null,
      currency: data?.currency || 'INR',
    };
  } catch {
    return null;
  }
}

/** Public key id, or null when the project has no Razorpay key yet. */
export function getRazorpayKeyId(): string | null {
  const key = (import.meta as any).env?.VITE_RAZORPAY_KEY_ID;
  return typeof key === 'string' && key.trim() ? key.trim() : null;
}

export function isRazorpayConfigured(): boolean {
  return getRazorpayKeyId() !== null;
}

/** Adds the Razorpay checkout script once and resolves true when it can be used. */
export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.src = CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Posts to a protected route. A 401 usually means the access token expired while
 * the page was open, so renew the session once and try again.
 */
async function postWithAuth(url: string, body: unknown): Promise<Response> {
  const send = () =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(body),
    });

  const first = await send();
  if (first.status !== 401) return first;
  if (!(await refreshSession())) return first;
  return send();
}

/** Asks the server for a Razorpay order for the given plan. */
export async function createOrder(planId: string): Promise<CreatedOrder> {
  const res = await postWithAuth('/api/payments/create-order', { planId });

  if (res.status === 404 || res.status === 501) {
    throw new Error('The payment API is not connected yet. Restart the server after the update.');
  }
  if (res.status === 401) {
    throw new Error('Your session expired. Sign in again to pay.');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || 'Could not start the payment. Please try again.');
  }

  const data = await res.json();
  if (!data?.orderId) throw new Error('The server did not return an order id.');

  return {
    orderId: data.orderId,
    amount: Number(data.amount),
    currency: data.currency || 'INR',
  };
}

/** Opens the Razorpay modal and resolves with the outcome. */
export function openRazorpayCheckout(options: {
  keyId: string;
  order: CreatedOrder;
  name: string;
  description: string;
  email?: string;
  contact?: string;
}): Promise<CheckoutResult> {
  return new Promise((resolve) => {
    if (!window.Razorpay) {
      resolve({ status: 'failed', reason: 'Razorpay checkout did not load. Check your connection and try again.' });
      return;
    }

    const checkout = new window.Razorpay({
      key: options.keyId,
      order_id: options.order.orderId,
      amount: options.order.amount,
      currency: options.order.currency,
      name: options.name,
      description: options.description,
      prefill: { email: options.email, contact: options.contact },
      theme: { color: '#0f4c81' },
      modal: { ondismiss: () => resolve({ status: 'dismissed' }) },
      handler: (response: RazorpaySuccessPayload) => resolve({ status: 'paid', ...response }),
    });

    checkout.on('payment.failed', (payload: any) => {
      resolve({
        status: 'failed',
        reason: payload?.error?.description || 'The payment did not go through.',
      });
    });

    checkout.open();
  });
}

/** Server-side signature check after a successful payment. */
export async function verifyPayment(payload: RazorpaySuccessPayload): Promise<boolean> {
  try {
    const res = await postWithAuth('/api/payments/verify', payload);
    return res.ok;
  } catch {
    return false;
  }
}
