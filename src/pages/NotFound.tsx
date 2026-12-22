import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CornerFlourish, FloralMotifDivider } from '../components/HeritageOrnaments';

export function NotFound() {
  return (
    <div className="postcard-paper flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <div className="relative w-full max-w-lg border-2 border-[#B8893B]/60 bg-popover p-8 text-center shadow-lifted sm:p-12">
        <CornerFlourish position="tl" className="absolute left-3 top-3" />
        <CornerFlourish position="tr" className="absolute right-3 top-3" />
        <CornerFlourish position="bl" className="absolute bottom-3 left-3" />
        <CornerFlourish position="br" className="absolute bottom-3 right-3" />

        <Compass className="mx-auto size-10 text-[#B8893B]" aria-hidden="true" />
        <p className="mt-4 font-display text-xs font-bold uppercase tracking-[0.26em] text-[#9E2B25]">
          Page Not Found · Folio 404
        </p>
        <h1 className="mt-3 font-display text-7xl font-bold text-primary">404</h1>
        <h2 className="mt-4 font-display text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
          Looks like this story hasn&apos;t been discovered yet.
        </h2>
        <p className="mt-3 font-hand text-2xl text-[#9E2B25]">
          Perhaps it waits down another lane of old Mysuru.
        </p>

        <FloralMotifDivider label="Beyond the Palace" />

        <Link to="/" className="stamp-btn squish-btn mt-2">
          Return to the Palace
        </Link>
      </div>
    </div>
  );
}
