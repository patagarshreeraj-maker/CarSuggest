import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import { Root } from './Root.tsx';
import { applyTheme, getInitialTheme } from './lib/theme';
import './index.css';

// Apply the saved colour scheme before the first paint so standalone auth
// pages match the rest of the product and never flash the wrong background.
applyTheme(getInitialTheme());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </StrictMode>
);
