import React, { Suspense, lazy } from 'react';
import { usePathname } from './lib/router';
import { useAuth } from './context/AuthContext';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { PricingPage } from './pages/PricingPage';
import { CheckoutPage } from './pages/CheckoutPage';

// The product pulls in the full car dataset and 3D scene; keep it out of the
// auth pages' critical path.
const App = lazy(() => import('./App'));

const AppFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#f7f9fc] dark:bg-[#0b1220]">
    <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#1d4ed8]/25 border-t-[#1d4ed8]" />
  </div>
);

/**
 * The product needs an account: a visitor without a session sees the sign-in
 * page, and the app opens as soon as the session exists.
 */
const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <AppFallback />;
  if (!user) return <SignInPage />;
  return <>{children}</>;
};

/**
 * Path-based routing for the standalone auth pages. The main product lives at
 * /app and every unknown path falls through to it behind the sign-in gate.
 */
export const Root: React.FC = () => {
  const pathname = usePathname();

  switch (pathname) {
    case '/signin':
      return <SignInPage />;
    case '/signup':
      return <SignUpPage />;
    case '/forgot-password':
      return <ForgotPasswordPage />;
    case '/reset-password':
      return <ResetPasswordPage />;
    case '/auth/callback':
      return <AuthCallbackPage />;
    case '/pricing':
      return <PricingPage />;
    case '/checkout':
      return <CheckoutPage />;
    default:
      return (
        <RequireAuth>
          <Suspense fallback={<AppFallback />}>
            <App />
          </Suspense>
        </RequireAuth>
      );
  }
};
