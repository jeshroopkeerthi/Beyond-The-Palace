import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import {
  mapBookingRow,
  mapCraftRow,
  mapReviewRow,
  mapSpotRow,
  type DbBookingRow,
  type DbCraftRow,
  type DbReviewRow,
  type DbSpotRow,
} from '../lib/mappers';
import { getActivePortalFromPath, getSupabaseForPortal } from '../lib/supabase';
import type { Booking, CraftPassport, NewSpotInput, Review, Spot, TravelerTab } from '../types';
import { useAuth } from './AuthContext';

interface SpotRatingSummary {
  average: number;
  count: number;
}

interface AppStateValue {
  activeTab: TravelerTab;
  spots: Spot[];
  selectedSpotId: string;
  storySpotId: string | null;
  scannerOpen: boolean;
  trailIds: string[];
  bookings: Booking[];
  crafts: CraftPassport[];
  reviews: Review[];
  dataLoading: boolean;
  dataError: string | null;
  refreshData: () => Promise<void>;
  setActiveTab: (tab: TravelerTab) => void;
  setSelectedSpotId: (id: string) => void;
  openStory: (id: string) => void;
  closeStory: () => void;
  setScannerOpen: (open: boolean) => void;
  toggleStudio: (spotId: string) => Promise<void>;
  updateSpotPriceRange: (spotId: string, minPrice: number, maxPrice: number) => Promise<void>;
  createSpot: (input: NewSpotInput) => Promise<Spot>;
  toggleTrailStop: (spotId: string) => Promise<void>;
  loadTrailPreset: (spotIds: string[], label: string) => Promise<void>;
  showQuietTrail: () => Promise<void>;
  createBooking: (
    input: Omit<Booking, 'id' | 'platformFee' | 'passCode' | 'guestName' | 'travelerUserId'>,
  ) => Promise<Booking>;
  generateCraft: (spot: Spot, itemName: string, hours: number) => Promise<CraftPassport>;
  tipCraft: (craftId: string) => Promise<void>;
  addReview: (spotId: string, rating: number, comment: string) => Promise<Review>;
  getSpotRating: (spotId: string) => SpotRatingSummary;
}

const AppStateContext = createContext<AppStateValue | null>(null);

function scrollToTopInstant() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const activePortal = getActivePortalFromPath(pathname);
  const supabase = getSupabaseForPortal(activePortal);
  const [activeTab, setActiveTabState] = useState<TravelerTab>('discover');
  const [spots, setSpots] = useState<Spot[]>([]);
  const [selectedSpotId, setSelectedSpotId] = useState<string>('');
  const [storySpotId, setStorySpotId] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState<boolean>(false);
  const [trailIds, setTrailIds] = useState<string[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [crafts, setCrafts] = useState<CraftPassport[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!supabase || !user) {
      setSpots([]);
      setTrailIds([]);
      setBookings([]);
      setCrafts([]);
      setReviews([]);
      setSelectedSpotId('');
      setDataError(null);
      return;
    }

    setDataLoading(true);
    setDataError(null);
    try {
      const [spotsRes, craftsRes, bookingsRes, reviewsRes, trailRes] = await Promise.all([
        supabase.from('spots').select('*').order('created_at', { ascending: true }),
        supabase.from('craft_passports').select('*').order('created_at', { ascending: false }),
        supabase.from('bookings').select('*').order('created_at', { ascending: false }),
        supabase.from('reviews').select('*').order('created_at', { ascending: false }),
        user.portal === 'traveler'
          ? supabase
              .from('trail_items')
              .select('spot_id')
              .eq('traveler_user_id', user.id)
              .order('created_at', { ascending: true })
          : Promise.resolve({ data: [] as { spot_id: string }[], error: null }),
      ]);

      if (spotsRes.error) throw spotsRes.error;
      if (craftsRes.error) throw craftsRes.error;
      if (bookingsRes.error) throw bookingsRes.error;
      if (trailRes.error) throw trailRes.error;

      const mappedSpots = (spotsRes.data as DbSpotRow[]).map(mapSpotRow);
      setSpots(mappedSpots);
      setSelectedSpotId((prev) =>
        prev && mappedSpots.some((s) => s.id === prev) ? prev : (mappedSpots[0]?.id ?? ''),
      );
      setCrafts((craftsRes.data as DbCraftRow[]).map(mapCraftRow));
      setBookings((bookingsRes.data as DbBookingRow[]).map(mapBookingRow));
      if (!reviewsRes.error && reviewsRes.data) {
        setReviews((reviewsRes.data as DbReviewRow[]).map(mapReviewRow));
      } else {
        setReviews([]);
      }
      setTrailIds((trailRes.data ?? []).map((t) => t.spot_id));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load data from Supabase.');
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Real-time subscriptions so studio updates, bookings, and new QR tags reflect live
  useEffect(() => {
    if (!supabase || !user) return;

    const channel = supabase
      .channel('btp-live-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'spots' }, () => {
        refreshData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        refreshData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'craft_passports' }, () => {
        refreshData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => {
        refreshData();
      })
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [user, refreshData]);

  const toggleStudio = useCallback(
    async (spotId: string) => {
      if (!supabase) return;
      const target = spots.find((s) => s.id === spotId);
      if (!target) return;
      const nextStatus = target.status === 'open' ? 'closed' : 'open';

      const { error } = await supabase
        .from('spots')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', spotId);

      if (error) {
        toast.error('Could not update studio status', { description: error.message });
        return;
      }

      setSpots((prev) => prev.map((s) => (s.id === spotId ? { ...s, status: nextStatus } : s)));
      toast.success(
        nextStatus === 'open' ? 'Studio is open for walk-ins' : 'Walk-ins paused',
        { description: 'Saved to Supabase and live in Traveler Mode.' },
      );
    },
    [spots],
  );

  const updateSpotPriceRange = useCallback(
    async (spotId: string, minPrice: number, maxPrice: number) => {
      if (!supabase) return;
      if (maxPrice < minPrice) {
        throw new Error('Maximum artifact price must be greater than or equal to minimum price.');
      }
      const { error } = await supabase
        .from('spots')
        .update({
          artifact_price_min: minPrice,
          artifact_price_max: maxPrice,
          updated_at: new Date().toISOString(),
        })
        .eq('id', spotId);

      if (error) {
        toast.error('Could not update artifact price range', { description: error.message });
        throw error;
      }
      setSpots((prev) =>
        prev.map((s) =>
          s.id === spotId
            ? { ...s, artifactPriceMin: minPrice, artifactPriceMax: maxPrice }
            : s,
        ),
      );
      toast.success('Artifact price range updated', {
        description: `Now showing ₹${minPrice.toLocaleString('en-IN')} – ₹${maxPrice.toLocaleString('en-IN')}.`,
      });
    },
    [],
  );

  const createSpot = useCallback(
    async (input: NewSpotInput): Promise<Spot> => {
      if (!supabase || !user) {
        throw new Error('Sign in with Supabase configured to create a studio.');
      }

      const { data, error } = await supabase
        .from('spots')
        .insert({
          artisan_user_id: user.id,
          name: input.name,
          short_name: input.shortName,
          neighborhood: input.neighborhood,
          category: input.category,
          art: input.art,
          artisan: input.artisan,
          artisan_role: input.artisanRole,
          gi_tagged: input.giTagged,
          certification_id: input.certificationId || null,
          status: 'open',
          duration: input.duration,
          price: input.price,
          artifact_price_min: input.artifactPriceMin,
          artifact_price_max: input.artifactPriceMax,
          experience_label: input.experienceLabel,
          distance: '',
          walk_from_palace: 0,
          lat: input.lat,
          lng: input.lng,
          story: input.story,
          description: input.description,
          address: input.address,
          kannada_transcript: '',
          english_transcript: '',
          materials: input.materials,
          hours: 1,
          slots: input.slots,
          upi_id: input.upiId,
        })
        .select('*')
        .single();

      if (error) throw error;
      const mapped = mapSpotRow(data as DbSpotRow);
      setSpots((prev) => [...prev, mapped]);
      toast.success('Studio published', { description: 'Travelers can now discover your studio.' });
      return mapped;
    },
    [user],
  );

  const toggleTrailStop = useCallback(
    async (spotId: string) => {
      if (!supabase || !user) return;
      const exists = trailIds.includes(spotId);

      if (exists) {
        const { error } = await supabase
          .from('trail_items')
          .delete()
          .eq('traveler_user_id', user.id)
          .eq('spot_id', spotId);
        if (error) {
          toast.error('Could not update trail', { description: error.message });
          return;
        }
        setTrailIds((prev) => prev.filter((id) => id !== spotId));
        toast.success('Removed from your trail');
      } else {
        const { error } = await supabase.from('trail_items').insert({
          traveler_user_id: user.id,
          spot_id: spotId,
        });
        if (error) {
          toast.error('Could not add to trail', { description: error.message });
          return;
        }
        setTrailIds((prev) => [...prev, spotId]);
        toast.success('Added to your trail');
      }
    },
    [trailIds, user],
  );

  const loadTrailPreset = useCallback(
    async (spotIds: string[], label: string) => {
      if (!supabase || !user || spotIds.length === 0) return;
      const toAdd = spotIds.filter((id) => !trailIds.includes(id));
      if (toAdd.length > 0) {
        const { error } = await supabase.from('trail_items').upsert(
          toAdd.map((spotId) => ({ traveler_user_id: user.id, spot_id: spotId })),
          { onConflict: 'traveler_user_id,spot_id' },
        );
        if (error) {
          toast.error('Could not load trip preset', { description: error.message });
          return;
        }
        setTrailIds((prev) => Array.from(new Set([...prev, ...toAdd])));
      }
      toast.success(`${label} loaded`, {
        description:
          toAdd.length > 0
            ? `Added ${toAdd.length} heritage ${toAdd.length === 1 ? 'stop' : 'stops'} to your trail.`
            : 'All matching stops are already in your trail.',
      });
    },
    [trailIds, user],
  );

  const showQuietTrail = useCallback(async () => {
    const giSpots = spots.filter((s) => s.giTagged && s.status === 'open').slice(0, 4);
    if (!supabase || !user || giSpots.length === 0) {
      setActiveTabState('trail');
      scrollToTopInstant();
      return;
    }

    const toAdd = giSpots.filter((s) => !trailIds.includes(s.id));
    if (toAdd.length > 0) {
      const { error } = await supabase.from('trail_items').upsert(
        toAdd.map((s) => ({ traveler_user_id: user.id, spot_id: s.id })),
        { onConflict: 'traveler_user_id,spot_id' },
      );
      if (error) {
        toast.error('Could not build quiet trail', { description: error.message });
        return;
      }
    }

    setTrailIds((prev) => Array.from(new Set([...prev, ...giSpots.map((s) => s.id)])));
    setActiveTabState('trail');
    scrollToTopInstant();
    toast.success('Your quiet craft trail is ready', {
      description: `${giSpots.length} GI-tagged open ${giSpots.length === 1 ? 'studio' : 'studios'} added to your trail.`,
    });
  }, [spots, trailIds, user]);

  const createBooking = useCallback(
    async (
      input: Omit<Booking, 'id' | 'platformFee' | 'passCode' | 'guestName' | 'travelerUserId'>,
    ): Promise<Booking> => {
      if (!supabase || !user) {
        throw new Error('Please sign in to create a booking.');
      }

      const passCode = `BTP-MYS-${String(Date.now()).slice(-6)}`;
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          spot_id: input.spotId,
          traveler_user_id: user.id,
          guest_name: user.displayName || 'Guest',
          slot: input.slot,
          guests: input.guests,
          amount: input.amount,
          platform_fee: 0,
          pass_code: passCode,
          status: 'confirmed',
        })
        .select('*')
        .single();

      if (error) throw error;
      const mapped = mapBookingRow(data as DbBookingRow);
      setBookings((prev) => [mapped, ...prev]);
      return mapped;
    },
    [user],
  );

  const generateCraft = useCallback(
    async (spot: Spot, itemName: string, hours: number): Promise<CraftPassport> => {
      if (!supabase || !user) {
        throw new Error('Please sign in to generate a craft tag.');
      }

      const certId =
        spot.certificationId || `BTP-${spot.shortName.slice(0, 3).toUpperCase()}-${String(Date.now()).slice(-4)}`;

      const { data, error } = await supabase
        .from('craft_passports')
        .insert({
          spot_id: spot.id,
          artisan_user_id: user.id,
          item_name: itemName,
          artisan: spot.artisan,
          neighborhood: spot.neighborhood,
          certification_id: certId,
          materials: spot.materials,
          hours,
          tipped: false,
        })
        .select('*')
        .single();

      if (error) throw error;
      const mapped = mapCraftRow(data as DbCraftRow);
      setCrafts((prev) => [mapped, ...prev]);
      toast.success('Authenticity tag created', {
        description: `${itemName} is now live in Supabase and scannable in Traveler Mode.`,
      });
      return mapped;
    },
    [user],
  );

  const tipCraft = useCallback(async (craftId: string) => {
    if (!supabase) return;
    const { error } = await supabase.rpc('record_craft_tip', { craft_id: craftId });
    if (error) {
      toast.error('Could not record appreciation', { description: error.message });
      return;
    }
    setCrafts((prev) => prev.map((c) => (c.id === craftId ? { ...c, tipped: true } : c)));
    toast.success('₹50 appreciation recorded', {
      description: 'No platform fee. Thank you for valuing the maker’s time.',
    });
  }, []);

  const addReview = useCallback(
    async (spotId: string, rating: number, comment: string): Promise<Review> => {
      if (!supabase || !user) {
        throw new Error('Please sign in to submit a review.');
      }
      const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          spot_id: spotId,
          traveler_user_id: user.id,
          traveler_name: user.displayName || 'Traveler',
          rating: clampedRating,
          comment: comment.trim(),
        })
        .select('*')
        .single();

      if (error) throw error;
      const mapped = mapReviewRow(data as DbReviewRow);
      setReviews((prev) => [mapped, ...prev]);
      toast.success('Review submitted', {
        description: 'Thank you for helping other travelers discover great shops.',
      });
      return mapped;
    },
    [user],
  );

  const ratingBySpot = useMemo(() => {
    const acc = new Map<string, { sum: number; count: number }>();
    for (const r of reviews) {
      const current = acc.get(r.spotId) ?? { sum: 0, count: 0 };
      current.sum += r.rating;
      current.count += 1;
      acc.set(r.spotId, current);
    }
    const result = new Map<string, SpotRatingSummary>();
    for (const [spotId, { sum, count }] of acc.entries()) {
      result.set(spotId, { average: Number((sum / count).toFixed(1)), count });
    }
    return result;
  }, [reviews]);

  const getSpotRating = useCallback(
    (spotId: string): SpotRatingSummary => ratingBySpot.get(spotId) ?? { average: 0, count: 0 },
    [ratingBySpot],
  );

  const value = useMemo<AppStateValue>(
    () => ({
      activeTab,
      spots,
      selectedSpotId,
      storySpotId,
      scannerOpen,
      trailIds,
      bookings,
      crafts,
      reviews,
      dataLoading,
      dataError,
      refreshData,
      setActiveTab: (tab) => {
        setActiveTabState(tab);
        scrollToTopInstant();
      },
      setSelectedSpotId,
      openStory: (id) => {
        setScannerOpen(false);
        setSelectedSpotId(id);
        setStorySpotId(id);
      },
      closeStory: () => setStorySpotId(null),
      setScannerOpen: (open) => {
        if (open) setStorySpotId(null);
        setScannerOpen(open);
      },
      toggleStudio,
      updateSpotPriceRange,
      createSpot,
      toggleTrailStop,
      loadTrailPreset,
      showQuietTrail,
      createBooking,
      generateCraft,
      tipCraft,
      addReview,
      getSpotRating,
    }),
    [
      activeTab,
      spots,
      selectedSpotId,
      storySpotId,
      scannerOpen,
      trailIds,
      bookings,
      crafts,
      reviews,
      dataLoading,
      dataError,
      refreshData,
      toggleStudio,
      updateSpotPriceRange,
      createSpot,
      toggleTrailStop,
      loadTrailPreset,
      showQuietTrail,
      createBooking,
      generateCraft,
      tipCraft,
      addReview,
      getSpotRating,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
