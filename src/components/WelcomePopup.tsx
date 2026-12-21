import { Compass, Landmark, Navigation, QrCode, Sparkles, X } from 'lucide-react';
import { useEffect } from 'react';

export function WelcomePopup({
  open,
  onClose,
}: {
  open: boolean;
  onClose: (dontShowAgain?: boolean) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fade-enter fixed inset-0 z-[1200] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose(false);
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Welcome to Beyond the Palace"
        className="drawer-enter relative w-full max-w-md overflow-hidden rounded-[30px] border border-border bg-popover shadow-lifted"
      >
        <div className="relative overflow-hidden bg-primary px-6 pb-6 pt-7 text-primary-foreground">
          <div className="absolute -right-10 -top-10 size-36 rounded-full border border-primary-foreground/15" />
          <div className="absolute -bottom-12 -left-8 size-32 rounded-full bg-heritage/20 blur-xl" />

          <button
            type="button"
            onClick={() => onClose(false)}
            aria-label="Close welcome dialog"
            className="pressable absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
          >
            <X className="size-4" />
          </button>

          <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-heritage">
            <Sparkles className="size-3" /> Mysuru Heritage Guide
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.03em]">
            Welcome to <span className="italic text-heritage">Beyond the Palace</span>
          </h2>
          <p className="mt-2 text-xs leading-5 text-primary-foreground/80">
            Explore real Mysuru craft studios, heritage trails, and verified makers — with zero
            platform commission.
          </p>
        </div>

        <div className="space-y-3 p-6">
          <div className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-3.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ochre-soft text-primary">
              <Compass className="size-4" />
            </span>
            <div>
              <p className="text-xs font-extrabold">Discover verified studios</p>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                Search by craft, neighborhood, budget, and traveler ratings.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-3.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ochre-soft text-primary">
              <Landmark className="size-4" />
            </span>
            <div>
              <p className="text-xs font-extrabold">Fill the Mysuru Palace trail</p>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                Build a slow itinerary, mark stops visited, and unlock heritage badges.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-3.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-soft text-live">
              <Navigation className="size-4" />
            </span>
            <div>
              <p className="text-xs font-extrabold">Live satellite routes &amp; camera QR</p>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                Traffic appears once you start moving, and the live camera verifies Craft QR seals.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-3.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-soft text-live">
              <QrCode className="size-4" />
            </span>
            <div>
              <p className="text-xs font-extrabold">Separate secure portals</p>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                Sign in as a Traveler or apply as an Artisan with your license for verification.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={() => onClose(true)}
              className="pressable flex min-h-12 w-full items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-paper"
            >
              Start exploring Mysuru
            </button>
            <button
              type="button"
              onClick={() => onClose(false)}
              className="min-h-9 w-full text-[11px] font-semibold text-muted-foreground hover:text-foreground"
            >
              Close for now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
