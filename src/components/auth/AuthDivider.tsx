import React from 'react';

interface AuthDividerProps {
  label?: string;
}

export const AuthDivider: React.FC<AuthDividerProps> = ({ label = 'or continue with' }) => (
  <div className="flex items-center gap-3">
    <span className="h-px flex-1 bg-[#172033]/10 dark:bg-white/10" />
    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#64748b] dark:text-[#8494ac]">
      {label}
    </span>
    <span className="h-px flex-1 bg-[#172033]/10 dark:bg-white/10" />
  </div>
);
