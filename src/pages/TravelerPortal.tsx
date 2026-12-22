import { BottomNav } from '../components/BottomNav';
import { TravelRouteProgress } from '../components/EditorialMotion';
import { FloralMotifDivider, PalaceArchBorder } from '../components/HeritageOrnaments';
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
    <div className="postcard-paper min-h-screen bg-[#F4EBD9] text-[#2A1A10]">
      <TravelRouteProgress />
      <PortalHeader portal="traveler" />
      <main className="pb-24 pt-0">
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
      <PalaceArchBorder />
      <footer className="bg-[#3B2416] px-6 pb-32 pt-10 text-center text-[#F4EBD9]">
        <FloralMotifDivider tone="light" label="Beyond the Palace · Mysuru" />
        <p className="font-display text-lg italic text-[#F4EBD9]">
          Where travellers meet the hands that shape Mysuru.
        </p>
        <p className="mt-2 font-hand text-xl text-[#B8893B]">
          Written on ivory paper, kept for slow journeys.
        </p>
        <p className="mt-4 font-display text-xs uppercase tracking-[0.2em] text-[#F4EBD9]/75">
          Four minds, one living city — crafted by{' '}
          <span className="font-bold text-[#B8893B]">The4mulas</span>
        </p>
      </footer>
      <BottomNav portal="traveler" />
      <StoryDrawer />
      <QrScannerModal />
    </div>
  );
}
