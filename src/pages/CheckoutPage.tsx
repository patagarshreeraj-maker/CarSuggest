import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Loader2, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { PublicHeader } from '../components/PublicHeader';
import { AuthAlert } from '../components/auth/AuthAlert';
import { useAuth } from '../context/AuthContext';
import { formatInr, getPlan } from '../lib/plans';
import { navigate } from '../lib/router';
import {
  NOT_CONFIGURED_MESSAGE,
  createOrder,
  fetchPaymentConfig,
  getRazorpayKeyId,
  loadRazorpayScript,
  openRazorpayCheckout,
  verifyPayment,
} from '../lib/razorpay';

type PaymentStatus = 'idle' | 'paying' | 'paid' | 'pending';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  // A bare /checkout link buys the paid plan; the free plan needs no checkout.
  const plan = useMemo(
    () => getPlan(new URLSearchParams(window.location.search).get('plan') ?? 'pro'),
    []
  );
  // The server hands out the public key id, so one key pair in .env.local is enough.
  const [keyId, setKeyId] = useState<string | null>(getRazorpayKeyId());

  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchPaymentConfig().then((config) => {
      if (alive && config?.keyId) setKeyId(config.keyId);
    });
    return () => {
      alive = false;
    };
  }, []);

  const isFree = plan.priceInr === 0;

  const handlePay = async () => {
    setError(null);

    if (!user) {
      navigate('/signin');
      return;
    }
    if (!keyId) {
      setError(NOT_CONFIGURED_MESSAGE);
      return;
    }

    setStatus('paying');
    try {
      const order = await createOrder(plan.id);
      const ready = await loadRazorpayScript();
      if (!ready) throw new Error('Could not load Razorpay. Check your connection and try again.');

      const result = await openRazorpayCheckout({
        keyId,
        order,
        name: 'CarSuggest',
        description: `${plan.name} plan, ${plan.priceNote}`,
        email: user.email,
        contact: user.phone || undefined,
      });

      if (result.status === 'dismissed') {
        setStatus('idle');
        return;
      }
      if (result.status === 'failed') {
        setStatus('idle');
        setError(result.reason);
        return;
      }

      const confirmed = await verifyPayment({
        razorpay_payment_id: result.razorpay_payment_id,
        razorpay_order_id: result.razorpay_order_id,
        razorpay_signature: result.razorpay_signature,
      });
      setStatus(confirmed ? 'paid' : 'pending');
    } catch (err) {
      setStatus('idle');
      setError(err instanceof Error ? err.message : 'Could not start the payment. Please try again.');
    }
  };

  if (status === 'paid' || status === 'pending') {
    return (
      <div className="min-h-screen bg-[#f7f9fc] text-[#172033] font-['Hanken_Grotesk',system-ui,sans-serif] dark:bg-[#0b1220] dark:text-[#e7ecf5]">
        <PublicHeader />
        <main className="mx-auto flex min-h-[70vh] w-full max-w-[560px] flex-col justify-center px-5 pb-16 sm:px-9">
          <div className="rounded-[26px] border border-[#172033]/10 bg-white/85 p-8 text-center shadow-[0_30px_80px_-46px_rgba(23,32,51,0.55)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
              <Check className="h-7 w-7" strokeWidth={3} />
            </span>
            <h1 className="mt-5 font-['Unbounded',sans-serif] text-[21px] font-semibold tracking-tight">
              {status === 'paid' ? 'Pro is active' : 'Payment received'}
            </h1>
            <p className="mt-3 text-[12.5px] leading-relaxed text-[#475569] dark:text-[#9aa7bd]">
              {status === 'paid'
                ? `Your ${plan.name} plan is on. Unlimited AI runs and the full ownership report are unlocked.`
                : 'We are confirming the payment with Razorpay. Your plan starts as soon as the check passes.'}
            </p>
            <p className="mt-2 text-[11.5px] text-[#64748b] dark:text-[#8494ac]">
              A receipt goes to {user?.email}.
            </p>
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1d4ed8] text-[13px] font-bold text-white shadow-[0_16px_36px_-18px_#1d4ed8] transition hover:bg-[#2563eb]"
            >
              Open CarSuggest
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#172033] font-['Hanken_Grotesk',system-ui,sans-serif] dark:bg-[#0b1220] dark:text-[#e7ecf5]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 15% 0%, rgba(29,78,216,0.16), transparent 55%), radial-gradient(circle at 90% 8%, rgba(74,120,255,0.12), transparent 55%)',
        }}
      />

      <div className="relative">
        <PublicHeader note="Checkout" />

        <main className="mx-auto w-full max-w-[980px] px-5 pb-16 pt-4 sm:px-9">
          <div className="mb-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1d4ed8]">Payment</p>
            <h1 className="mt-2.5 font-['Unbounded',sans-serif] text-[26px] font-semibold leading-tight tracking-tight sm:text-[32px]">
              Finish your {plan.name} plan
            </h1>
            <p className="mt-2.5 max-w-lg text-[13px] leading-relaxed text-[#475569] dark:text-[#9aa7bd]">
              You pay a fixed amount every month. No card is stored by CarSuggest.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_380px] lg:items-start">
            {/* ── Left: account and what you buy ─────────────────── */}
            <div className="space-y-5">
              <section className="rounded-[26px] border border-[#172033]/10 bg-white/80 p-6 shadow-[0_30px_80px_-46px_rgba(23,32,51,0.55)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#475569] dark:text-[#9aa7bd]">
                  Billing account
                </h2>

                {user ? (
                  <div className="mt-4 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#172033] text-[13px] font-bold text-white dark:bg-[#e7ecf5] dark:text-[#172033]">
                      {(user.fullName || user.email).charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold">{user.fullName || 'CarSuggest member'}</p>
                      <p className="truncate text-[11.5px] text-[#475569] dark:text-[#9aa7bd]">{user.email}</p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <p className="text-[12.5px] leading-relaxed text-[#475569] dark:text-[#9aa7bd]">
                      Sign in first so your plan is linked to your account.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/signin')}
                      className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#172033]/15 bg-white/80 px-4 text-[12px] font-bold transition hover:bg-white dark:border-white/15 dark:bg-slate-900/60 dark:hover:bg-slate-800/70"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#1d4ed8]" />
                      Sign in to continue
                    </button>
                  </div>
                )}
              </section>

              <section className="rounded-[26px] border border-[#172033]/10 bg-white/80 p-6 shadow-[0_30px_80px_-46px_rgba(23,32,51,0.55)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#475569] dark:text-[#9aa7bd]">
                  What this unlocks
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {plan.features.slice(0, 5).map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[12.5px] leading-snug">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#172033]/8 bg-[#172033]/[0.04] p-3.5 text-[11.5px] leading-relaxed text-[#475569] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#9aa7bd]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8]" />
                  <span>
                    Card, UPI and net banking run on Razorpay's secure page. CarSuggest never sees your card
                    number.
                  </span>
                </div>
              </section>
            </div>

            {/* ── Right: order summary and pay ───────────────────── */}
            <aside className="rounded-[26px] border border-[#172033]/10 bg-white/85 p-6 shadow-[0_30px_80px_-46px_rgba(23,32,51,0.55)] backdrop-blur-xl lg:sticky lg:top-6 dark:border-white/10 dark:bg-slate-900/70">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#475569] dark:text-[#9aa7bd]">
                Order summary
              </h2>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13.5px] font-bold">{plan.name} plan</p>
                  <p className="mt-0.5 text-[11.5px] text-[#64748b] dark:text-[#8494ac]">{plan.priceNote}</p>
                </div>
                <span className="font-['Unbounded',sans-serif] text-[15px] font-bold">
                  {formatInr(plan.priceInr)}
                </span>
              </div>

              <dl className="mt-5 space-y-2 border-t border-[#172033]/10 pt-4 text-[12px] dark:border-white/10">
                <div className="flex items-center justify-between">
                  <dt className="text-[#475569] dark:text-[#9aa7bd]">Subtotal</dt>
                  <dd>{formatInr(plan.priceInr)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#475569] dark:text-[#9aa7bd]">GST</dt>
                  <dd className="text-[#64748b] dark:text-[#8494ac]">Included</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#172033]/10 pt-3 dark:border-white/10">
                  <dt className="text-[12px] font-bold">Total today</dt>
                  <dd className="font-['Unbounded',sans-serif] text-[18px] font-bold">
                    {formatInr(plan.priceInr)}
                  </dd>
                </div>
              </dl>

              {plan.testPrice && (
                <p className="mt-3 rounded-xl border border-[#172033]/10 bg-[#172033]/[0.04] px-3 py-2 text-[11px] leading-relaxed text-[#475569] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#9aa7bd]">
                  Test price. This small amount checks that the payment account works. The full price
                  comes back before launch.
                </p>
              )}

              {error && (
                <div className="mt-4">
                  <AuthAlert variant="error">{error}</AuthAlert>
                </div>
              )}

              {!keyId && !isFree && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3.5 text-[11.5px] leading-relaxed text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{NOT_CONFIGURED_MESSAGE}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handlePay}
                disabled={status === 'paying' || isFree || !user}
                className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1d4ed8] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#1d4ed8] transition-all hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {status === 'paying' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Opening Razorpay
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    {isFree ? 'No payment needed' : `Pay ${formatInr(plan.priceInr)}`}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/pricing')}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 text-[11.5px] font-semibold text-[#475569] transition hover:text-[#172033] dark:text-[#9aa7bd] dark:hover:text-[#e7ecf5]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#1d4ed8]" />
                Change plan
              </button>

              <p className="mt-4 text-center text-[10.5px] leading-relaxed text-[#64748b] dark:text-[#8494ac]">
                Renews every month at {formatInr(plan.priceInr)}. Cancel any time from your account.
              </p>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};
