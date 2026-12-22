import { Clock3, LoaderCircle, LogOut, RefreshCw, ShieldAlert, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AccessibilityControls } from './components/AccessibilityControls';
import { RoyalBackToTop } from './components/RoyalBackToTop';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { AppStateProvider } from './context/AppStateContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPortal } from './pages/AdminPortal';
import { ArtisanPortal } from './pages/ArtisanPortal';
import { AuthPage } from './pages/AuthPage';
import { NotFound } from './pages/NotFound';
import { PortalLanding } from './pages/PortalLanding';
import { ProfilePage } from './pages/ProfilePage';
import { TravelerPortal } from './pages/TravelerPortal';
import type { Portal } from './types';

function ArtisanApprovalGate() {
  const { user, refreshProfile, signOut } = useAuth();
  const isRejected = user?.approvalStatus === 'rejected';

  return (
    <div className="paper-texture flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <main className="w-full max-w-md overflow-hidden rounded-[30px] border border-border bg-card shadow-lifted">
        <div
          className={`px-6 py-7 text-primary-foreground ${isRejected ? 'bg-destructive' : 'bg-primary'}`}
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-foreground/15">
            {isRejected ? <XCircle className="size-6" /> : <Clock3 className="size-6 text-heritage" />}
          </span>
          <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.18em] text-primary-foreground/80">
            Artisan Verification Gate
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            {isRejected ? 'Application rejected' : 'Awaiting admin approval'}
          </h1>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-sm leading-6 text-muted-foreground">
            {isRejected
              ? 'Your artisan license verification was not approved. Please contact the admin team to resubmit your details.'
              : 'Thank you for applying to join Beyond the Palace. Your artisan account cannot be opened until our admin verifies your uploaded artisan license.'}
          </p>

          {user?.licenseFileName && (
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-background p-3 text-xs font-semibold">
              <ShieldAlert className="size-4 shrink-0 text-primary" />
              <span className="truncate">Uploaded license: {user.licenseFileName}</span>
            </div>
          )}

          {isRejected && user?.rejectionReason && (
            <p className="rounded-2xl bg-destructive/10 p-3 text-xs font-semibold text-destructive">
              Reason: {user.rejectionReason}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="pressable flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground"
            >
              <RefreshCw className="size-4" /> Check approval status
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="pressable flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-background text-xs font-bold text-foreground"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function PortalGuard({ portal, children }: { portal: Portal; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="paper-texture flex min-h-screen items-center justify-center bg-background">
        <LoaderCircle className="size-7 animate-spin text-primary" />
      </div>
    );
  }
  if (!user) {
    const loginPath =
      portal === 'admin'
        ? '/admin/login'
        : portal === 'artisan'
          ? '/artisan/login'
          : '/traveler/login';
    return <Navigate to={loginPath} replace />;
  }
  if (user.portal !== portal) {
    const fallback =
      user.portal === 'admin'
        ? '/admin'
        : user.portal === 'artisan'
          ? '/artisan'
          : '/traveler';
    return <Navigate to={fallback} replace />;
  }
  if (portal === 'artisan' && user.approvalStatus !== 'approved') {
    return <ArtisanApprovalGate />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AccessibilityProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppStateProvider>
            <Routes>
            <Route path="/" element={<PortalLanding />} />
            <Route path="/auth" element={<PortalLanding />} />
            <Route path="/traveler/login" element={<AuthPage portal="traveler" />} />
            <Route path="/artisan/login" element={<AuthPage portal="artisan" />} />
            {/* Hidden admin portal routes — not linked in public UI */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <PortalGuard portal="admin">
                  <AdminPortal />
                </PortalGuard>
              }
            />
            <Route
              path="/traveler"
              element={
                <PortalGuard portal="traveler">
                  <TravelerPortal />
                </PortalGuard>
              }
            />
            <Route
              path="/traveler/profile"
              element={
                <PortalGuard portal="traveler">
                  <ProfilePage portal="traveler" />
                </PortalGuard>
              }
            />
            <Route
              path="/artisan"
              element={
                <PortalGuard portal="artisan">
                  <ArtisanPortal />
                </PortalGuard>
              }
            />
            <Route
              path="/artisan/profile"
              element={
                <PortalGuard portal="artisan">
                  <ProfilePage portal="artisan" />
                </PortalGuard>
              }
            />
            <Route path="*" element={<NotFound />} />
            </Routes>
            <AccessibilityControls />
            <RoyalBackToTop />
            <Toaster position="top-center" closeButton />
          </AppStateProvider>
        </AuthProvider>
      </BrowserRouter>
    </AccessibilityProvider>
  );
}
