import {
  BookOpen,
  Compass,
  Map,
  Navigation,
  QrCode,
  Store,
  Tags,
  UserRound,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import type { Portal } from '../types';

function NavButton({
  label,
  icon,
  active = false,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`pressable flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-bold ${
        active
          ? 'text-primary'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function BottomNav({ portal }: { portal: Portal }) {
  const { activeTab, setActiveTab, scannerOpen, setScannerOpen } = useAppState();

  const scrollToSection = (id: string) =>
    window.requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );

  if (portal === 'artisan') {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md px-3 pb-3">
        <nav
          className="pointer-events-auto grid grid-cols-4 rounded-[22px] border border-border bg-popover/95 px-2 py-1.5 shadow-lifted backdrop-blur-lg"
          aria-label="Artisan portal navigation"
        >
          <NavButton
            label="Studio"
            active
            onClick={() => scrollToSection('studio-top')}
            icon={<Store className="size-5" />}
          />
          <NavButton
            label="Walk-ins"
            onClick={() => scrollToSection('walkins')}
            icon={<Users className="size-5" />}
          />
          <NavButton
            label="New tag"
            onClick={() => scrollToSection('tag-generator')}
            icon={<Tags className="size-5" />}
          />
          <Link
            to="/artisan/profile"
            aria-label="Artisan profile"
            className="pressable flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-bold text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <UserRound className="size-5" />
            <span>Profile</span>
          </Link>
        </nav>
      </div>
    );
  }

  if (scannerOpen) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md px-3 pb-3">
      <nav
        className="pointer-events-auto relative grid grid-cols-5 items-end rounded-[22px] border border-border bg-popover/95 px-1.5 py-1.5 shadow-lifted backdrop-blur-lg"
        aria-label="Traveler portal navigation"
      >
        <NavButton
          label="Discover"
          active={activeTab === 'discover'}
          onClick={() => setActiveTab('discover')}
          icon={<Compass className="size-5" />}
        />
        <NavButton
          label="My Trail"
          active={activeTab === 'trail'}
          onClick={() => setActiveTab('trail')}
          icon={<Map className="size-5" />}
        />
        <div className="relative flex flex-col items-center justify-end pb-1">
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="pressable -mt-7 mb-1 flex size-14 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground shadow-lifted"
            aria-label="Scan Craft QR"
          >
            <QrCode className="size-6" />
          </button>
          <span className="text-[9px] font-bold leading-none text-primary">Scan QR</span>
        </div>
        <NavButton
          label="Navigate"
          active={activeTab === 'navigate'}
          onClick={() => setActiveTab('navigate')}
          icon={<Navigation className="size-5" />}
        />
        <NavButton
          label="Passes"
          active={activeTab === 'passes'}
          onClick={() => setActiveTab('passes')}
          icon={<BookOpen className="size-5" />}
        />
      </nav>
    </div>
  );
}
