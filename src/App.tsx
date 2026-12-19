import { LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppStateProvider } from './context/AppStateContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ArtisanPortal } from './pages/ArtisanPortal';
import { AuthPage } from './pages/AuthPage';
import { NotFound } from './pages/NotFound';
import { PortalLanding } from './pages/PortalLanding';
import { ProfilePage } from './pages/ProfilePage';
import { TravelerPortal } from './pages/TravelerPortal';
import type { Portal } from './types';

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
    return <Navigate to={portal === 'traveler' ? '/traveler/login' : '/artisan/login'} replace />;
  }
  if (user.portal !== portal) {
    return <Navigate to={user.portal === 'traveler' ? '/traveler' : '/artisan'} replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <AppStateProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PortalLanding />} />
            <Route path="/auth" element={<PortalLanding />} />
            <Route path="/traveler/login" element={<AuthPage portal="traveler" />} />
            <Route path="/artisan/login" element={<AuthPage portal="artisan" />} />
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
          <Toaster position="top-center" closeButton />
        </BrowserRouter>
      </AppStateProvider>
    </AuthProvider>
  );
}
