import React from 'react';

interface AuthDividerProps {
  label?: string;
}

export const AuthDivider: React.FC<AuthDividerProps> = ({ label = 'or continue with' }) => (
  <div className="flex items-center gap-3">
    <span className="h-px flex-1 bg-[#0c1b2a]/10 dark:bg-white/10" />
    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5b6b7c] dark:text-[#8fa1b3]">
      {label}
    </span>
    <span className="h-px flex-1 bg-[#0c1b2a]/10 dark:bg-white/10" />
  </div>
);
