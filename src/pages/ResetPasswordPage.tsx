import React, { useMemo, useState } from 'react';
import { ArrowRight, Lock, ShieldAlert } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField } from '../components/auth/AuthField';
import { AuthAlert } from '../components/auth/AuthAlert';
import { PasswordStrength } from '../components/auth/PasswordStrength';
import { useAuth } from '../context/AuthContext';
import { navigate } from '../lib/router';
import { validatePassword } from '../lib/authValidation';

function readRecoveryLink() {
  if (typeof window === 'undefined') {
    return { accessToken: null as string | null, errorDescription: null as string | null, hasCode: false };
  }

  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);

  return {
    accessToken: hash.get('access_token'),
    errorDescription:
      hash.get('error_description') || query.get('error_description') || query.get('error'),
    hasCode: Boolean(query.get('code')),
  };
}

export const ResetPasswordPage: React.FC = () => {
  const { resetPassword } = useAuth();
  const link = useMemo(readRecoveryLink, []);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ password?: string | null; confirm?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const hasValidToken = Boolean(link.accessToken) && !link.errorDescription;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const errors = {
      password: validatePassword(password),
      confirm: password === confirmPassword ? null : 'Passwords do not match',
    };
    setFieldErrors(errors);
    if (errors.password || errors.confirm || !link.accessToken) return;

    setSubmitting(true);
    const result = await resetPassword(link.accessToken, password);
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }
    setDone(true);
  };

  const invalidLink =
    !hasValidToken || (link.hasCode && !link.accessToken && !link.errorDescription);

  if (!hasValidToken || invalidLink) {
    return (
      <AuthShell
        eyebrow="Link problem"
        title="This reset link is not valid"
        subtitle="Recovery links expire after one hour and work only once."
        footer={
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="cursor-pointer font-bold text-[#0f4c81] transition hover:text-[#082c4b]"
          >
            Back to sign in
          </button>
        }
      >
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/[0.08] px-4 py-7 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <p className="text-[12.5px] leading-relaxed text-[#4b5c6b] dark:text-[#94a6b8]">
              {link.errorDescription || 'Request a fresh link and open it in this browser.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/forgot-password')}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0f4c81] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#0f4c81] transition-all hover:bg-[#0b3a63]"
          >
            Request a new link
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell
        eyebrow="All set"
        title="Password updated"
        subtitle="Your new password is active. Sign in to get back to your shortlist."
        footer={
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="cursor-pointer font-bold text-[#0f4c81] transition hover:text-[#082c4b]"
          >
            Need help? Contact support
          </button>
        }
      >
        <div className="space-y-5">
          <AuthAlert variant="success">
            The password for your CarSuggest account has been changed successfully.
          </AuthAlert>

          <button
            type="button"
            onClick={() => navigate('/signin?reset=1', { replace: true })}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0f4c81] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#0f4c81] transition-all hover:bg-[#0b3a63]"
          >
            Continue to sign in
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Set a new password"
      subtitle="Choose a strong password you have not used on CarSuggest before."
      footer={
        <button
          type="button"
          onClick={() => navigate('/signin')}
          className="cursor-pointer font-bold text-[#0f4c81] transition hover:text-[#082c4b]"
        >
          Back to sign in
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && <AuthAlert variant="error">{formError}</AuthAlert>}

        <div>
          <AuthField
            label="New password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="Enter a new password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={fieldErrors.password}
          />
          <PasswordStrength password={password} />
        </div>

        <AuthField
          label="Confirm new password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Re-enter the new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={fieldErrors.confirm}
        />

        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0f4c81] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#0f4c81] transition-all hover:bg-[#0b3a63] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
          ) : (
            <>
              Update password
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
};
