const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Enter your email address';
  if (!EMAIL_PATTERN.test(value)) return 'That email address does not look right';
  return null;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: 'Enter a password' };

  let points = 0;
  if (password.length >= 8) points += 1;
  if (password.length >= 12) points += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points += 1;
  if (/\d/.test(password)) points += 1;
  if (/[^A-Za-z0-9]/.test(password)) points += 1;

  const score = Math.min(4, points) as PasswordStrength['score'];
  const labels: Record<PasswordStrength['score'], string> = {
    0: 'Too short',
    1: 'Weak',
    2: 'Fair',
    3: 'Strong',
    4: 'Very strong',
  };
  return { score, label: labels[score] };
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Choose a password';
  if (password.length < 8) return 'Use at least 8 characters';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Include at least one letter and one number';
  }
  return null;
}

/** Converts a local number plus dial code into E.164, or null when invalid. */
export function toE164(dialCode: string, localNumber: string): string | null {
  const digits = localNumber.replace(/\D/g, '');
  const code = dialCode.replace(/\D/g, '');

  if (code === '91' && digits.length !== 10) return null;
  if (digits.length < 6 || digits.length > 14) return null;
  if (digits.startsWith('0')) return null;

  return `+${code}${digits}`;
}

export function formatPhone(dialCode: string, localNumber: string): string {
  return `+${dialCode} ${localNumber.replace(/\D/g, '')}`.trim();
}

const FRIENDLY_ERRORS: Array<[RegExp, string]> = [
  [/invalid login credentials/i, 'That email and password do not match. Try again or reset your password.'],
  [/email not confirmed/i, 'Confirm your email first — we sent you a verification link.'],
  [/user already registered|already been registered/i, 'An account with this email already exists. Sign in instead.'],
  [/phone signups? (are|is) (disabled|not enabled)/i, 'Phone sign-in is not enabled on this Supabase project yet.'],
  [/sms provider|twilio/i, 'SMS delivery is not configured yet. Add an SMS provider in Supabase → Authentication → Providers → Phone.'],
  [/rate limit|too many requests|over_email_send_rate_limit|over_sms_send_rate_limit/i, 'Too many attempts. Please wait a minute and try again.'],
  [/password should be at least/i, 'Password must be at least 8 characters.'],
  [/token has expired|invalid otp|otp_expired/i, 'That code has expired. Request a new one.'],
  [/auth service not configured/i, 'Authentication is not configured on the server yet.'],
  [/failed to fetch|network error/i, 'Network error. Check your connection and try again.'],
];

export function friendlyAuthError(message?: string | null): string {
  const raw = (message || '').trim();
  if (!raw) return 'Something went wrong. Please try again.';

  for (const [pattern, friendly] of FRIENDLY_ERRORS) {
    if (pattern.test(raw)) return friendly;
  }
  return raw;
}
