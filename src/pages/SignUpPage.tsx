import React, { useEffect, useState } from 'react';
import { ArrowRight, Lock, Mail, User as UserIcon } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthField } from '../components/auth/AuthField';
import { AuthAlert } from '../components/auth/AuthAlert';
import { AuthDivider } from '../components/auth/AuthDivider';
import { GoogleButton } from '../components/auth/GoogleButton';
import { PasswordStrength } from '../components/auth/PasswordStrength';
import { useAuth } from '../context/AuthContext';
import { navigate } from '../lib/router';
import { validateEmail, validatePassword } from '../lib/authValidation';

export const SignUpPage: React.FC = () => {
  const { user, signUp, signInWithGoogle } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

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

    const errors: Record<string, string | null> = {
      fullName: fullName.trim().length >= 2 ? null : 'Enter your full name',
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: password === confirmPassword ? null : 'Passwords do not match',
      terms: acceptedTerms ? null : 'Please accept the terms to continue',
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setSubmitting(true);
    const result = await signUp(email.trim(), password, fullName.trim());
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }

    if (result.needsConfirmation) {
      setConfirmationEmail(email.trim());
      return;
    }

    navigate('/app');
  };

  if (confirmationEmail) {
    return (
      <AuthShell
        eyebrow="Almost there"
        title="Confirm your email"
        subtitle="One last step — we need to verify that this inbox belongs to you."
        footer={
          <>
            Already confirmed?{' '}
            <button
              type="button"
              onClick={() => navigate('/signin')}
              className="cursor-pointer font-bold text-[#0f4c81] transition hover:text-[#082c4b]"
            >
              Sign in
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <AuthAlert variant="success">
            We sent a verification link to <strong>{confirmationEmail}</strong>. Open it to activate
            your CarSuggest account.
          </AuthAlert>

          <div className="rounded-2xl border border-[#0c1b2a]/10 bg-[#0c1b2a]/[0.03] p-4 text-[12px] leading-relaxed text-[#4b5c6b] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#94a6b8]">
            <p className="font-bold text-[#0c1b2a] dark:text-[#e7eef6]">Didn&apos;t get the email?</p>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Check the spam or promotions folder.</li>
              <li>Make sure the address is spelled correctly.</li>
              <li>Delivery can take a minute or two.</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => navigate('/signin')}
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
      eyebrow="Get started"
      title="Create your account"
      subtitle="Save cars, compare up to four at a time and keep your ownership maths in sync."
      footer={
        <>
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="cursor-pointer font-bold text-[#0f4c81] transition hover:text-[#082c4b]"
          >
            Sign in
          </button>
        </>
      }
    >
      <div className="space-y-5">
        {formError && <AuthAlert variant="error">{formError}</AuthAlert>}

        <GoogleButton onClick={handleGoogle} loading={googleLoading} disabled={submitting} />

        <AuthDivider label="or sign up with email" />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <AuthField
            label="Full name"
            icon={UserIcon}
            autoComplete="name"
            placeholder="e.g. Rahul Sharma"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            error={fieldErrors.fullName}
          />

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

          <div>
            <AuthField
              label="Password"
              type="password"
              icon={Lock}
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={fieldErrors.password}
            />
            <PasswordStrength password={password} />
          </div>

          <AuthField
            label="Confirm password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={fieldErrors.confirmPassword}
          />

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-[11.5px] leading-relaxed text-[#4b5c6b] dark:text-[#94a6b8]">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#0c1b2a]/25 accent-[#0f4c81]"
              />
              <span>
                I agree to the CarSuggest terms of use and privacy policy, and to receiving
                account-related emails.
              </span>
            </label>
            {fieldErrors.terms && (
              <p className="mt-1.5 text-[11.5px] font-medium text-rose-600 dark:text-rose-300">
                {fieldErrors.terms}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0f4c81] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#0f4c81] transition-all hover:bg-[#0b3a63] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthShell>
  );
};
