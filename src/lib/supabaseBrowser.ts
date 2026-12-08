import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface AuthConfig {
  configured: boolean;
  url: string | null;
  anonKey: string | null;
  appUrl: string;
}

const FALLBACK_CONFIG: AuthConfig = {
  configured: false,
  url: null,
  anonKey: null,
  appUrl: typeof window === 'undefined' ? '' : window.location.origin,
};

let configRequest: Promise<AuthConfig> | null = null;
let browserClient: SupabaseClient | null = null;

/**
 * Reads the public Supabase settings from the backend. Only the publishable
 * anon key is returned — the service-role key never reaches the browser.
 */
export function loadAuthConfig(): Promise<AuthConfig> {
  if (!configRequest) {
    configRequest = fetch('/api/auth/config')
      .then((res) => (res.ok ? (res.json() as Promise<AuthConfig>) : FALLBACK_CONFIG))
      .catch(() => FALLBACK_CONFIG);
  }
  return configRequest;
}

/** Supabase client used only for browser-side OAuth (Google) redirects. */
export async function getBrowserSupabase(): Promise<SupabaseClient | null> {
  if (browserClient) return browserClient;

  const config = await loadAuthConfig();
  if (!config.url || !config.anonKey) return null;

  try {
    browserClient = createClient(config.url, config.anonKey, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: false,
        storageKey: 'carsuggest-supabase-oauth',
      },
    });
  } catch {
    browserClient = null;
  }

  return browserClient;
}

export async function isGoogleEnabled(): Promise<boolean> {
  const config = await loadAuthConfig();
  return Boolean(config.url && config.anonKey);
}
