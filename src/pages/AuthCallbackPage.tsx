import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthAlert } from '../components/auth/AuthAlert';
import { useAuth } from '../context/AuthContext';
import { navigate } from '../lib/router';

export const AuthCallbackPage: React.FC = () => {
  const { completeOAuthSignIn } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const run = async () => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const query = new URLSearchParams(window.location.search);
      const providerError =
        hash.get('error_description') || query.get('error_description') || query.get('error');

      if (providerError) {
        setError(decodeURIComponent(providerError.replace(/\+/g, ' ')));
        return;
      }

      const result = await completeOAuthSignIn();
      if (result.error) {
        setError(result.error);
        return;
      }

      navigate('/app', { replace: true });
    };

    run();
  }, [completeOAuthSignIn]);

  if (error) {
    return (
      <AuthShell
        eyebrow="Sign-in problem"
        title="We couldn't finish signing you in"
        subtitle="The Google handshake did not complete, or the link has expired."
        footer={
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="cursor-pointer font-bold text-[#1d4ed8] transition hover:text-[#1e40af]"
          >
            Back to sign in
          </button>
        }
      >
        <div className="space-y-5">
          <AuthAlert variant="error">{error}</AuthAlert>
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1d4ed8] text-[13.5px] font-bold text-white shadow-[0_16px_36px_-18px_#1d4ed8] transition-all hover:bg-[#2563eb]"
          >
            Try another sign-in method
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="One moment"
      title="Verifying your Google account"
      subtitle="Hang tight while we create your CarSuggest session."
    >
      <div className="flex flex-col items-center gap-4 py-6">
        <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#1d4ed8]/25 border-t-[#1d4ed8]" />
        <p className="text-[12.5px] text-[#475569] dark:text-[#9aa7bd]">
          This usually takes less than two seconds.
        </p>
      </div>
    </AuthShell>
  );
};
