import { BottomNav } from '../components/BottomNav';
import { PortalHeader } from '../components/PortalHeader';
import { QrScannerModal } from '../components/QrScannerModal';
import { StoryDrawer } from '../components/StoryDrawer';
import { useAppState } from '../context/AppStateContext';
import { DiscoverView } from './DiscoverView';
import { HiddenGemsView } from './HiddenGemsView';
import { NavigateView } from './NavigateView';
import { PassesView } from './PassesView';
import { TrailView } from './TrailView';

export function TravelerPortal() {
  const { activeTab } = useAppState();

  return (
    <div className="paper-texture film-grain min-h-screen bg-background">
      <PortalHeader portal="traveler" />
      <main className="pb-28 pt-0">
        <div key={activeTab} className="tab-enter">
          {activeTab === 'gems' ? (
            <HiddenGemsView />
          ) : activeTab === 'trail' ? (
            <TrailView />
          ) : activeTab === 'passes' ? (
            <PassesView />
          ) : activeTab === 'navigate' ? (
            <NavigateView />
          ) : (
            <DiscoverView />
          )}
        </div>
      </main>
      <footer className="mx-auto max-w-3xl px-6 pb-32 pt-6 text-center">
        <div className="ornament-divider mb-4" aria-hidden="true">
          <svg viewBox="0 0 80 34" className="h-7 w-16 text-[#B58B50]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M40 4 C36 8 33 12 33 16 L47 16 C47 12 44 8 40 4 Z" />
            <line x1="40" y1="1" x2="40" y2="4" />
            <path d="M12 28 L12 18 L68 18 L68 28" />
            <path d="M33 28 L33 22 A7 7 0 0 1 47 22 L47 28" />
            <line x1="6" y1="28" x2="74" y2="28" />
          </svg>
        </div>
        <p className="font-display text-base italic text-[#211A16]">
          Where travelers meet the hands that shape Mysuru.
        </p>
        <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#713B32]">
          Heritage Brown · Antique Gold · Made for slow days
        </p>
      </footer>
      <BottomNav portal="traveler" />
      <StoryDrawer />
      <QrScannerModal />
    </div>
  );
}
