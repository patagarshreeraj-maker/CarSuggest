import React from 'react';
import { getPasswordStrength } from '../../lib/authValidation';

interface PasswordStrengthProps {
  password: string;
}

const BAR_COLORS = ['bg-[#e2e8f2] dark:bg-white/10', 'bg-rose-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-600'];

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password }) => {
  const { score, label } = getPasswordStrength(password);
  const activeColor = score > 0 ? BAR_COLORS[score] : '';

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1 flex-1 rounded-full transition-colors ${
              score >= step ? activeColor : BAR_COLORS[0]
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-[#5b6b7c] dark:text-[#8fa1b3]">
        {password ? `Strength: ${label}` : 'Use 8+ characters with a letter and a number'}
      </p>
    </div>
  );
};
