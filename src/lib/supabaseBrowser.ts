import type { SupabaseClient } from '@supabase/supabase-js';

export interface AuthConfig {
  configured: boolean;
  url: string | null;
  anonKey: string | null;
  appUrl: string;
}

const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || null;
const envAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || null;

const FALLBACK_CONFIG: AuthConfig = {
  configured: Boolean(envUrl && envAnonKey),
  url: envUrl,
  anonKey: envAnonKey,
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
      .then(async (res) => {
        if (!res.ok) return FALLBACK_CONFIG;
        const data = (await res.json()) as AuthConfig;
        return {
          ...data,
          url: data.url || envUrl,
          anonKey: data.anonKey || envAnonKey,
        };
      })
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
    // Imported on demand: the SDK is only needed once someone starts a Google
    // redirect, so auth pages should not download it.
    const { createClient } = await import('@supabase/supabase-js');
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
