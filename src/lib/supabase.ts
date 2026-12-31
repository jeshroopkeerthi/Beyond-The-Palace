import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Portal } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export function getActivePortalFromPath(
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/',
): Portal {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin';
  if (pathname === '/artisan' || pathname.startsWith('/artisan/')) return 'artisan';
  return 'traveler';
}

const clients = new Map<Portal, SupabaseClient>();

/**
 * Returns an isolated Supabase client per portal so Traveler, Artisan, and Admin
 * can stay signed in simultaneously in separate browser tabs without overwriting
 * each other's auth session in localStorage.
 */
export function getSupabaseForPortal(portal: Portal): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  const existing = clients.get(portal);
  if (existing) return existing;

  // Admin uses sessionStorage so closing the browser tab immediately clears the
  // session and forces a fresh login next time.
  const storage =
    typeof window !== 'undefined'
      ? portal === 'admin'
        ? window.sessionStorage
        : window.localStorage
      : undefined;

  if (portal === 'admin' && typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem('btp-auth-admin');
    } catch {
      // Ignore storage errors
    }
  }

  const client = createClient(supabaseUrl!, supabaseAnonKey!, {
    auth: {
      storageKey: `btp-auth-${portal}`,
      storage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  clients.set(portal, client);
  return client;
}

// Default export scoped to the initial URL path (kept for convenience)
export const supabase: SupabaseClient | null = getSupabaseForPortal(getActivePortalFromPath());
