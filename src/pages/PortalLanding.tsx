import { ArrowRight, Compass, MapPin, Satellite, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CraftArt } from '../components/CraftArt';

export function PortalLanding() {
  return (
    <div className="paper-texture min-h-screen bg-background">
      <header className="mx-auto flex min-h-20 w-full max-w-6xl items-center justify-between px-5 py-4">
        <div>
          <p className="font-display text-[30px] font-bold leading-none tracking-[-0.04em] text-primary">
            Beyond
          </p>
          <p className="mt-1.5 text-[8px] font-extrabold uppercase tracking-[0.2em]">
            The Palace <span className="text-heritage">•</span> Mysuru
          </p>
        </div>
        <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
          <MapPin className="size-3.5 text-primary" /> Mysuru, India
        </span>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-16 pt-10 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:pt-16">
        <section>
          <p className="section-kicker flex items-center gap-2 text-primary">
            <span className="h-px w-7 bg-heritage" /> Two doors. One living city.
          </p>
          <h1 className="mt-5 max-w-xl font-display text-[48px] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-[66px]">
            Go beyond the palace. <span className="italic text-primary">Meet its makers.</span>
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
            Follow live satellite trails to real neighborhood experiences, or welcome travelers
            into your own studio. Each journey now has its own secure portal.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 text-[10px] font-bold text-live">
            <span className="flex items-center gap-2 rounded-full bg-emerald-soft px-3 py-2">
              <Satellite className="size-3.5" /> Live location &amp; 3D satellite routes
            </span>
            <span className="rounded-full bg-ochre-soft px-3 py-2 text-primary">
              ₹0 platform commission
            </span>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2" aria-label="Choose your portal">
          <Link
            to="/traveler/login"
            className="pressable group overflow-hidden rounded-[28px] border border-border bg-card shadow-paper"
          >
            <CraftArt
              kind="ganjifa"
              className="h-44 w-full transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="p-5">
              <Compass className="size-6 text-primary" />
              <h2 className="mt-4 font-display text-2xl font-semibold">Traveler portal</h2>
              <p className="mt-2 min-h-16 text-[11px] leading-5 text-muted-foreground">
                Discover open studios, scan craft passports, and navigate with your live
                location.
              </p>
              <span className="mt-5 flex min-h-11 items-center justify-between rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground">
                Enter as traveler <ArrowRight className="size-4" />
              </span>
            </div>
          </Link>

          <Link
            to="/artisan/login"
            className="pressable group overflow-hidden rounded-[28px] border border-border bg-card shadow-paper sm:mt-10"
          >
            <CraftArt
              kind="inlay"
              className="h-44 w-full transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="p-5">
              <Store className="size-6 text-primary" />
              <h2 className="mt-4 font-display text-2xl font-semibold">Artisan portal</h2>
              <p className="mt-2 min-h-16 text-[11px] leading-5 text-muted-foreground">
                Manage your walk-ins, direct bookings, studio hours, and provenance QR tags.
              </p>
              <span className="mt-5 flex min-h-11 items-center justify-between rounded-full bg-foreground px-4 text-xs font-bold text-background">
                Enter as artisan <ArrowRight className="size-4" />
              </span>
            </div>
          </Link>
        </section>
      </main>

      <footer className="px-5 pb-8 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        Where travelers meet the hands that shape Mysuru.
      </footer>
    </div>
  );
}
