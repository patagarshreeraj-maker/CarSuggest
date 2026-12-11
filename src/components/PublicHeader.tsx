import React, { useState } from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { navigate } from '../lib/router';
import { applyTheme, getInitialTheme, type Theme } from '../lib/theme';

interface PublicHeaderProps {
  /** Total amount shown next to the brand, e.g. "₹149 / month". */
  note?: string;
}

/**
 * Slim header for the standalone plan and payment pages. It mirrors the auth
 * pages so the three flows look like one product.
 */
export const PublicHeader: React.FC<PublicHeaderProps> = ({ note }) => {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
  };

  return (
    <header className="flex items-center justify-between gap-3 px-5 py-4 sm:px-9 lg:px-12">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="group flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[#556078] transition hover:text-[#101624] dark:text-[#9aa6c0] dark:hover:text-[#eef2fb]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" />
          Home
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#101624]/90 text-[11px] font-bold text-white dark:bg-[#eef2fb] dark:text-[#101624]">
            <span className="text-[#ff5a1f]">C</span>
          </div>
          <span className="font-['Unbounded',sans-serif] text-[15px] font-bold tracking-tight">
            Car<b className="text-[#ff5a1f]">Suggest</b>
          </span>
        </div>

        {note && (
          <span className="hidden rounded-full border border-[#ff5a1f]/25 bg-[#ff5a1f]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#ff5a1f] sm:inline">
            {note}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#101624]/10 bg-white/70 text-[#556078] transition hover:text-[#101624] dark:border-white/12 dark:bg-slate-900/70 dark:text-[#9aa6c0] dark:hover:text-[#eef2fb]"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </header>
  );
};
