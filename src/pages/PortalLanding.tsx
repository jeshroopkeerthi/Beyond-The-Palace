import { ArrowDown, ArrowRight, Compass, HelpCircle, MapPin, Store } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChapterIndicator } from '../components/ChapterIndicator';
import {
  ImageReveal,
  MagneticButton,
  ParallaxFrame,
  SplitHeadline,
  TiltGlareCard,
} from '../components/EditorialMotion';
import { GoldenThread } from '../components/GoldenThread';
import {
  CornerFlourish,
  FloralMotifDivider,
  HandArrow,
  PalaceArchBorder,
} from '../components/HeritageOrnaments';
import { JournalPhoto } from '../components/JournalPhoto';
import { RoyalArchive } from '../components/RoyalArchive';
import { SplashIntro } from '../components/SplashIntro';
import { WelcomePopup } from '../components/WelcomePopup';

const POSTCARD_SEEN_KEY = 'btp-postcard-seen';
const CHAPTERS = [
  { id: 'cover', page: '00', title: 'POSTCARD' },
  { id: 'the-unseen', page: '01', title: 'THE UNSEEN' },
  { id: 'the-makers', page: '02', title: 'THE MAKERS' },
  { id: 'royal-archive', page: '03', title: 'ROYAL ARCHIVE' },
  { id: 'the-stories', page: '04', title: 'THE STORIES' },
];

export function PortalLanding() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(POSTCARD_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  const handleSplashDone = useCallback(() => {
    try {
      sessionStorage.setItem(POSTCARD_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setShowSplash(false);
  }, []);

  const scrollToExplore = () => {
    document.getElementById('the-unseen')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="cover" className="postcard-paper min-h-screen overflow-x-clip text-[#2A1A10]">
      <GoldenThread />
      <ChapterIndicator chapters={CHAPTERS} />
      {showSplash && <SplashIntro onDone={handleSplashDone} />}

      {/* Minimal Editorial Masthead */}
      <header className="sticky top-0 z-40 border-b border-[#3B2416]/15 bg-[#F4EBD9]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.png"
              alt="Beyond the Palace emblem"
              className="size-9 rounded-full border border-[#B8893B]/60 bg-[#F4EBD9] object-cover"
            />
            <div>
              <p className="font-display text-lg font-bold leading-none tracking-[-0.02em] text-[#3B2416]">
                Beyond the Palace
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#9E2B25]">
                Mysuru Travel Journal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setWelcomeOpen(true)}
              className="pressable inline-flex items-center gap-1.5 border border-[#3B2416]/25 bg-[#F8F1E2] px-3 py-1.5 text-xs font-semibold text-[#3B2416] hover:border-[#B8893B]"
            >
              <HelpCircle className="size-3.5 text-[#9E2B25]" />
              <span className="hidden sm:inline">How it works</span>
            </button>
            <span className="hidden items-center gap-1 text-xs italic text-[#5C4332] md:flex">
              <MapPin className="size-3.5 text-[#9E2B25]" /> 12.3052° N, 76.6552° E
            </span>
          </div>
        </div>
      </header>

      {/* HERO — Vintage Postcard Cover */}
      <section className="relative mx-auto max-w-6xl px-5 pb-16 pt-10 sm:pt-14 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#9E2B25]">
              <span>Issue No. 01</span>
              <span className="h-px w-8 bg-[#9E2B25]" />
              <span>Mysuru, Karnataka</span>
            </p>

            <h1 className="mt-5 font-display text-[44px] font-bold leading-[1.02] tracking-[-0.025em] text-[#2A1A10] sm:text-[62px] lg:text-[68px]">
              <SplitHeadline text="Dear Traveller, Mysuru has a secret..." />
            </h1>

            <p className="font-hand mt-4 text-2xl text-[#9E2B25] sm:text-3xl">
              — turn past the palace gates &amp; linger in the quiet lanes.
            </p>

            <p className="mt-4 max-w-xl text-lg leading-7 text-[#5C4332]">
              An intimate field journal of old streets, home galleries, stone carvers, doll
              museums, and living workshops — stitched together with real locations and zero
              middlemen.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <MagneticButton>
                <button type="button" onClick={scrollToExplore} className="stamp-btn cursor-pointer">
                  <span>Explore</span>
                  <ArrowDown className="size-4" />
                </button>
              </MagneticButton>

              <Link
                to="/traveler/login"
                className="font-display text-sm font-semibold text-[#3B2416] underline decoration-[#B8893B] underline-offset-4 hover:text-[#9E2B25]"
              >
                Open Traveler Portal →
              </Link>
            </div>
          </div>

          {/* Overlapping Vintage Postcard Collage */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <ParallaxFrame offset={18} className="relative z-10">
              <div className="relative border-4 border-[#F8F1E2] bg-[#F8F1E2] p-2 shadow-lifted sm:-rotate-1">
                <JournalPhoto
                  src="/images/mysuru-palace-vintage.jpg"
                  alt="Vintage view of Mysuru Palace heritage architecture"
                  placeholderLabel="Vintage Mysuru Palace"
                  fileHint="public/images/mysuru-palace-vintage.jpg"
                  locationLabel="Amba Vilas Palace · Mysuru"
                  className="aspect-[4/3] w-full"
                />
                <p className="mt-2 flex items-center justify-between px-1 font-hand text-xl text-[#3B2416]">
                  <span>Morning light near Amba Vilas</span>
                  <span className="text-sm text-[#9E2B25]">Est. 1912</span>
                </p>
              </div>
            </ParallaxFrame>

            {/* Small overlapping second photograph (reduces overlap on tiny screens) */}
            <div className="relative z-20 mt-4 flex items-start gap-3 sm:-mt-16 sm:ml-auto sm:w-[58%] sm:rotate-2">
              <div className="w-full border-4 border-[#F8F1E2] bg-[#F8F1E2] p-1.5 shadow-lifted">
                <JournalPhoto
                  src="/images/devaraja-market-vintage.jpg"
                  alt="Historic lane and flower stalls of Devaraja Market, Mysuru"
                  placeholderLabel="Devaraja Market Lane"
                  fileHint="public/images/devaraja-market-vintage.jpg"
                  locationLabel="Devaraja Market · Sayyaji Rao Rd"
                  className="aspect-[4/3] w-full"
                />
                <p className="mt-1 px-1 font-hand text-lg text-[#5C4332]">
                  Jasmine, kumkum &amp; old arcades
                </p>
              </div>
            </div>

            <div className="mt-3 hidden items-center justify-end gap-1 sm:flex">
              <span className="font-hand text-xl text-[#9E2B25]">follow the old road</span>
              <HandArrow className="rotate-6" />
            </div>
          </div>
        </div>
      </section>

      <PalaceArchBorder />

      {/* SECTION 01 — DARK HERITAGE BROWN: THE UNSEEN */}
      <section
        id="the-unseen"
        className="relative bg-[#3B2416] px-5 py-16 text-[#F4EBD9] sm:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B8893B]/30 pb-6">
            <div>
              <p className="font-display text-sm font-semibold tracking-[0.26em] text-[#B8893B]">
                01
              </p>
              <h2 className="mt-1 font-display text-[48px] font-bold leading-[0.95] tracking-[-0.02em] text-[#F4EBD9] sm:text-[74px]">
                THE UNSEEN
              </h2>
            </div>
            <p className="font-hand max-w-xs text-2xl text-[#B8893B]">
              Places rarely printed on standard sightseeing brochures.
            </p>
          </div>

          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <ImageReveal className="relative">
              <JournalPhoto
                src="/images/artisan-workshop.jpg"
                alt="Traditional Mysuru artisan workshop carving wood and painting crafts"
                placeholderLabel="Quiet Artisan Workshop"
                fileHint="public/images/artisan-workshop.jpg"
                className="aspect-[16/10] w-full border-[#B8893B]/60"
              />
              <span className="font-hand absolute -bottom-4 left-4 bg-[#9E2B25] px-4 py-1 text-xl text-[#F4EBD9] shadow-paper">
                Agrahara &amp; Mandi Mohalla
              </span>
            </ImageReveal>

            <div className="space-y-5 pt-4 lg:pl-6 lg:pt-0">
              <p className="text-xl leading-8 text-[#F4EBD9]/90">
                Beyond the illuminated facade sit home galleries of painted toys, stone-carving
                doorsteps, rosewood-inlay lanes, doll museums, and quiet sandalwood archives.
              </p>
              <ul className="space-y-2.5 border-l-2 border-[#B8893B] pl-4 text-base text-[#F4EBD9]/80">
                <li>• Chitralaya — traditional Mysuru toys</li>
                <li>• Kashyapashilpa Kalanikethana — soapstone carving</li>
                <li>• Arun Fine Arts — rosewood inlay craft</li>
                <li>• Kala Devi Doll Museum &amp; Sandalwood Museum</li>
              </ul>
              <Link
                to="/traveler/login"
                className="inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-[#B8893B] hover:text-[#F4EBD9]"
              >
                Explore Hidden Gems <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <FloralMotifDivider tone="light" label="Beyond the Palace" />
        </div>
      </section>

      {/* SECTION 02 — IVORY: THE MAKERS (PORTALS) */}
      <section id="the-makers" className="postcard-paper px-5 py-16 text-[#2A1A10] sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#3B2416]/20 pb-6">
            <div>
              <p className="font-display text-sm font-semibold tracking-[0.26em] text-[#9E2B25]">
                02
              </p>
              <h2 className="mt-1 font-display text-[48px] font-bold leading-[0.95] tracking-[-0.02em] text-[#2A1A10] sm:text-[74px]">
                THE MAKERS
              </h2>
            </div>
            <p className="font-hand max-w-xs text-2xl text-[#9E2B25]">
              Two separate doors into the living city.
            </p>
          </div>

          {/* Asymmetric editorial pair — NOT identical card grid */}
          <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <ImageReveal className="relative">
              <TiltGlareCard maxTilt={4}>
                <div className="relative border-2 border-[#3B2416]/20 bg-[#F8F1E2] p-6 shadow-lifted sm:p-8">
                  <CornerFlourish position="tl" className="absolute left-2 top-2" />
                  <CornerFlourish position="br" className="absolute bottom-2 right-2" />
                  <div className="flex items-center gap-3 text-[#9E2B25]">
                    <Compass className="size-6" />
                    <span className="font-display text-xs font-bold uppercase tracking-[0.2em]">
                      For Travellers
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-3xl font-bold text-[#2A1A10] sm:text-4xl">
                    Traveler Portal
                  </h3>
                  <p className="mt-3 max-w-lg text-lg leading-7 text-[#5C4332]">
                    Discover verified Mysuru studios, explore the <em>Hidden Gems</em> map, drag the{' '}
                    <em>Then vs Now</em> slider, chat with our trip planner, scan provenance QRs, and
                    navigate with live location.
                  </p>
                  <div className="mt-6">
                    <MagneticButton>
                      <Link to="/traveler/login" className="stamp-btn squish-btn">
                        Enter as Traveller <ArrowRight className="size-4" />
                      </Link>
                    </MagneticButton>
                  </div>
                </div>
              </TiltGlareCard>
            </ImageReveal>

            <ImageReveal
              delay={0.12}
              className="relative border border-[#B8893B]/60 bg-[#3B2416] p-6 text-[#F4EBD9] shadow-paper sm:mt-14 sm:p-7"
            >
              <div className="flex items-center gap-3 text-[#B8893B]">
                <Store className="size-5" />
                <span className="font-display text-xs font-bold uppercase tracking-[0.2em]">
                  For Local Artists
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-[#F4EBD9] sm:text-3xl">
                Artisan Portal
              </h3>
              <p className="mt-3 text-base leading-6 text-[#F4EBD9]/80">
                Apply with your artisan license for verification, list your artifact price range,
                welcome walk-ins directly, and issue QR authenticity passports.
              </p>
              <Link
                to="/artisan/login"
                className="pressable mt-6 inline-flex min-h-11 items-center gap-2 border border-[#B8893B] bg-transparent px-5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#B8893B] hover:bg-[#B8893B] hover:text-[#2A1A10]"
              >
                Enter as Artisan <ArrowRight className="size-4" />
              </Link>
            </ImageReveal>
          </div>
        </div>
      </section>

      <PalaceArchBorder />

      {/* SECTION 03 — MUSEUM ARCHIVE: THE ROYAL ARCHIVE */}
      <div id="royal-archive">
        <RoyalArchive />
      </div>

      {/* SECTION 04 — DARK HERITAGE BROWN: THE STORIES */}
      <footer id="the-stories" className="bg-[#3B2416] px-5 pb-14 pt-16 text-[#F4EBD9] sm:pt-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B8893B]/30 pb-6">
            <div>
              <p className="font-display text-sm font-semibold tracking-[0.26em] text-[#B8893B]">
                03
              </p>
              <h2 className="mt-1 font-display text-[48px] font-bold leading-[0.95] tracking-[-0.02em] sm:text-[74px]">
                THE STORIES
              </h2>
            </div>
            <p className="font-hand text-2xl text-[#B8893B]">
              Collected slowly, kept truthfully.
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div>
              <p className="font-display text-xl font-semibold text-[#B8893B]">24 Real Places</p>
              <p className="mt-2 text-base leading-6 text-[#F4EBD9]/75">
                Heritage landmarks, traditional craft workshops, doll museums, and classic Mysuru
                eateries with location QR codes.
              </p>
            </div>
            <div>
              <p className="font-display text-xl font-semibold text-[#B8893B]">Verified Origin</p>
              <p className="mt-2 text-base leading-6 text-[#F4EBD9]/75">
                Artisan accounts are verified with license review, and every craft passport can be
                checked with your camera.
              </p>
            </div>
          </div>

          <FloralMotifDivider tone="light" label="Beyond the Palace · Mysuru" />
          <p className="text-center text-xs uppercase tracking-[0.2em] text-[#F4EBD9]/65">
            Written for slow mornings &amp; curious travellers
          </p>
          <p className="mt-3 text-center font-hand text-xl text-[#B8893B]">
            Stitched together with stories &amp; code — made by{' '}
            <span className="font-display text-base font-bold not-italic tracking-[0.08em] text-[#F4EBD9]">
              Theformula
            </span>
          </p>
        </div>
      </footer>

      <WelcomePopup open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />
    </div>
  );
}
