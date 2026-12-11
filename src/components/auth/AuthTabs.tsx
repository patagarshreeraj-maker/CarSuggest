import React from 'react';
import { Mail, Smartphone } from 'lucide-react';

export type AuthMethod = 'email' | 'phone';

interface AuthTabsProps {
  value: AuthMethod;
  onChange: (value: AuthMethod) => void;
}

const OPTIONS: Array<{ value: AuthMethod; label: string; icon: typeof Mail }> = [
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'phone', label: 'Phone', icon: Smartphone },
];

export const AuthTabs: React.FC<AuthTabsProps> = ({ value, onChange }) => (
  <div className="flex gap-1 rounded-2xl border border-[#172033]/8 bg-[#172033]/[0.04] p-1 dark:border-white/10 dark:bg-white/[0.05]">
    {OPTIONS.map(({ value: tabValue, label, icon: Icon }) => {
      const active = value === tabValue;
      return (
        <button
          key={tabValue}
          type="button"
          onClick={() => onChange(tabValue)}
          className={`flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[12px] font-bold transition-all ${
            active
              ? 'bg-white text-[#172033] shadow-[0_2px_10px_-4px_rgba(23,32,51,0.35)] dark:bg-slate-800 dark:text-[#e7ecf5]'
              : 'text-[#475569] hover:text-[#172033] dark:text-[#9aa7bd] dark:hover:text-[#e7ecf5]'
          }`}
        >
          <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#1d4ed8]' : ''}`} />
          {label}
        </button>
      );
    })}
  </div>
);
