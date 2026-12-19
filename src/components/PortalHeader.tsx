import { CircleUserRound, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Portal } from '../types';

export function PortalHeader({ portal }: { portal: Portal }) {
  const homePath = portal === 'traveler' ? '/traveler' : '/artisan';
  const profilePath = portal === 'traveler' ? '/traveler/profile' : '/artisan/profile';

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[82px] w-full max-w-md items-center justify-between gap-3 px-4 py-3 lg:max-w-5xl">
        <Link to={homePath} className="min-w-0" aria-label={`${portal} portal home`}>
          <div className="font-display text-[29px] font-bold leading-[0.9] tracking-[-0.035em] text-primary">
            Beyond
          </div>
          <div className="mt-1.5 whitespace-nowrap text-[8px] font-extrabold uppercase tracking-[0.19em] text-foreground">
            The Palace <span className="text-heritage">•</span> Mysuru
          </div>
        </Link>

        <div className="hidden items-center gap-1.5 text-xs font-semibold text-muted-foreground md:flex">
          <MapPin className="size-3.5 text-primary" /> Live Mysuru navigation
        </div>

        <Link
          to={profilePath}
          aria-label="Open my profile"
          className="pressable flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3 text-[11px] font-bold text-primary shadow-paper"
        >
          <CircleUserRound className="size-4" />
          <span className="capitalize">{portal}</span>
          <span className="hidden sm:inline">account</span>
        </Link>
      </div>
    </header>
  );
}
