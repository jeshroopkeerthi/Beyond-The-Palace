import { ArrowRight, Compass, HelpCircle, MapPin, QrCode, Satellite, ShieldCheck, Store } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { SplashIntro } from '../components/SplashIntro';
import { WelcomePopup } from '../components/WelcomePopup';

export function PortalLanding() {
  const [showSplash, setShowSplash] = useState(true);
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#F9F6F0]">
      {showSplash && <SplashIntro onDone={handleSplashDone} />}

      <div className="grid min-h-screen w-full lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left cover panel — Deep Olive */}
        <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#3D462B] via-[#313922] to-[#1F2416] px-7 py-8 text-[#F9F6F0] sm:px-12 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-white/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-[#C69C46]/20 blur-3xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F9F6F0] backdrop-blur-sm">
              <MapPin className="size-3.5 text-[#C69C46]" /> Mysuru, India
            </span>
            <button
              type="button"
              onClick={() => setWelcomeOpen(true)}
              className="pressable inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-[11px] font-bold text-[#F9F6F0] backdrop-blur-sm transition-colors duration-200 hover:bg-white/25"
            >
              <HelpCircle className="size-3.5 text-[#C69C46]" /> How it works
            </button>
          </div>

          <div className="relative z-10 mt-14 lg:mt-0">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#C69C46]">
              Beyond The Palace
            </p>
            <h1 className="mt-3 font-display text-[50px] font-medium leading-[0.97] tracking-[-0.03em] text-white sm:text-[66px]">
              Heritage
              <br />
              Explorer
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/90 sm:text-base">
              Uncover hidden gems, verified local artisans, live satellite trails, and authentic
              provenance across Mysuru.
            </p>

            {/* Key metrics visible without interaction */}
            <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-white/25 pt-5">
              <div>
                <p className="numeric font-display text-2xl font-semibold text-white">0%</p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/75">
                  Commission
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-white">Live</p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/75">
                  Studio Status
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-white">2</p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/75">
                  Portals
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-white/90">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5">
              <Satellite className="size-3 text-[#F0C259]" /> Satellite routes
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5">
              <QrCode className="size-3 text-[#F0C259]" /> Camera QR verify
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5">
              <ShieldCheck className="size-3 text-[#F0C259]" /> Licensed makers
            </span>
          </div>
        </aside>

        {/* Right Raw Silk Ivory portal selection panel */}
        <main className="flex flex-col items-center justify-center bg-[#F9F6F0] px-6 py-10 sm:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="font-display text-[38px] font-bold leading-none tracking-[-0.03em] text-[#3D462B]">
                Beyond <span className="text-[#C69C46]">The Palace</span>
              </p>
              <h2 className="mt-5 font-display text-[28px] font-medium tracking-[-0.02em] text-[#23211D]">
                Welcome Back
              </h2>
              <p className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#6B754E]">
                Choose Your Portal to Enter
              </p>
            </div>

            <div className="space-y-4">
              <Link
                to="/traveler/login"
                className="card-interactive group block rounded-3xl border border-[#DFD6C3] bg-[#F2EDE2] p-5 transition-colors hover:border-[#C69C46] hover:bg-white"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#3D462B] text-[#C69C46]">
                    <Compass className="size-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-2xl font-medium text-[#23211D]">
                      Traveler Portal
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#5C584E]">
                      Discover top-rated studios, fill the Mysuru Palace trail, scan craft QR tags,
                      and navigate live.
                    </p>
                  </div>
                </div>
                <span className="mt-4 flex min-h-12 w-full items-center justify-between rounded-full bg-[#C69C46] px-5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#23211D] transition-colors group-hover:bg-[#B88F3B]">
                  Enter as Traveler
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>

              <Link
                to="/artisan/login"
                className="card-interactive group block rounded-3xl border border-[#DFD6C3] bg-[#F2EDE2] p-5 transition-colors hover:border-[#C69C46] hover:bg-white"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#6B754E]/20 text-[#3D462B]">
                    <Store className="size-6 text-[#3D462B]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-2xl font-medium text-[#23211D]">
                      Artisan Portal
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#5C584E]">
                      Apply with your artisan license, list artifact price ranges, manage walk-ins,
                      and issue QR tags.
                    </p>
                  </div>
                </div>
                <span className="mt-4 flex min-h-12 w-full items-center justify-between rounded-full bg-[#3D462B] px-5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#F9F6F0] group-hover:bg-[#2F3721]">
                  Enter as Artisan
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </div>

            <p className="mt-7 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B754E]">
              Where travelers meet the hands that shape Mysuru
            </p>
          </div>
        </main>
      </div>

      <WelcomePopup open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />
    </div>
  );
}
