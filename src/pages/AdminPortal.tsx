import {
  Activity,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  IndianRupee,
  LoaderCircle,
  LogOut,
  MessageSquareText,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  Users,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { MysuruMap } from '../components/MysuruMap';
import { SheetModal } from '../components/SheetModal';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { PALACE_COORDS } from '../data/seed';
import { formatDistance, formatINR } from '../lib/format';
import { mapProfileRow, type DbProfileRow } from '../lib/mappers';
import { haversineMeters } from '../lib/routing';
import { getSupabaseForPortal } from '../lib/supabase';
import type { ArtisanApprovalStatus, ArtisanProfile, Spot } from '../types';

type AdminTab = 'overview' | 'approvals' | 'shops' | 'activity';

export function AdminPortal() {
  const supabase = getSupabaseForPortal('admin');
  const { user, signOut } = useAuth();
  const { spots, bookings, crafts, reviews, refreshData, getSpotRating } = useAppState();
  const [tab, setTab] = useState<AdminTab>('approvals');
  const [profiles, setProfiles] = useState<ArtisanProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | ArtisanApprovalStatus>('pending');
  const [previewLicense, setPreviewLicense] = useState<ArtisanProfile | null>(null);
  const [previewQrSpot, setPreviewQrSpot] = useState<Spot | null>(null);
  const [shopFilter, setShopFilter] = useState<'all' | 'craft_2km' | 'heritage' | 'food'>('all');
  const [rejectTarget, setRejectTarget] = useState<ArtisanProfile | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const nearbyArtisanCount = useMemo(
    () =>
      spots.filter(
        (s) => s.category === 'craft' && haversineMeters(PALACE_COORDS, s.geo) <= 2000,
      ).length,
    [spots],
  );

  const filteredSpots = useMemo(() => {
    if (shopFilter === 'craft_2km') {
      return spots.filter(
        (s) => s.category === 'craft' && haversineMeters(PALACE_COORDS, s.geo) <= 2000,
      );
    }
    if (shopFilter === 'heritage') return spots.filter((s) => s.category === 'heritage');
    if (shopFilter === 'food') return spots.filter((s) => s.category === 'food');
    return spots;
  }, [spots, shopFilter]);

  const loadProfiles = useCallback(async () => {
    if (!supabase) return;
    setLoadingProfiles(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setProfiles((data as DbProfileRow[]).map(mapProfileRow));
    } catch (err) {
      toast.error('Could not load accounts', {
        description: err instanceof Error ? err.message : 'Check admin RLS policies in Supabase.',
      });
    } finally {
      setLoadingProfiles(false);
    }
  }, []);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  // Ensure closing the tab or navigating away to another URL logs out Admin immediately
  useEffect(() => {
    const clearAdminSession = () => {
      try {
        window.sessionStorage.removeItem('btp-auth-admin');
        window.localStorage.removeItem('btp-auth-admin');
      } catch {
        // Ignore storage errors
      }
    };

    window.addEventListener('pagehide', clearAdminSession);
    window.addEventListener('beforeunload', clearAdminSession);
    return () => {
      window.removeEventListener('pagehide', clearAdminSession);
      window.removeEventListener('beforeunload', clearAdminSession);
    };
  }, []);

  const artisans = useMemo(() => profiles.filter((p) => p.portal === 'artisan'), [profiles]);
  const travelers = useMemo(() => profiles.filter((p) => p.portal === 'traveler'), [profiles]);
  const pendingArtisans = useMemo(
    () => artisans.filter((a) => a.approvalStatus === 'pending'),
    [artisans],
  );
  const approvedArtisans = useMemo(
    () => artisans.filter((a) => a.approvalStatus === 'approved'),
    [artisans],
  );
  const rejectedArtisans = useMemo(
    () => artisans.filter((a) => a.approvalStatus === 'rejected'),
    [artisans],
  );

  const filteredArtisans = useMemo(() => {
    if (statusFilter === 'all') return artisans;
    return artisans.filter((a) => a.approvalStatus === statusFilter);
  }, [artisans, statusFilter]);

  const totalRevenue = useMemo(() => bookings.reduce((sum, b) => sum + b.amount, 0), [bookings]);
  const avgPlatformRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1));
  }, [reviews]);

  const updateArtisanStatus = async (
    artisan: ArtisanProfile,
    newStatus: ArtisanApprovalStatus,
    reason?: string,
  ) => {
    if (!supabase) return;
    setActionId(artisan.id);
    try {
      const rpcRes = await supabase.rpc('admin_review_artisan', {
        target_user_id: artisan.id,
        new_status: newStatus,
        reason: reason?.trim() || null,
      });

      if (rpcRes.error) {
        const updateRes = await supabase
          .from('profiles')
          .update({
            approval_status: newStatus,
            rejection_reason: newStatus === 'rejected' ? reason?.trim() || null : null,
            approved_at: newStatus === 'approved' ? new Date().toISOString() : undefined,
            updated_at: new Date().toISOString(),
          })
          .eq('id', artisan.id);
        if (updateRes.error) throw updateRes.error;
      }

      setProfiles((prev) =>
        prev.map((p) =>
          p.id === artisan.id
            ? {
                ...p,
                approvalStatus: newStatus,
                rejectionReason: newStatus === 'rejected' ? reason?.trim() : undefined,
                approvedAt: newStatus === 'approved' ? new Date().toISOString() : p.approvedAt,
              }
            : p,
        ),
      );
      toast.success(
        newStatus === 'approved'
          ? `${artisan.displayName} approved`
          : `${artisan.displayName} marked ${newStatus}`,
        {
          description:
            newStatus === 'approved'
              ? 'Their artisan portal is now unlocked.'
              : 'Their artisan portal remains locked.',
        },
      );
      setRejectTarget(null);
      setRejectReason('');
    } catch (err) {
      toast.error('Could not update artisan status', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setActionId(null);
    }
  };

  const handleRefreshAll = async () => {
    await Promise.all([loadProfiles(), refreshData()]);
    toast.success('Admin data refreshed');
  };

  return (
    <div className="postcard-paper min-h-screen bg-[#F4EBD9]">
      <header className="sticky top-0 z-30 border-b border-[#B8893B]/30 bg-[#3B2416] text-[#F4EBD9]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-background/10">
              <ShieldCheck className="size-5 text-heritage" />
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-heritage">
                Hidden Admin Console
              </p>
              <h1 className="font-display text-lg font-semibold leading-none">
                Beyond the Palace · Operations
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-background/70 sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={() => void handleRefreshAll()}
              className="pressable flex min-h-10 items-center gap-1.5 rounded-full bg-background/10 px-3 text-[11px] font-bold text-background hover:bg-background/20"
            >
              <RefreshCw className="size-3.5" /> Refresh
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="pressable flex min-h-10 items-center gap-1.5 rounded-full bg-heritage px-3 text-[11px] font-bold text-heritage-foreground"
            >
              <LogOut className="size-3.5" /> Sign out
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2.5 sm:px-6">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Activity },
              {
                id: 'approvals',
                label: `Artisan Approvals (${pendingArtisans.length})`,
                icon: BadgeCheck,
              },
              { id: 'shops', label: `Shops & Pricing (${spots.length})`, icon: Store },
              { id: 'activity', label: 'Reviews & Bookings', icon: MessageSquareText },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`pressable flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold ${
                tab === id
                  ? 'bg-background text-foreground'
                  : 'text-background/75 hover:bg-background/10 hover:text-background'
              }`}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {tab === 'overview' && (
          <div className="space-y-6">
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Pending Artisans', value: pendingArtisans.length, icon: Clock3, tone: 'text-heritage' },
                { label: 'Approved Artisans', value: approvedArtisans.length, icon: BadgeCheck, tone: 'text-live' },
                { label: 'Travelers', value: travelers.length, icon: Users, tone: 'text-primary' },
                { label: 'Active Places', value: spots.length, icon: Store, tone: 'text-primary' },
                { label: 'Artisans ≤ 2 km', value: nearbyArtisanCount, icon: BadgeCheck, tone: 'text-[#DC2626]' },
                { label: 'Direct Volume', value: formatINR(totalRevenue), icon: IndianRupee, tone: 'text-live' },
                {
                  label: 'Avg Rating',
                  value: reviews.length > 0 ? `${avgPlatformRating} ★` : '—',
                  icon: Star,
                  tone: 'text-heritage',
                },
              ].map(({ label, value, icon: Icon, tone }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-border bg-card p-4 shadow-paper"
                >
                  <Icon className={`size-4 ${tone}`} />
                  <p className="numeric mt-2 font-display text-2xl font-bold">{value}</p>
                  <p className="mt-1 text-[10px] font-semibold text-muted-foreground">{label}</p>
                </div>
              ))}
            </section>

            <section>
              <MysuruMap visibleSpots={spots} />
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-border bg-card p-5 shadow-paper">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="section-kicker text-primary">Queue</p>
                    <h2 className="mt-1 font-display text-xl font-semibold">
                      Artisans awaiting review
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('pending');
                      setTab('approvals');
                    }}
                    className="text-xs font-bold text-primary underline"
                  >
                    Open queue
                  </button>
                </div>
                {pendingArtisans.length === 0 ? (
                  <p className="mt-4 rounded-2xl bg-background p-4 text-xs text-muted-foreground">
                    No pending artisan applications right now.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2">
                    {pendingArtisans.slice(0, 5).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between rounded-2xl bg-background p-3"
                      >
                        <div>
                          <p className="text-xs font-bold">{a.displayName}</p>
                          <p className="text-[10px] text-muted-foreground">{a.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewLicense(a)}
                          className="rounded-full bg-ochre-soft px-3 py-1.5 text-[10px] font-bold text-primary"
                        >
                          Inspect license
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-border bg-card p-5 shadow-paper">
                <p className="section-kicker text-primary">Platform Pulse</p>
                <h2 className="mt-1 font-display text-xl font-semibold">Live inventory summary</h2>
                <dl className="numeric mt-4 space-y-3 text-xs">
                  <div className="flex justify-between rounded-2xl bg-background px-4 py-3">
                    <dt className="text-muted-foreground">Open studios right now</dt>
                    <dd className="font-bold text-live">
                      {spots.filter((s) => s.status === 'open').length} / {spots.length}
                    </dd>
                  </div>
                  <div className="flex justify-between rounded-2xl bg-background px-4 py-3">
                    <dt className="text-muted-foreground">Confirmed bookings</dt>
                    <dd className="font-bold">{bookings.length}</dd>
                  </div>
                  <div className="flex justify-between rounded-2xl bg-background px-4 py-3">
                    <dt className="text-muted-foreground">Provenance QR tags issued</dt>
                    <dd className="flex items-center gap-1 font-bold">
                      <QrCode className="size-3.5 text-primary" /> {crafts.length}
                    </dd>
                  </div>
                  <div className="flex justify-between rounded-2xl bg-background px-4 py-3">
                    <dt className="text-muted-foreground">Customer reviews posted</dt>
                    <dd className="font-bold">{reviews.length}</dd>
                  </div>
                </dl>
              </div>
            </section>
          </div>
        )}

        {tab === 'approvals' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="section-kicker text-primary">Verification portal</p>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  Artisan license approvals
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'pending', label: `Pending (${pendingArtisans.length})` },
                    { id: 'approved', label: `Approved (${approvedArtisans.length})` },
                    { id: 'rejected', label: `Rejected (${rejectedArtisans.length})` },
                    { id: 'all', label: `All (${artisans.length})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`pressable min-h-9 rounded-full border px-3.5 text-[11px] font-bold ${
                      statusFilter === item.id
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingProfiles ? (
              <div className="flex min-h-48 items-center justify-center rounded-3xl border border-border bg-card">
                <LoaderCircle className="size-6 animate-spin text-primary" />
              </div>
            ) : filteredArtisans.length === 0 ? (
              <div className="rounded-3xl border border-border bg-card p-8 text-center">
                <BadgeCheck className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-3 font-display text-xl font-semibold">
                  No artisan accounts in this view
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  New artisan sign-ups with license uploads appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredArtisans.map((artisan) => {
                  const busy = actionId === artisan.id;
                  return (
                    <article
                      key={artisan.id}
                      className="rounded-3xl border border-border bg-card p-5 shadow-paper"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-xl font-semibold">
                            {artisan.displayName}
                          </h3>
                          <p className="mt-0.5 text-xs text-muted-foreground">{artisan.email}</p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                            artisan.approvalStatus === 'approved'
                              ? 'bg-emerald-soft text-live'
                              : artisan.approvalStatus === 'rejected'
                                ? 'bg-destructive/10 text-destructive'
                                : 'bg-ochre-soft text-primary'
                          }`}
                        >
                          {artisan.approvalStatus}
                        </span>
                      </div>

                      {artisan.createdAt && (
                        <p className="mt-2 text-[10px] text-muted-foreground">
                          Applied {new Date(artisan.createdAt).toLocaleString()}
                        </p>
                      )}

                      <div className="mt-4 rounded-2xl border border-border bg-background p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2 text-xs font-semibold">
                            <FileText className="size-4 shrink-0 text-primary" />
                            <span className="truncate">
                              {artisan.licenseFileName || 'No license file attached'}
                            </span>
                          </span>
                          {artisan.licenseDataUrl && (
                            <button
                              type="button"
                              onClick={() => setPreviewLicense(artisan)}
                              className="pressable shrink-0 rounded-full bg-primary px-3 py-1 text-[10px] font-bold text-primary-foreground"
                            >
                              View copy
                            </button>
                          )}
                        </div>
                      </div>

                      {artisan.rejectionReason && (
                        <p className="mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-[10px] font-semibold text-destructive">
                          Reason: {artisan.rejectionReason}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        {artisan.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void updateArtisanStatus(artisan, 'approved')}
                            className="pressable flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-live px-4 text-xs font-bold text-live-foreground disabled:opacity-50"
                          >
                            {busy ? (
                              <LoaderCircle className="size-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="size-4" />
                            )}
                            Approve Artisan
                          </button>
                        )}
                        {artisan.approvalStatus !== 'rejected' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setRejectTarget(artisan);
                              setRejectReason('');
                            }}
                            className="pressable flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-destructive/40 bg-background px-4 text-xs font-bold text-destructive disabled:opacity-50"
                          >
                            <XCircle className="size-4" /> Reject
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'shops' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="section-kicker text-primary">Directory oversight</p>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  Real Mysuru places, 2 km artisans &amp; location QRs
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: `All (${spots.length})` },
                    { id: 'craft_2km', label: `Artisans ≤ 2 km (${nearbyArtisanCount})` },
                    {
                      id: 'heritage',
                      label: `Heritage (${spots.filter((s) => s.category === 'heritage').length})`,
                    },
                    {
                      id: 'food',
                      label: `Food (${spots.filter((s) => s.category === 'food').length})`,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setShopFilter(item.id)}
                    className={`pressable min-h-9 rounded-full border px-3.5 text-[11px] font-bold ${
                      shopFilter === item.id
                        ? item.id === 'craft_2km'
                          ? 'border-[#DC2626] bg-[#DC2626] text-white'
                          : 'border-[#0F1115] bg-[#0F1115] text-white'
                        : 'border-border bg-card text-muted-foreground'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredSpots.length === 0 ? (
              <div className="rounded-3xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
                No places match this filter.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {filteredSpots.map((spot) => {
                  const rating = getSpotRating(spot.id);
                  const spotBookings = bookings.filter((b) => b.spotId === spot.id);
                  const distMeters = haversineMeters(PALACE_COORDS, spot.geo);
                  const isNearbyArtisan = spot.category === 'craft' && distMeters <= 2000;
                  return (
                    <article
                      key={spot.id}
                      className={`rounded-3xl border bg-card p-4 shadow-paper ${
                        isNearbyArtisan ? 'border-[#DC2626]/40' : 'border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="font-display text-lg font-semibold">{spot.name}</h3>
                            {isNearbyArtisan && (
                              <span className="rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[9px] font-extrabold text-[#B91C1C]">
                                Artisan · {formatDistance(distMeters)}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {spot.neighborhood} · {formatDistance(distMeters)} from Palace
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewQrSpot(spot)}
                          className="pressable inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full bg-[#0F1115] px-2.5 text-[10px] font-bold text-white"
                        >
                          <QrCode className="size-3 text-[#F0C259]" /> QR
                        </button>
                      </div>

                      <div className="numeric mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-background p-3 text-center text-[11px]">
                        <div>
                          <p className="font-extrabold text-primary">
                            {spot.artifactPriceMin !== undefined &&
                            spot.artifactPriceMax !== undefined &&
                            spot.artifactPriceMax > 0
                              ? `${formatINR(spot.artifactPriceMin)}–${formatINR(spot.artifactPriceMax)}`
                              : spot.price === 0
                                ? 'Free'
                                : formatINR(spot.price)}
                          </p>
                          <p className="text-[9px] text-muted-foreground">Price range</p>
                        </div>
                        <div>
                          <p className="font-extrabold text-heritage">
                            {rating.count > 0 ? `${rating.average} ★ (${rating.count})` : 'New'}
                          </p>
                          <p className="text-[9px] text-muted-foreground">Rating</p>
                        </div>
                        <div>
                          <p className="font-extrabold text-live">{spotBookings.length}</p>
                          <p className="text-[9px] text-muted-foreground">Bookings</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'activity' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-border bg-card p-5 shadow-paper">
              <p className="section-kicker text-primary">Traveler feedback</p>
              <h2 className="mt-1 font-display text-xl font-semibold">Recent reviews</h2>
              {reviews.length === 0 ? (
                <p className="mt-4 text-xs text-muted-foreground">No reviews submitted yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {reviews.slice(0, 20).map((r) => {
                    const spot = spots.find((s) => s.id === r.spotId);
                    return (
                      <div key={r.id} className="rounded-2xl bg-background p-3.5">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold">{r.travelerName}</p>
                          <span className="numeric text-[11px] font-extrabold text-heritage">
                            {'★'.repeat(r.rating)}
                            {'☆'.repeat(5 - r.rating)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] font-semibold text-primary">
                          {spot?.shortName || 'Studio'}
                        </p>
                        {r.comment && (
                          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                            {r.comment}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-border bg-card p-5 shadow-paper">
              <p className="section-kicker text-primary">Direct exchanges</p>
              <h2 className="mt-1 font-display text-xl font-semibold">Recent bookings</h2>
              {bookings.length === 0 ? (
                <p className="mt-4 text-xs text-muted-foreground">No bookings yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {bookings.slice(0, 20).map((b) => {
                    const spot = spots.find((s) => s.id === b.spotId);
                    return (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-2xl bg-background p-3.5"
                      >
                        <div>
                          <p className="text-xs font-bold">
                            {b.guestName} · {b.passCode}
                          </p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {spot?.shortName || 'Studio'} · {b.slot} · {b.guests} guest(s)
                          </p>
                        </div>
                        <span className="numeric text-xs font-extrabold text-live">
                          {formatINR(b.amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {previewLicense && (
        <SheetModal
          title={`${previewLicense.displayName} · License`}
          onClose={() => setPreviewLicense(null)}
          variant="modal"
        >
          <div className="space-y-4 p-5">
            <p className="text-xs font-semibold text-muted-foreground">
              File: <strong className="text-foreground">{previewLicense.licenseFileName}</strong>
            </p>
            {previewLicense.licenseDataUrl?.startsWith('data:image/') ? (
              <img
                src={previewLicense.licenseDataUrl}
                alt="Artisan license document"
                className="w-full rounded-2xl border border-border object-contain bg-background"
              />
            ) : previewLicense.licenseDataUrl ? (
              <div className="rounded-2xl border border-border bg-background p-6 text-center">
                <FileText className="mx-auto size-10 text-primary" />
                <p className="mt-2 text-xs font-semibold">PDF / Document License Uploaded</p>
                <a
                  href={previewLicense.licenseDataUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  <ExternalLink className="size-3.5" /> Open document
                </a>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No license file available.</p>
            )}

            {previewLicense.licenseDataUrl && (
              <a
                href={previewLicense.licenseDataUrl}
                download={previewLicense.licenseFileName || 'artisan-license'}
                className="pressable flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-xs font-bold text-primary"
              >
                <Download className="size-4" /> Download license copy
              </a>
            )}
          </div>
        </SheetModal>
      )}

      {previewQrSpot && (
        <SheetModal
          title={`${previewQrSpot.shortName} · Location QR`}
          onClose={() => setPreviewQrSpot(null)}
          variant="modal"
        >
          <div className="space-y-4 p-5 text-center">
            <div className="mx-auto w-fit rounded-2xl border border-border bg-white p-3 shadow-sm">
              <QRCodeSVG
                value={`https://www.google.com/maps/search/?api=1&query=${previewQrSpot.geo.lat},${previewQrSpot.geo.lng}`}
                size={180}
                marginSize={2}
                fgColor="#0F1115"
                bgColor="#FFFFFF"
              />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">{previewQrSpot.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{previewQrSpot.address}</p>
              <p className="numeric mt-1 text-[11px] font-bold text-live">
                {previewQrSpot.geo.lat.toFixed(5)}, {previewQrSpot.geo.lng.toFixed(5)}
              </p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${previewQrSpot.geo.lat},${previewQrSpot.geo.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0F1115] text-xs font-bold text-white"
            >
              <ExternalLink className="size-4" /> Open exact pin in Google Maps
            </a>
          </div>
        </SheetModal>
      )}

      {rejectTarget && (
        <SheetModal
          title={`Reject ${rejectTarget.displayName}`}
          onClose={() => setRejectTarget(null)}
          variant="modal"
        >
          <div className="space-y-4 p-5">
            <p className="text-xs leading-5 text-muted-foreground">
              Provide an optional reason explaining why this artisan license could not be approved.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., License photo is blurry or expired. Please re-upload a clear copy."
              className="w-full rounded-xl border border-input bg-background p-3 text-xs font-medium"
            />
            <button
              type="button"
              disabled={actionId === rejectTarget.id}
              onClick={() => void updateArtisanStatus(rejectTarget, 'rejected', rejectReason)}
              className="pressable flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-destructive text-xs font-bold text-destructive-foreground disabled:opacity-50"
            >
              Confirm rejection
            </button>
          </div>
        </SheetModal>
      )}
    </div>
  );
}
