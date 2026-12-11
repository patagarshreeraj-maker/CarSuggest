import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { AuthField } from './AuthField';
import { AuthAlert } from './AuthAlert';
import { formatPhone, toE164 } from '../../lib/authValidation';
import type { AuthResult } from '../../context/AuthContext';

interface PhoneOtpFormProps {
  onSendOtp: (phone: string) => Promise<AuthResult>;
  onVerifyOtp: (phone: string, token: string) => Promise<AuthResult>;
  onSuccess: () => void;
}

const DIAL_CODES = [
  { code: '91', label: 'IN +91' },
  { code: '1', label: 'US +1' },
  { code: '44', label: 'UK +44' },
  { code: '971', label: 'AE +971' },
  { code: '65', label: 'SG +65' },
  { code: '61', label: 'AU +61' },
];

const RESEND_SECONDS = 45;

export const PhoneOtpForm: React.FC<PhoneOtpFormProps> = ({ onSendOtp, onVerifyOtp, onSuccess }) => {
  const [dialCode, setDialCode] = useState('91');
  const [localNumber, setLocalNumber] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const phone = useMemo(() => toE164(dialCode, localNumber), [dialCode, localNumber]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const handleSend = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setError(null);
    setNotice(null);

    if (!phone) {
      setError(dialCode === '91' ? 'Enter a 10-digit mobile number' : 'Enter a valid mobile number');
      return;
    }

    setSending(true);
    const result = await onSendOtp(phone);
    setSending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setStep('code');
    setSecondsLeft(RESEND_SECONDS);
    setNotice(`We sent a 6-digit code to ${formatPhone(dialCode, localNumber)}.`);
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!phone) return;
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit code from the SMS');
      return;
    }

    setVerifying(true);
    const result = await onVerifyOtp(phone, code.trim());
    setVerifying(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onSuccess();
  };

  if (step === 'phone') {
    return (
      <form onSubmit={handleSend} className="space-y-4" noValidate>
        {error && <AuthAlert variant="error">{error}</AuthAlert>}

        <div>
          <label
            htmlFor="phone-number"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#475569] dark:text-[#9aa7bd]"
          >
            Mobile number
          </label>
          <div className="flex gap-2">
            <select
              aria-label="Country code"
              value={dialCode}
              onChange={(event) => setDialCode(event.target.value)}
              className="h-12 w-[104px] shrink-0 cursor-pointer rounded-2xl border border-[#172033]/12 bg-white/80 px-3 text-[13px] font-semibold text-[#172033] outline-none transition focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/15 dark:border-white/12 dark:bg-slate-900/60 dark:text-[#e7ecf5]"
            >
              {DIAL_CODES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>

            <input
              id="phone-number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={localNumber}
              onChange={(event) => setLocalNumber(event.target.value)}
              className="h-12 w-full rounded-2xl border border-[#172033]/12 bg-white/80 px-4 text-[14px] text-[#172033] outline-none transition placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/15 dark:border-white/12 dark:bg-slate-900/60 dark:text-[#e7ecf5] dark:placeholder:text-[#8494ac]"
            />
          </div>
          <p className="mt-1.5 text-[11.5px] text-[#64748b] dark:text-[#8494ac]">
            We will text you a one-time verification code. Standard SMS rates apply.
          </p>
        </div>

        <button
          type="submit"
          disabled={sending}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1d4ed8] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#1d4ed8] transition-all hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
          ) : (
            <>
              Send verification code
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleVerify} className="space-y-4" noValidate>
      {notice && !error && <AuthAlert variant="success">{notice}</AuthAlert>}
      {error && <AuthAlert variant="error">{error}</AuthAlert>}

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="otp-code"
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#475569] dark:text-[#9aa7bd]"
          >
            Verification code
          </label>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-[#475569] dark:text-[#9aa7bd]">
            <ShieldCheck className="h-3 w-3 text-[#1d4ed8]" />
            {formatPhone(dialCode, localNumber)}
          </span>
        </div>

        <div className="relative">
          <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
          <input
            id="otp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="• • • • • •"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            className="h-12 w-full rounded-2xl border border-[#172033]/12 bg-white/80 pl-10 pr-4 text-[16px] font-bold tracking-[0.4em] text-[#172033] outline-none transition placeholder:tracking-[0.2em] placeholder:text-[#c3ccdb] focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/15 dark:border-white/12 dark:bg-slate-900/60 dark:text-[#e7ecf5]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={verifying}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1d4ed8] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#1d4ed8] transition-all hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {verifying ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
        ) : (
          <>
            Verify and continue
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <div className="flex items-center justify-between text-[11.5px]">
        <button
          type="button"
          onClick={() => {
            setStep('phone');
            setCode('');
            setError(null);
            setNotice(null);
          }}
          className="flex cursor-pointer items-center gap-1 font-semibold text-[#475569] transition hover:text-[#172033] dark:text-[#9aa7bd] dark:hover:text-[#e7ecf5]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Change number
        </button>

        <button
          type="button"
          onClick={() => handleSend()}
          disabled={secondsLeft > 0 || sending}
          className="cursor-pointer font-semibold text-[#1d4ed8] transition hover:text-[#1e40af] disabled:cursor-not-allowed disabled:text-[#64748b] dark:disabled:text-[#6c7891]"
        >
          {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend code'}
        </button>
      </div>
    </form>
  );
};
