import React, { useState } from 'react';
import { ArrowLeft, Car, Moon, ShieldCheck, Sun, TrendingUp } from 'lucide-react';
import { navigate } from '../../lib/router';
import { applyTheme, getInitialTheme, type Theme } from '../../lib/theme';

interface AuthShellProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const BrandMark: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5">
    <div
      className={`flex items-center justify-center rounded-full bg-[#eef2fb] font-bold text-[#101624] ${
        compact ? 'h-7 w-7 text-[11px]' : 'h-9 w-9 text-xs'
      }`}
    >
      <span className="text-[#ff5a1f]">C</span>
    </div>
    <span
      className={`font-['Unbounded',sans-serif] font-bold tracking-tight ${
        compact ? 'text-[15px]' : 'text-[17px]'
      }`}
    >
      Car<b className="text-[#ff5a1f]">Suggest</b>
    </span>
  </div>
);

const HIGHLIGHTS = [
  {
    icon: Car,
    title: '200+ verified Indian models',
    detail: 'On-road prices, real mileage and Bharat NCAP scores.',
  },
  {
    icon: TrendingUp,
    title: '5-year ownership studio',
    detail: 'Depreciation, service and fuel modelled end to end.',
  },
  {
    icon: ShieldCheck,
    title: 'Your shortlist, everywhere',
    detail: 'Saved cars and comparisons synced to your account.',
  },
];

export const AuthShell: React.FC<AuthShellProps> = ({ eyebrow, title, subtitle, children, footer }) => {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
  };

  return (
    <div className="flex min-h-screen bg-[#e8edf4] text-[#101624] font-['Hanken_Grotesk',system-ui,sans-serif] dark:bg-[#0a1020] dark:text-[#eef2fb]">
      {/* ── Brand / trust panel ─────────────────────────────────── */}
      <aside className="relative hidden w-[46%] max-w-[620px] shrink-0 flex-col justify-between overflow-hidden bg-[#0a1020] p-10 text-[#eef2fb] lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 12%, rgba(255,90,31,0.32), transparent 42%), radial-gradient(circle at 88% 72%, rgba(74,120,255,0.28), transparent 48%), radial-gradient(circle at 40% 100%, rgba(255,90,31,0.16), transparent 55%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #eef2fb 1px, transparent 1px), linear-gradient(to bottom, #eef2fb 1px, transparent 1px)',
            backgroundSize: '68px 68px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-1/3 h-48 w-48 rounded-full border border-[#ff5a1f]/25"
        />

        <div className="relative">
          <BrandMark />
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#c9d3e6] backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a1f]" />
            India 2026 Buyer Intelligence
          </span>

          <h2 className="mt-5 font-['Unbounded',sans-serif] text-[30px] font-semibold leading-[1.15] tracking-tight xl:text-[34px]">
            The right car for
            <br />
            <span className="text-[#ff5a1f]">Indian roads.</span>
          </h2>

          <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-[#b6c1d6]">
            Buy on real-world mileage, verified crash safety and true five-year cost — not brochure
            numbers.
          </p>

          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, title: itemTitle, detail }) => (
              <li key={itemTitle} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.07] text-[#ff5a1f]">
                  <Icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[12.5px] font-bold text-[#eef2fb]">{itemTitle}</span>
                  <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[#93a1ba]">
                    {detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-[11px] text-[#93a1ba]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#ff5a1f]" />
          <span>Secured by Supabase Auth · Email, phone OTP and Google</span>
        </div>
      </aside>

      {/* ── Form column ─────────────────────────────────────────── */}
      <section className="relative flex min-w-0 flex-1 flex-col px-5 pb-12 pt-6 sm:px-9 lg:px-12">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="group flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[#556078] transition hover:text-[#101624] dark:text-[#9aa6c0] dark:hover:text-[#eef2fb]"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" />
            Back to CarSuggest
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#101624]/10 bg-white/70 text-[#556078] transition hover:text-[#101624] dark:border-white/12 dark:bg-slate-900/70 dark:text-[#9aa6c0] dark:hover:text-[#eef2fb]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[430px]">
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <BrandMark compact />
            </div>

            <div className="rounded-[26px] border border-[#101624]/10 bg-white/80 p-6 shadow-[0_30px_80px_-46px_rgba(16,22,36,0.55)] backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-slate-900/70">
              <div className="mb-6">
                {eyebrow && (
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff5a1f]">
                    {eyebrow}
                  </p>
                )}
                <h1 className="font-['Unbounded',sans-serif] text-[22px] font-semibold leading-tight tracking-tight sm:text-[24px]">
                  {title}
                </h1>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#556078] dark:text-[#9aa6c0]">
                  {subtitle}
                </p>
              </div>

              {children}
            </div>

            {footer && (
              <div className="mt-5 text-center text-[12.5px] text-[#556078] dark:text-[#9aa6c0]">
                {footer}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
