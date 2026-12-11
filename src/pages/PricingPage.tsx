import React from 'react';
import { ArrowRight, Check, ShieldCheck, Sparkles, X } from 'lucide-react';
import { PublicHeader } from '../components/PublicHeader';
import { PLANS, formatInr, type Plan } from '../lib/plans';
import { navigate } from '../lib/router';
import { useAuth } from '../context/AuthContext';

const FAQ = [
  {
    question: 'Can I cancel later?',
    answer: 'Yes. Pro runs month by month and you can stop it from your account. You keep Pro until the paid month ends.',
  },
  {
    question: 'Is the price with GST?',
    answer: 'Yes. The price you see is the full amount. No extra charges are added at payment.',
  },
  {
    question: 'Why is Pro only ₹1?',
    answer: 'It is a test price while the payment account is being connected. It goes back to the full price before launch.',
  },
  {
    question: 'Which payment methods work?',
    answer: 'UPI, credit card, debit card, net banking and wallets through Razorpay.',
  },
];

const PlanCard: React.FC<{ plan: Plan }> = ({ plan }) => {
  const { user } = useAuth();
  const isPaid = plan.priceInr > 0;

  const handleChoose = () => {
    if (!isPaid) {
      navigate(user ? '/app' : '/signup');
      return;
    }
    navigate(`/checkout?plan=${plan.id}`);
  };

  return (
    <div
      className={`relative flex flex-col rounded-[26px] border p-6 shadow-[0_30px_80px_-46px_rgba(23,32,51,0.55)] backdrop-blur-xl sm:p-8 ${
        isPaid
          ? 'border-[#1d4ed8]/40 bg-white/85 dark:border-[#1d4ed8]/35 dark:bg-slate-900/70'
          : 'border-[#172033]/10 bg-white/70 dark:border-white/10 dark:bg-slate-900/50'
      }`}
    >
      {plan.badge && (
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full bg-[#1d4ed8] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_24px_-12px_#1d4ed8]">
          <Sparkles className="h-3 w-3" />
          {plan.badge}
        </span>
      )}

      <h2 className="font-['Unbounded',sans-serif] text-[19px] font-semibold tracking-tight">{plan.name}</h2>
      <p className="mt-2 min-h-[38px] text-[12.5px] leading-relaxed text-[#475569] dark:text-[#9aa7bd]">
        {plan.tagline}
      </p>

      <div className="mt-6 flex items-end gap-1.5">
        <span className="font-['Unbounded',sans-serif] text-[34px] font-bold leading-none tracking-tight">
          {formatInr(plan.priceInr)}
        </span>
        <span className="pb-1 text-[12px] font-semibold text-[#475569] dark:text-[#9aa7bd]">
          {isPaid ? '/ month' : 'forever'}
        </span>
      </div>
      <p className="mt-1.5 text-[11.5px] text-[#64748b] dark:text-[#8494ac]">
        {plan.priceNote}
        {plan.testPrice && ' · test price'}
      </p>

      <button
        type="button"
        onClick={handleChoose}
        className={`mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-[13px] font-bold transition-all ${
          isPaid
            ? 'bg-[#1d4ed8] text-white shadow-[0_16px_36px_-18px_#1d4ed8] hover:bg-[#2563eb]'
            : 'border border-[#172033]/15 bg-white/80 text-[#172033] hover:bg-white dark:border-white/15 dark:bg-slate-900/60 dark:text-[#e7ecf5] dark:hover:bg-slate-800/70'
        }`}
      >
        {plan.cta}
        <ArrowRight className="h-4 w-4" />
      </button>

      <ul className="mt-7 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-[12.5px] leading-snug">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span className="text-[#172033] dark:text-[#e7ecf5]">{feature}</span>
          </li>
        ))}

        {plan.excluded?.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-[12.5px] leading-snug opacity-55">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#172033]/8 dark:bg-white/10">
              <X className="h-3 w-3" strokeWidth={3} />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#172033] font-['Hanken_Grotesk',system-ui,sans-serif] dark:bg-[#0b1220] dark:text-[#e7ecf5]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 0%, rgba(29,78,216,0.16), transparent 55%), radial-gradient(circle at 85% 10%, rgba(74,120,255,0.14), transparent 55%)',
        }}
      />

      <div className="relative">
        <PublicHeader note="Plans" />

        <main className="mx-auto w-full max-w-[980px] px-5 pb-16 pt-6 sm:px-9">
          <div className="max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1d4ed8]">Simple pricing</p>
            <h1 className="mt-3 font-['Unbounded',sans-serif] text-[30px] font-semibold leading-[1.12] tracking-tight sm:text-[38px]">
              Pay once a month.
              <br />
              Buy the right car once.
            </h1>
            <p className="mt-4 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#9aa7bd]">
              Start free. Add Pro when you want unlimited AI runs and the full 5-year ownership report before
              you sign the booking form.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {PLANS.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11.5px] text-[#475569] dark:text-[#9aa7bd]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1d4ed8]" />
              Payments handled by Razorpay
            </span>
            <span>All amounts in INR, GST included</span>
            <span>Cancel any time</span>
          </div>

          <section className="mt-14">
            <h2 className="font-['Unbounded',sans-serif] text-[17px] font-semibold tracking-tight">
              Questions buyers ask
            </h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              {FAQ.map((item) => (
                <div
                  key={item.question}
                  className="rounded-2xl border border-[#172033]/10 bg-white/60 p-5 dark:border-white/10 dark:bg-slate-900/40"
                >
                  <dt className="text-[12.5px] font-bold">{item.question}</dt>
                  <dd className="mt-1.5 text-[11.5px] leading-relaxed text-[#475569] dark:text-[#9aa7bd]">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </main>
      </div>
    </div>
  );
};
