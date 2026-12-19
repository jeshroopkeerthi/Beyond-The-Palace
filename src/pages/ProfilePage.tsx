import { ArrowLeft, ArrowRightLeft, Compass, LogOut, ShieldCheck, Store } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PortalHeader } from '../components/PortalHeader';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import type { Portal } from '../types';

export function ProfilePage({ portal }: { portal: Portal }) {
  const { user, signOut } = useAuth();
  const { bookings, trailIds, crafts } = useAppState();
  const navigate = useNavigate();

  const isTraveler = portal === 'traveler';
  const backPath = isTraveler ? '/traveler' : '/artisan';
  const otherLogin = isTraveler ? '/artisan/login' : '/traveler/login';

  return (
    <div className="paper-texture min-h-screen bg-background">
      <PortalHeader portal={portal} />
      <main className="mx-auto w-full max-w-md px-4 pb-16 pt-6">
        <Link
          to={backPath}
          className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-primary"
        >
          <ArrowLeft className="size-4" /> Back to {portal} portal
        </Link>

        <section className="mt-3 overflow-hidden rounded-[28px] border border-border bg-card shadow-paper">
          <div className="bg-primary px-6 py-7 text-primary-foreground">
            <div className="flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-foreground/15 font-display text-2xl font-semibold text-heritage">
                {(user?.displayName ?? portal).charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-heritage">
                  {isTraveler ? 'Traveler Account' : 'Artisan Account'}
                </p>
                <h1 className="mt-1 truncate font-display text-2xl font-semibold">
                  {user?.displayName ?? ''}
                </h1>
                <p className="truncate text-[11px] text-primary-foreground/75">
                  {user?.email ?? ''}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="numeric grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-background p-4">
                {isTraveler ? (
                  <Compass className="mx-auto size-4 text-primary" />
                ) : (
                  <Store className="mx-auto size-4 text-primary" />
                )}
                <p className="mt-2 text-xl font-extrabold text-primary">
                  {isTraveler ? trailIds.length : crafts.length}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-muted-foreground">
                  {isTraveler ? 'Trail stops' : 'Craft QR tags'}
                </p>
              </div>
              <div className="rounded-2xl bg-background p-4">
                <ShieldCheck className="mx-auto size-4 text-live" />
                <p className="mt-2 text-xl font-extrabold text-live">{bookings.length}</p>
                <p className="mt-1 text-[10px] font-semibold text-muted-foreground">
                  {isTraveler ? 'Direct passes' : 'Direct bookings'}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                to={otherLogin}
                onClick={() => {
                  void signOut();
                }}
                className="pressable flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-background text-xs font-bold text-foreground"
              >
                <ArrowRightLeft className="size-4 text-primary" />
                Switch to {isTraveler ? 'Artisan' : 'Traveler'} portal
              </Link>

              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  navigate('/');
                }}
                className="pressable flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground"
              >
                <LogOut className="size-4" /> Sign out
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
