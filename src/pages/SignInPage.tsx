import React, { useEffect, useState } from 'react';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthTabs, type AuthMethod } from '../components/auth/AuthTabs';
import { AuthField } from '../components/auth/AuthField';
import { AuthAlert } from '../components/auth/AuthAlert';
import { AuthDivider } from '../components/auth/AuthDivider';
import { GoogleButton } from '../components/auth/GoogleButton';
import { PhoneOtpForm } from '../components/auth/PhoneOtpForm';
import { useAuth } from '../context/AuthContext';
import { navigate } from '../lib/router';
import { validateEmail } from '../lib/authValidation';

export const SignInPage: React.FC = () => {
  const { user, signIn, signInWithGoogle, sendPhoneOtp, verifyPhoneOtp } = useAuth();

  const [method, setMethod] = useState<AuthMethod>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset') === '1') setResetNotice(true);
  }, []);

  useEffect(() => {
    if (user) navigate('/app', { replace: true });
  }, [user]);

  const handleGoogle = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    setGoogleLoading(false);
    if (result.error) setFormError(result.error);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const errors = {
      email: validateEmail(email),
      password: password ? null : 'Enter your password',
    };
    setFieldErrors(errors);
    if (errors.email || errors.password) return;

    setSubmitting(true);
    const result = await signIn(email.trim(), password);
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }
    navigate('/app');
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to CarSuggest"
      subtitle="Pick up your shortlist, comparisons and 5-year ownership numbers on any device."
      footer={
        <>
          New to CarSuggest?{' '}
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="cursor-pointer font-bold text-[#1d4ed8] transition hover:text-[#1e40af]"
          >
            Create an account
          </button>
        </>
      }
    >
      <div className="space-y-5">
        {resetNotice && !formError && (
          <AuthAlert variant="success">
            Your password was updated. Sign in with your new password.
          </AuthAlert>
        )}

        {formError && <AuthAlert variant="error">{formError}</AuthAlert>}

        <GoogleButton onClick={handleGoogle} loading={googleLoading} disabled={submitting} />

        <AuthDivider />

        <AuthTabs value={method} onChange={setMethod} />

        {method === 'email' ? (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AuthField
              label="Email address"
              type="email"
              icon={Mail}
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={fieldErrors.email}
            />

            <AuthField
              label="Password"
              type="password"
              icon={Lock}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={fieldErrors.password}
              labelAction={
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="cursor-pointer text-[11.5px] font-bold text-[#1d4ed8] transition hover:text-[#1e40af]"
                >
                  Forgot password?
                </button>
              }
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1d4ed8] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#1d4ed8] transition-all hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <PhoneOtpForm
            onSendOtp={sendPhoneOtp}
            onVerifyOtp={verifyPhoneOtp}
            onSuccess={() => navigate('/app')}
          />
        )}

        <p className="text-center text-[11px] leading-relaxed text-[#64748b] dark:text-[#8494ac]">
          Protected by Supabase Auth. We never store your password in this app.
        </p>
      </div>
    </AuthShell>
  );
};
