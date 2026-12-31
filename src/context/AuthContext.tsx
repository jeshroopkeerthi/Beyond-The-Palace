import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getActivePortalFromPath, getSupabaseForPortal, isSupabaseConfigured } from '../lib/supabase';
import type { ArtisanApprovalStatus, AuthUser, Portal } from '../types';

interface SignUpLicenseInput {
  licenseFileName?: string;
  licenseDataUrl?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string, portal: Portal) => Promise<void>;
  signUp: (
    displayName: string,
    email: string,
    password: string,
    portal: Portal,
    license?: SignUpLicenseInput,
  ) => Promise<string | null>;
  signInWithGoogle: (portal: Portal) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function resolveProfile(
  portalClient: NonNullable<ReturnType<typeof getSupabaseForPortal>>,
  userId: string,
  email: string,
  meta: Record<string, unknown>,
  fallbackPortal?: Portal,
): Promise<AuthUser> {
  const { data } = await portalClient
    .from('profiles')
    .select('display_name, portal, email, approval_status, license_file_name, license_data_url, rejection_reason')
    .eq('id', userId)
    .maybeSingle();

  if (
    data &&
    (data.portal === 'traveler' || data.portal === 'artisan' || data.portal === 'admin')
  ) {
    const approvalStatus: ArtisanApprovalStatus =
      data.portal === 'artisan'
        ? data.approval_status === 'approved' || data.approval_status === 'rejected'
          ? data.approval_status
          : 'pending'
        : 'approved';

    return {
      id: userId,
      email: data.email || email,
      displayName:
        data.display_name ||
        (typeof meta.display_name === 'string' ? meta.display_name : '') ||
        email.split('@')[0] ||
        'Member',
      portal: data.portal,
      approvalStatus,
      licenseFileName:
        data.license_file_name ||
        (typeof meta.license_file_name === 'string' ? meta.license_file_name : undefined),
      licenseDataUrl:
        data.license_data_url ||
        (typeof meta.license_data_url === 'string' ? meta.license_data_url : undefined),
      rejectionReason: data.rejection_reason ?? undefined,
    };
  }

  const metaPortal: Portal =
    meta.portal === 'artisan' || meta.portal === 'traveler' || meta.portal === 'admin'
      ? meta.portal
      : (fallbackPortal ?? 'traveler');
  const metaApproval: ArtisanApprovalStatus =
    metaPortal === 'artisan'
      ? meta.approval_status === 'approved' || meta.approval_status === 'rejected'
        ? meta.approval_status
        : 'pending'
      : 'approved';

  return {
    id: userId,
    email,
    displayName:
      (typeof meta.display_name === 'string' && meta.display_name) ||
      (typeof meta.full_name === 'string' && meta.full_name) ||
      email.split('@')[0] ||
      'Member',
    portal: metaPortal,
    approvalStatus: metaApproval,
    licenseFileName:
      typeof meta.license_file_name === 'string' ? meta.license_file_name : undefined,
    licenseDataUrl: typeof meta.license_data_url === 'string' ? meta.license_data_url : undefined,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const activePortal = getActivePortalFromPath(pathname);
  const supabase = getSupabaseForPortal(activePortal);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  useEffect(() => {
    // If the user leaves the /admin URL for any other route, immediately clear
    // the admin session so returning to /admin always requires a fresh login.
    if (activePortal !== 'admin' && typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem('btp-auth-admin');
        window.localStorage.removeItem('btp-auth-admin');
      } catch {
        // Ignore storage errors
      }
      const adminClient = getSupabaseForPortal('admin');
      if (adminClient) {
        void adminClient.auth.signOut({ scope: 'local' });
      }
    }

    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return;
      if (session?.user) {
        const pendingPortal = sessionStorage.getItem(`btp-portal-${activePortal}`) as Portal | null;
        const resolved = await resolveProfile(
          supabase,
          session.user.id,
          session.user.email ?? '',
          (session.user.user_metadata ?? {}) as Record<string, unknown>,
          pendingPortal === 'artisan' || pendingPortal === 'traveler' || pendingPortal === 'admin'
            ? pendingPortal
            : activePortal,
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
        const pendingPortal = sessionStorage.getItem(`btp-portal-${activePortal}`) as Portal | null;
        const resolved = await resolveProfile(
          supabase,
          session.user.id,
          session.user.email ?? '',
          (session.user.user_metadata ?? {}) as Record<string, unknown>,
          pendingPortal === 'artisan' || pendingPortal === 'traveler' || pendingPortal === 'admin'
            ? pendingPortal
            : activePortal,
        );
        if (active) {
          setUser(resolved);
          sessionStorage.removeItem(`btp-portal-${activePortal}`);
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
  }, [supabase, activePortal]);

  const signIn = useCallback(async (email: string, password: string, portal: Portal) => {
    const portalClient = getSupabaseForPortal(portal);
    if (!portalClient) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
    }
    const { data, error } = await portalClient.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    if (!data.user) throw new Error('Sign in failed. Please try again.');

    const profile = await resolveProfile(
      portalClient,
      data.user.id,
      data.user.email ?? email.trim(),
      (data.user.user_metadata ?? {}) as Record<string, unknown>,
      portal,
    );

    if (profile.portal !== portal) {
      await portalClient.auth.signOut();
      throw new Error(
        portal === 'admin'
          ? 'This account does not have admin access.'
          : 'This account belongs to another portal. Please use its own sign-in screen.',
      );
    }
    setUser(profile);
  }, []);

  const signUp = useCallback(
    async (
      displayName: string,
      email: string,
      password: string,
      portal: Portal,
      license?: SignUpLicenseInput,
    ) => {
      const portalClient = getSupabaseForPortal(portal);
      if (!portalClient) {
        throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
      }
      if (portal === 'admin') {
        throw new Error('Admin accounts cannot be created from the public site.');
      }
      if (portal === 'artisan' && (!license?.licenseFileName || !license?.licenseDataUrl)) {
        throw new Error('Please upload a copy of your artisan license to apply.');
      }

      const { data, error } = await portalClient.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            portal,
            display_name: displayName.trim(),
            ...(portal === 'artisan'
              ? {
                  approval_status: 'pending',
                  license_file_name: license?.licenseFileName ?? '',
                  license_data_url: license?.licenseDataUrl ?? '',
                }
              : {}),
          },
        },
      });
      if (error) throw error;
      if (!data.session) {
        return portal === 'artisan'
          ? 'Application submitted! Confirm your email, then wait for our admin team to verify your artisan license before your account opens.'
          : 'Check your email to confirm your account, then return here to sign in.';
      }
      if (data.user) {
        if (portal === 'artisan' && license?.licenseFileName && license?.licenseDataUrl) {
          await portalClient
            .from('profiles')
            .update({
              approval_status: 'pending',
              license_file_name: license.licenseFileName,
              license_data_url: license.licenseDataUrl,
            })
            .eq('id', data.user.id);
        }
        const profile = await resolveProfile(
          portalClient,
          data.user.id,
          data.user.email ?? email.trim(),
          (data.user.user_metadata ?? {}) as Record<string, unknown>,
          portal,
        );
        setUser(profile);
        if (portal === 'artisan') {
          return 'Application submitted! Your artisan license is now awaiting admin approval.';
        }
      }
      return null;
    },
    [],
  );

  const refreshProfile = useCallback(async () => {
    const portalClient = getSupabaseForPortal(activePortal);
    if (!portalClient) return;
    const {
      data: { session },
    } = await portalClient.auth.getSession();
    if (!session?.user) return;
    const resolved = await resolveProfile(
      portalClient,
      session.user.id,
      session.user.email ?? '',
      (session.user.user_metadata ?? {}) as Record<string, unknown>,
      activePortal,
    );
    setUser(resolved);
  }, [activePortal]);

  const signInWithGoogle = useCallback(async (portal: Portal) => {
    const portalClient = getSupabaseForPortal(portal);
    if (!portalClient) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
    }

    // Pre-check whether Google OAuth is enabled so the browser doesn't get sent
    // to Supabase's raw 400 JSON error page.
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
    if (supabaseUrl && supabaseAnonKey) {
      try {
        const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
          headers: { apikey: supabaseAnonKey },
        });
        if (res.ok) {
          const settings = (await res.json()) as { external?: { google?: boolean } };
          if (settings?.external?.google === false) {
            throw new Error(
              'Google Sign-In is not enabled yet in Supabase. Turn on Google under Authentication → Providers → Google (with your Google Cloud OAuth Client ID & Secret), or sign in with email and password.',
            );
          }
        }
      } catch (checkErr) {
        if (checkErr instanceof Error && checkErr.message.includes('Google Sign-In is not enabled')) {
          throw checkErr;
        }
        // Ignore network errors during pre-check and fall through to normal OAuth
      }
    }

    sessionStorage.setItem(`btp-portal-${portal}`, portal);
    const { error } = await portalClient.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/${portal}`,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) {
      if (error.message.toLowerCase().includes('provider is not enabled')) {
        throw new Error(
          'Google Sign-In is not enabled yet in Supabase. Turn on Google under Authentication → Providers → Google with your Google OAuth Client ID and Secret.',
        );
      }
      throw error;
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const portalClient = getSupabaseForPortal(activePortal);
    if (!portalClient) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
    }
    const { error } = await portalClient.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, [activePortal]);

  const signOut = useCallback(async () => {
    const portalClient = getSupabaseForPortal(activePortal);
    if (portalClient) {
      await portalClient.auth.signOut();
    }
    setUser(null);
  }, [activePortal]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isConfigured: isSupabaseConfigured,
      signIn,
      signUp,
      signInWithGoogle,
      resetPassword,
      refreshProfile,
      signOut,
    }),
    [user, loading, signIn, signUp, signInWithGoogle, resetPassword, refreshProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
