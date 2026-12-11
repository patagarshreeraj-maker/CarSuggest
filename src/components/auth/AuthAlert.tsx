import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

type AlertVariant = 'error' | 'success' | 'info';

interface AuthAlertProps {
  variant?: AlertVariant;
  children: React.ReactNode;
}

const STYLES: Record<AlertVariant, { box: string; icon: React.ReactNode }> = {
  error: {
    box: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-200',
    icon: <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />,
  },
  success: {
    box: 'border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300',
    icon: <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />,
  },
  info: {
    box: 'border-[#1d4ed8]/25 bg-[#1d4ed8]/10 text-[#b3410f] dark:text-[#b9cdff]',
    icon: <Info className="mt-0.5 h-4 w-4 shrink-0" />,
  },
};

export const AuthAlert: React.FC<AuthAlertProps> = ({ variant = 'error', children }) => {
  const style = STYLES[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-[12.5px] leading-relaxed ${style.box}`}
    >
      {style.icon}
      <span>{children}</span>
    </div>
  );
};
