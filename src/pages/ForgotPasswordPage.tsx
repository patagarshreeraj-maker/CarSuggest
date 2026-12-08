import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Mail, MailCheck } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField } from '../components/auth/AuthField';
import { AuthAlert } from '../components/auth/AuthAlert';
import { useAuth } from '../context/AuthContext';
import { navigate } from '../lib/router';
import { validateEmail } from '../lib/authValidation';

export const ForgotPasswordPage: React.FC = () => {
  const { requestPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const send = async (address: string) => {
    setSubmitting(true);
    setFormError(null);
    const result = await requestPasswordReset(address);
    setSubmitting(false);
    if (result.error) {
      setFormError(result.error);
      return;
    }
    setSentTo(address);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const error = validateEmail(email);
    setEmailError(error);
    if (error) return;
    await send(email.trim());
  };

  if (sentTo) {
    return (
      <AuthShell
        eyebrow="Check your inbox"
        title="Reset link sent"
        subtitle="If an account exists for that address, a secure password reset link is on its way."
        footer={
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="cursor-pointer font-bold text-[#ff5a1f] transition hover:text-[#e04d16]"
          >
            Back to sign in
          </button>
        }
      >
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.08] px-4 py-7 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <MailCheck className="h-6 w-6" />
            </span>
            <p className="text-[13px] font-bold text-[#101624] dark:text-[#eef2fb]">{sentTo}</p>
            <p className="max-w-xs text-[12px] leading-relaxed text-[#556078] dark:text-[#9aa6c0]">
              The link expires in one hour and can only be used once. Check spam if it has not
              arrived within a few minutes.
            </p>
          </div>

          {formError && <AuthAlert variant="error">{formError}</AuthAlert>}

          <button
            type="button"
            onClick={() => send(sentTo)}
            disabled={submitting}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#101624]/12 bg-white text-[13px] font-bold text-[#101624] transition hover:border-[#101624]/25 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-slate-900/70 dark:text-[#eef2fb]"
          >
            {submitting ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#101624]/50 border-t-transparent dark:border-white/50 dark:border-t-transparent" />
            ) : (
              'Send the link again'
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setEmail('');
            }}
            className="mx-auto flex cursor-pointer items-center gap-1 text-[12px] font-semibold text-[#556078] transition hover:text-[#101624] dark:text-[#9aa6c0] dark:hover:text-[#eef2fb]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Use a different email
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Forgot your password?"
      subtitle="Enter the email address on your account and we will send you a secure reset link."
      footer={
        <>
          Remembered it?{' '}
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="cursor-pointer font-bold text-[#ff5a1f] transition hover:text-[#e04d16]"
          >
            Back to sign in
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {formError && <AuthAlert variant="error">{formError}</AuthAlert>}

        <AuthField
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
          hint="We will email a one-time link that expires in one hour."
        />

        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#ff5a1f] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#ff5a1f] transition-all hover:bg-[#ff6a33] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
          ) : (
            <>
              Send reset link
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
};
