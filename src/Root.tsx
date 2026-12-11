import React, { Suspense, lazy } from 'react';
import { usePathname } from './lib/router';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';

// The product pulls in the full car dataset and 3D scene; keep it out of the
// auth pages' critical path.
const App = lazy(() => import('./App'));

const AppFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#e8edf4] dark:bg-[#0a1020]">
    <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#ff5a1f]/25 border-t-[#ff5a1f]" />
  </div>
);

/**
 * Path-based routing for the standalone auth pages. The main product lives at
 * /app and every unknown path falls through to it.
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
    default:
      return (
        <Suspense fallback={<AppFallback />}>
          <App />
        </Suspense>
      );
  }
};
