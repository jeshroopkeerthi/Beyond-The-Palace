import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AuthUser, Portal } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string, portal: Portal) => Promise<void>;
  signUp: (displayName: string, email: string, password: string, portal: Portal) => Promise<string | null>;
  signInWithGoogle: (portal: Portal) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function resolveProfile(userId: string, email: string, meta: Record<string, unknown>, fallbackPortal?: Portal): Promise<AuthUser> {
  if (supabase) {
    const { data } = await supabase
      .from('profiles')
      .select('display_name, portal, email')
      .eq('id', userId)
      .maybeSingle();

    if (data && (data.portal === 'traveler' || data.portal === 'artisan')) {
      return {
        id: userId,
        email: data.email || email,
        displayName:
          data.display_name ||
          (typeof meta.display_name === 'string' ? meta.display_name : '') ||
          email.split('@')[0] ||
          'Member',
        portal: data.portal,
      };
    }
  }

  const metaPortal = meta.portal === 'artisan' || meta.portal === 'traveler' ? meta.portal : fallbackPortal ?? 'traveler';
  return {
    id: userId,
    email,
    displayName:
      (typeof meta.display_name === 'string' && meta.display_name) ||
      (typeof meta.full_name === 'string' && meta.full_name) ||
      email.split('@')[0] ||
      'Member',
    portal: metaPortal,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return;
      if (session?.user) {
        const pendingPortal = sessionStorage.getItem('btp-portal') as Portal | null;
        const resolved = await resolveProfile(
          session.user.id,
          session.user.email ?? '',
          (session.user.user_metadata ?? {}) as Record<string, unknown>,
          pendingPortal === 'artisan' || pendingPortal === 'traveler' ? pendingPortal : undefined,
        );
        if (active) setUser(resolved);
      } else {
        setUser(null);
      }
      if (active) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      if (session?.user) {
        const pendingPortal = sessionStorage.getItem('btp-portal') as Portal | null;
        const resolved = await resolveProfile(
          session.user.id,
          session.user.email ?? '',
          (session.user.user_metadata ?? {}) as Record<string, unknown>,
          pendingPortal === 'artisan' || pendingPortal === 'traveler' ? pendingPortal : undefined,
        );
        if (active) {
          setUser(resolved);
          sessionStorage.removeItem('btp-portal');
        }
      } else {
        setUser(null);
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string, portal: Portal) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    if (!data.user) throw new Error('Sign in failed. Please try again.');

    const profile = await resolveProfile(
      data.user.id,
      data.user.email ?? email.trim(),
      (data.user.user_metadata ?? {}) as Record<string, unknown>,
      portal,
    );

    if (profile.portal !== portal) {
      await supabase.auth.signOut();
      throw new Error('This account belongs to the other portal. Please use its own sign-in screen.');
    }
    setUser(profile);
  }, []);

  const signUp = useCallback(async (displayName: string, email: string, password: string, portal: Portal) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          portal,
          display_name: displayName.trim(),
        },
      },
    });
    if (error) throw error;
    if (!data.session) {
      return 'Check your email to confirm your account, then return here to sign in.';
    }
    if (data.user) {
      const profile = await resolveProfile(
        data.user.id,
        data.user.email ?? email.trim(),
        (data.user.user_metadata ?? {}) as Record<string, unknown>,
        portal,
      );
      setUser(profile);
    }
    return null;
  }, []);

  const signInWithGoogle = useCallback(async (portal: Portal) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
    }
    sessionStorage.setItem('btp-portal', portal);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/${portal}`,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) throw error;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isConfigured: isSupabaseConfigured,
      signIn,
      signUp,
      signInWithGoogle,
      resetPassword,
      signOut,
    }),
    [user, loading, signIn, signUp, signInWithGoogle, resetPassword, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
