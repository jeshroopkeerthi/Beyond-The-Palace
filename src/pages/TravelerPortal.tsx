import { BottomNav } from '../components/BottomNav';
import { PortalHeader } from '../components/PortalHeader';
import { QrScannerModal } from '../components/QrScannerModal';
import { StoryDrawer } from '../components/StoryDrawer';
import { useAppState } from '../context/AppStateContext';
import { DiscoverView } from './DiscoverView';
import { NavigateView } from './NavigateView';
import { PassesView } from './PassesView';
import { TrailView } from './TrailView';

export function TravelerPortal() {
  const { activeTab } = useAppState();

  return (
    <div className="paper-texture min-h-screen bg-background">
      <PortalHeader portal="traveler" />
      <main className="pb-32 pt-0">
        <div key={activeTab} className="tab-enter">
          {activeTab === 'trail' ? (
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
      <footer className="mx-auto -mt-20 max-w-md px-6 pb-32 pt-8 text-center lg:max-w-2xl">
        <p className="font-display text-sm italic text-primary">
          Where travelers meet the hands that shape Mysuru.
        </p>
        <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Made for slow days · Built for direct exchange
        </p>
      </footer>
      <BottomNav portal="traveler" />
      <StoryDrawer />
      <QrScannerModal />
    </div>
  );
}
