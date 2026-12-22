import {
  Compass,
  Map,
  Navigation,
  QrCode,
  Sparkles,
  Store,
  Tags,
  UserRound,
  Users,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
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
      className={`pressable relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[9px] font-bold transition-all duration-200 ${
        active
          ? 'bg-[#3B2416] text-[#F4EBD9] shadow-paper ring-1 ring-[#B8893B]'
          : 'text-[#5C4332] hover:bg-[#E8DAC0] hover:text-[#2A1A10]'
      }`}
    >
      {icon}
      <span className={active ? 'text-[#F4EBD9] font-extrabold' : ''}>{label}</span>
      {active && (
        <span
          aria-hidden="true"
          className="absolute bottom-1 h-1 w-4 rounded-full bg-[#B8893B]"
        />
      )}
    </button>
  );
}

export function BottomNav({ portal }: { portal: Portal }) {
  const { activeTab, setActiveTab, scannerOpen, setScannerOpen } = useAppState();
  const [artisanSection, setArtisanSection] = useState<'studio-top' | 'walkins' | 'tag-generator'>(
    'studio-top',
  );

  const scrollToSection = (id: 'studio-top' | 'walkins' | 'tag-generator') => {
    setArtisanSection(id);
    window.requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  };

  if (portal === 'artisan') {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md px-3 pb-3">
        <nav
          className="pointer-events-auto grid grid-cols-4 rounded-[22px] border border-border bg-popover/95 px-2 py-1.5 shadow-lifted backdrop-blur-lg"
          aria-label="Artisan portal navigation"
        >
          <NavButton
            label="Studio"
            active={artisanSection === 'studio-top'}
            onClick={() => scrollToSection('studio-top')}
            icon={<Store className="size-5" />}
          />
          <NavButton
            label="Walk-ins"
            active={artisanSection === 'walkins'}
            onClick={() => scrollToSection('walkins')}
            icon={<Users className="size-5" />}
          />
          <NavButton
            label="New tag"
            active={artisanSection === 'tag-generator'}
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
          label="Gems"
          active={activeTab === 'gems'}
          onClick={() => setActiveTab('gems')}
          icon={<Sparkles className="size-5" />}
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
          label="My Trail"
          active={activeTab === 'trail'}
          onClick={() => setActiveTab('trail')}
          icon={<Map className="size-5" />}
        />
        <NavButton
          label="Navigate"
          active={activeTab === 'navigate'}
          onClick={() => setActiveTab('navigate')}
          icon={<Navigation className="size-5" />}
        />
      </nav>
    </div>
  );
}
