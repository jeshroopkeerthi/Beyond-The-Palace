import {
  Banknote,
  Check,
  CircleDot,
  Clock3,
  Download,
  IndianRupee,
  LoaderCircle,
  QrCode,
  RefreshCw,
  Store,
  Tags,
  Users,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { type FormEvent, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { PortalHeader } from '../components/PortalHeader';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { PALACE_COORDS } from '../data/seed';
import { formatINR, formatStatus } from '../lib/format';
import type { CraftKind, CraftPassport, SpotCategory } from '../types';

export function ArtisanPortal() {
  const { user } = useAuth();
  const {
    spots,
    bookings,
    toggleStudio,
    updateSpotPriceRange,
    createSpot,
    generateCraft,
    refreshData,
    dataLoading,
  } = useAppState();
  const studio = spots.find((s) => s.artisanUserId === user?.id) ?? null;

  // Studio setup form state (shown when artisan hasn't created a studio in Supabase yet)
  const [studioName, setStudioName] = useState('');
  const [shortName, setShortName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState<SpotCategory>('craft');
  const [art, setArt] = useState<CraftKind>('ganjifa');
  const [price, setPrice] = useState('350');
  const [artifactPriceMin, setArtifactPriceMin] = useState('500');
  const [artifactPriceMax, setArtifactPriceMax] = useState('5000');
  const [editPriceMin, setEditPriceMin] = useState('');
  const [editPriceMax, setEditPriceMax] = useState('');
  const [savingPriceRange, setSavingPriceRange] = useState(false);
  const [duration, setDuration] = useState('45');
  const [upiId, setUpiId] = useState('');
  const [certId, setCertId] = useState('');
  const [materialsInput, setMaterialsInput] = useState('');
  const [slotsInput, setSlotsInput] = useState('10:30 AM, 12:00 PM, 3:00 PM, 4:30 PM');
  const [storyInput, setStoryInput] = useState('');
  const [latInput, setLatInput] = useState(String(PALACE_COORDS.lat));
  const [lngInput, setLngInput] = useState(String(PALACE_COORDS.lng));
  const [creatingStudio, setCreatingStudio] = useState(false);
  const [studioError, setStudioError] = useState('');

  // QR tag generator form state
  const [itemName, setItemName] = useState('');
  const [hoursInput, setHoursInput] = useState('12');
  const [createdTag, setCreatedTag] = useState<CraftPassport | null>(null);
  const [generatingTag, setGeneratingTag] = useState(false);
  const [formError, setFormError] = useState('');

  const handleCreateStudio = async (e: FormEvent) => {
    e.preventDefault();
    setCreatingStudio(true);
    setStudioError('');
    try {
      const lat = Number(latInput);
      const lng = Number(lngInput);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new Error('Enter valid latitude and longitude coordinates.');
      }
      const minArtifact = Math.max(0, Number(artifactPriceMin) || 0);
      const maxArtifact = Math.max(0, Number(artifactPriceMax) || 0);
      if (maxArtifact < minArtifact) {
        throw new Error('Maximum artifact price must be greater than or equal to minimum price.');
      }
      await createSpot({
        name: studioName.trim(),
        shortName: shortName.trim() || studioName.trim(),
        neighborhood: neighborhood.trim(),
        category,
        art,
        artisan: user?.displayName || 'Artisan Host',
        artisanRole: 'Studio Host',
        giTagged: Boolean(certId.trim()),
        certificationId: certId.trim() || undefined,
        duration: Math.max(15, Number(duration) || 45),
        price: Math.max(0, Number(price) || 0),
        artifactPriceMin: minArtifact,
        artifactPriceMax: maxArtifact,
        experienceLabel: category === 'food' ? 'Tasting walk' : 'Drop-in demo',
        address: address.trim(),
        lat,
        lng,
        story: storyInput.trim() || 'A living studio rooted in Mysuru.',
        description: storyInput.trim() || 'Visit our home studio directly.',
        materials: materialsInput
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean),
        slots: slotsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        upiId: upiId.trim(),
      });
    } catch (err) {
      setStudioError(err instanceof Error ? err.message : 'Could not publish studio.');
    } finally {
      setCreatingStudio(false);
    }
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!studio) return;
    const hours = Number(hoursInput);
    if (!itemName.trim()) {
      setFormError('Enter the name of the handmade item.');
      return;
    }
    if (!Number.isFinite(hours) || hours < 1 || hours > 999) {
      setFormError('Crafting time must be between 1 and 999 hours.');
      return;
    }
    setGeneratingTag(true);
    setFormError('');
    try {
      const tag = await generateCraft(studio, itemName.trim(), hours);
      setCreatedTag(tag);
      setItemName('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not generate QR tag.');
    } finally {
      setGeneratingTag(false);
    }
  };

  const handleDownloadQr = () => {
    if (!createdTag) return;
    const svg = document.querySelector(`[data-download-qr="${createdTag.id}"] svg`);
    if (!svg) return;
    const serialized = new XMLSerializer()
      .serializeToString(svg)
      .replaceAll('var(--foreground)', '#1C1917')
      .replaceAll('var(--background)', '#FAF6F0');
    const url = URL.createObjectURL(
      new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `${createdTag.itemName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-provenance-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const firstName = user?.displayName?.split(' ')[0] || 'Artisan';
  const studioBookings = studio ? bookings.filter((b) => b.spotId === studio.id) : [];
  const totalEarnings = studioBookings.reduce((sum, w) => sum + w.amount, 0);
  const totalGuests = studioBookings.reduce((sum, w) => sum + w.guests, 0);
  const isOpen = studio?.status === 'open';

  return (
    <div className="paper-texture min-h-screen bg-background">
      <PortalHeader portal="artisan" />
      <main className="pb-32">
        <div
          id="studio-top"
          className="mx-auto w-full max-w-md scroll-mt-28 px-4 pt-5 lg:max-w-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="section-kicker text-primary">Artisan portal</p>
              <h1 className="mt-2 font-display text-[34px] font-semibold leading-tight tracking-[-0.03em]">
                ನಮಸ್ಕಾರ, {firstName}.
              </h1>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Your home, your hours, your direct earnings.
              </p>
            </div>
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-paper">
              <Store className="size-6" />
            </span>
          </div>

          {dataLoading ? (
            <div className="mt-6 flex min-h-48 items-center justify-center rounded-3xl border border-border bg-card">
              <LoaderCircle className="size-6 animate-spin text-primary" />
            </div>
          ) : !studio ? (
            <section className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-paper">
              <p className="section-kicker text-primary">First step</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Set up your studio</h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Publish your studio profile directly to Supabase so travelers can discover your
                location and book directly.
              </p>

              <form onSubmit={handleCreateStudio} className="mt-5 space-y-3">
                <label className="block text-[11px] font-bold">
                  Studio name
                  <input
                    required
                    value={studioName}
                    onChange={(e) => setStudioName(e.target.value)}
                    placeholder="Full studio name"
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[11px] font-bold">
                    Short title
                    <input
                      required
                      value={shortName}
                      onChange={(e) => setShortName(e.target.value)}
                      placeholder="Card title"
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                    />
                  </label>
                  <label className="block text-[11px] font-bold">
                    Neighborhood
                    <input
                      required
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Area in Mysuru"
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                    />
                  </label>
                </div>

                <label className="block text-[11px] font-bold">
                  Street address
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Lane & landmark"
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[11px] font-bold">
                    Category
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as SpotCategory)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold"
                    >
                      <option value="craft">Craft Studio</option>
                      <option value="food">Culinary Stop</option>
                      <option value="heritage">Heritage Walk</option>
                    </select>
                  </label>
                  <label className="block text-[11px] font-bold">
                    Illustration
                    <select
                      value={art}
                      onChange={(e) => setArt(e.target.value as CraftKind)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold"
                    >
                      <option value="ganjifa">Ganjifa</option>
                      <option value="inlay">Rosewood Inlay</option>
                      <option value="silk">Silk Loom</option>
                      <option value="lacquer">Lacquer Toy</option>
                      <option value="tiffin">Tiffin</option>
                      <option value="stepwell">Stepwell</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="numeric block text-[11px] font-bold">
                    Price per guest (₹)
                    <input
                      type="number"
                      min="0"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold"
                    />
                  </label>
                  <label className="numeric block text-[11px] font-bold">
                    Duration (minutes)
                    <input
                      type="number"
                      min="15"
                      required
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold"
                    />
                  </label>
                </div>

                <div className="rounded-2xl border border-heritage/30 bg-ochre-soft/50 p-3">
                  <p className="text-[11px] font-bold text-primary">
                    Artifacts price range in your shop *
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    Let travelers know the typical price range of handmade artifacts sold in your
                    shop.
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-3">
                    <label className="numeric block text-[10px] font-bold">
                      Minimum price (₹)
                      <input
                        type="number"
                        min="0"
                        required
                        value={artifactPriceMin}
                        onChange={(e) => setArtifactPriceMin(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold"
                      />
                    </label>
                    <label className="numeric block text-[10px] font-bold">
                      Maximum price (₹)
                      <input
                        type="number"
                        min="0"
                        required
                        value={artifactPriceMax}
                        onChange={(e) => setArtifactPriceMax(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="numeric block text-[11px] font-bold">
                    Latitude
                    <input
                      type="number"
                      step="any"
                      required
                      value={latInput}
                      onChange={(e) => setLatInput(e.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                    />
                  </label>
                  <label className="numeric block text-[11px] font-bold">
                    Longitude
                    <input
                      type="number"
                      step="any"
                      required
                      value={lngInput}
                      onChange={(e) => setLngInput(e.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[11px] font-bold">
                    UPI ID (optional)
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@upi"
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                    />
                  </label>
                  <label className="block text-[11px] font-bold">
                    GI Cert ID (optional)
                    <input
                      value={certId}
                      onChange={(e) => setCertId(e.target.value)}
                      placeholder="GI-MYS-..."
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                    />
                  </label>
                </div>

                <label className="block text-[11px] font-bold">
                  Time slots (comma separated)
                  <input
                    value={slotsInput}
                    onChange={(e) => setSlotsInput(e.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                  />
                </label>

                <label className="block text-[11px] font-bold">
                  Materials (comma separated)
                  <input
                    value={materialsInput}
                    onChange={(e) => setMaterialsInput(e.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                  />
                </label>

                <label className="block text-[11px] font-bold">
                  Short story
                  <textarea
                    rows={3}
                    value={storyInput}
                    onChange={(e) => setStoryInput(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-input bg-background p-3 text-xs font-medium"
                  />
                </label>

                {studioError && (
                  <p role="alert" className="text-[11px] font-semibold text-destructive">
                    {studioError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={creatingStudio}
                  className="pressable flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground disabled:opacity-60"
                >
                  {creatingStudio && <LoaderCircle className="size-4 animate-spin" />}
                  Publish studio to Supabase
                </button>
              </form>
            </section>
          ) : (
            <>
              <section
                className={`mt-5 rounded-3xl border p-5 shadow-paper transition-colors ${
                  isOpen ? 'border-live/30 bg-emerald-soft' : 'border-border bg-card'
                }`}
              >
                <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.12em]">
                  <CircleDot
                    className={`size-4 ${isOpen ? 'text-live' : 'text-muted-foreground'}`}
                  />
                  <span className={isOpen ? 'text-live' : 'text-muted-foreground'}>
                    {formatStatus(studio)} · {studio.shortName}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleStudio(studio.id)}
                  aria-pressed={isOpen}
                  className={`pressable mt-4 flex min-h-24 w-full items-center justify-between rounded-2xl px-5 text-left shadow-paper ${
                    isOpen ? 'bg-live text-live-foreground' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <span>
                    <span className="block font-display text-[22px] font-semibold leading-6">
                      {isOpen ? 'STUDIO OPEN' : 'STUDIO CLOSED'}
                    </span>
                    <span className="mt-1 block text-[11px] font-bold tracking-[0.06em]">
                      {isOpen ? 'FOR WALK-INS' : 'TAP TO WELCOME GUESTS'}
                    </span>
                  </span>
                  <span
                    className={`relative h-9 w-16 shrink-0 rounded-full p-1 ${
                      isOpen ? 'bg-live-foreground/20' : 'bg-foreground/10'
                    }`}
                  >
                    <span
                      className={`block size-7 rounded-full shadow-paper transition-transform ${
                        isOpen ? 'translate-x-7 bg-live-foreground' : 'bg-muted-foreground'
                      }`}
                    />
                  </span>
                </button>
                <p className="mt-3 text-center text-[10px] leading-4 text-muted-foreground">
                  Updates your live status in Supabase and Traveler Mode immediately.
                </p>
              </section>

              <div className="numeric mt-5 grid grid-cols-3 gap-2">
                <div className="rounded-2xl border border-border bg-card p-3 text-center">
                  <IndianRupee className="mx-auto size-4 text-live" />
                  <p className="mt-2 text-lg font-extrabold text-primary">
                    {formatINR(totalEarnings)}
                  </p>
                  <p className="mt-1 text-[9px] font-semibold text-muted-foreground">
                    Direct bookings
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-3 text-center">
                  <Users className="mx-auto size-4 text-heritage" />
                  <p className="mt-2 text-lg font-extrabold text-primary">{totalGuests}</p>
                  <p className="mt-1 text-[9px] font-semibold text-muted-foreground">
                    Guests coming
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-3 text-center">
                  <Tags className="mx-auto size-4 text-live" />
                  <p className="mt-2 text-lg font-extrabold text-live">₹0</p>
                  <p className="mt-1 text-[9px] font-semibold text-muted-foreground">
                    Fee deducted
                  </p>
                </div>
              </div>

              <section className="mt-5 rounded-3xl border border-border bg-card p-4 shadow-paper">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="section-kicker text-primary">Shop pricing</p>
                    <h2 className="mt-0.5 font-display text-lg font-semibold">
                      Artifacts price range
                    </h2>
                  </div>
                  {studio.artifactPriceMin !== undefined &&
                    studio.artifactPriceMax !== undefined && (
                      <span className="numeric rounded-full bg-ochre-soft px-3 py-1 text-[11px] font-extrabold text-primary">
                        {formatINR(studio.artifactPriceMin)} – {formatINR(studio.artifactPriceMax)}
                      </span>
                    )}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const minVal =
                      editPriceMin !== '' ? Number(editPriceMin) : (studio.artifactPriceMin ?? 0);
                    const maxVal =
                      editPriceMax !== '' ? Number(editPriceMax) : (studio.artifactPriceMax ?? 0);
                    setSavingPriceRange(true);
                    try {
                      await updateSpotPriceRange(studio.id, minVal, maxVal);
                      setEditPriceMin('');
                      setEditPriceMax('');
                    } catch {
                      // Handled via toast
                    } finally {
                      setSavingPriceRange(false);
                    }
                  }}
                  className="mt-3 grid grid-cols-[1fr_1fr_auto] items-end gap-2"
                >
                  <label className="numeric block text-[10px] font-bold">
                    Min (₹)
                    <input
                      type="number"
                      min="0"
                      placeholder={String(studio.artifactPriceMin ?? 500)}
                      value={editPriceMin}
                      onChange={(e) => setEditPriceMin(e.target.value)}
                      className="mt-1 min-h-10 w-full rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
                    />
                  </label>
                  <label className="numeric block text-[10px] font-bold">
                    Max (₹)
                    <input
                      type="number"
                      min="0"
                      placeholder={String(studio.artifactPriceMax ?? 5000)}
                      value={editPriceMax}
                      onChange={(e) => setEditPriceMax(e.target.value)}
                      className="mt-1 min-h-10 w-full rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={savingPriceRange}
                    className="pressable min-h-10 rounded-xl bg-primary px-3 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
                  >
                    {savingPriceRange ? 'Saving…' : 'Save'}
                  </button>
                </form>
              </section>

              <section id="walkins" className="mt-6 scroll-mt-28">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="section-kicker">Direct bookings</p>
                    <h2 className="mt-1 font-display text-2xl font-semibold">
                      Guests at your door
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 pb-1">
                    <span className="numeric text-[10px] font-bold text-live">
                      {studioBookings.length} total
                    </span>
                    <button
                      type="button"
                      onClick={() => void refreshData()}
                      className="squish-btn inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-[10px] font-bold text-primary hover:border-[#B8893B]"
                      aria-label="Refresh walk-ins"
                    >
                      <RefreshCw className="size-3" /> Refresh
                    </button>
                  </div>
                </div>

                <div className="mt-3 overflow-hidden rounded-3xl border border-border bg-card">
                  {studioBookings.length === 0 ? (
                    <div className="p-6 text-center text-xs text-muted-foreground">
                      No direct bookings yet. Share your studio listing so travelers can book a
                      slot.
                    </div>
                  ) : (
                    studioBookings.map((w, idx) => (
                      <div
                        key={w.id}
                        className={`flex items-center gap-3 p-4 ${
                          idx > 0 ? 'border-t border-border/70' : ''
                        }`}
                      >
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background font-display text-base font-semibold text-primary">
                          {w.guestName.charAt(0)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-xs font-extrabold">{w.guestName}</p>
                            <span className="numeric rounded-full bg-ochre-soft px-2 py-0.5 text-[9px] font-bold text-primary">
                              {w.passCode}
                            </span>
                          </div>
                          <p className="numeric mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Clock3 className="size-3" /> {w.slot} · {w.guests}{' '}
                            {w.guests === 1 ? 'guest' : 'guests'}
                          </p>
                        </div>
                        <div className="numeric text-right">
                          <p className="text-sm font-extrabold text-live">
                            +{formatINR(w.amount)}
                          </p>
                          <p className="mt-1 text-[9px] text-muted-foreground">Confirmed</p>
                        </div>
                      </div>
                    ))
                  )}
                  {studio.upiId && (
                    <div className="flex items-center justify-center gap-2 border-t border-border bg-emerald-soft px-4 py-3 text-[10px] font-bold text-live">
                      <Banknote className="size-4" /> Direct handle: {studio.upiId}
                    </div>
                  )}
                </div>
              </section>

              <section
                id="tag-generator"
                className="mt-6 scroll-mt-28 rounded-3xl border border-border bg-card p-5 shadow-paper"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-ochre-soft text-primary">
                    <QrCode className="size-5" />
                  </span>
                  <div>
                    <p className="section-kicker text-primary">1-click authenticity</p>
                    <h2 className="mt-0.5 font-display text-xl font-semibold">
                      New Phygital QR tag
                    </h2>
                  </div>
                </div>

                <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
                  Name the piece and add your making time. The provenance passport is saved in
                  Supabase and appears in Traveler Mode immediately.
                </p>

                <form onSubmit={handleGenerate} className="mt-4 space-y-3">
                  <label className="block text-[11px] font-bold">
                    Item name
                    <input
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="Name of the handmade item"
                      className="mt-1.5 min-h-12 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground/70"
                    />
                  </label>

                  <label className="numeric block text-[11px] font-bold">
                    Hours spent crafting
                    <input
                      type="number"
                      min="1"
                      max="999"
                      required
                      value={hoursInput}
                      onChange={(e) => setHoursInput(e.target.value)}
                      className="mt-1.5 min-h-12 w-full rounded-xl border border-input bg-background px-3 text-xs font-bold text-foreground"
                    />
                  </label>

                  {formError && (
                    <p role="alert" className="text-[11px] font-semibold text-destructive">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={generatingTag}
                    className="pressable flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground disabled:opacity-60"
                  >
                    {generatingTag ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <QrCode className="size-4" />
                    )}
                    Generate authenticity tag
                  </button>
                </form>

                {createdTag && (
                  <div className="fade-enter mt-5 rounded-2xl border border-live/40 bg-emerald-soft p-4">
                    <div className="flex items-center gap-2 text-[10px] font-extrabold text-live">
                      <Check className="size-4" /> SAVED TO SUPABASE
                    </div>

                    <div className="mt-3 rounded-2xl bg-background p-4 text-center">
                      <div
                        data-download-qr={createdTag.id}
                        className="mx-auto w-fit rounded-xl border border-border p-2"
                      >
                        <QRCodeSVG
                          value={`BTP:VERIFY:${createdTag.certificationId}:${createdTag.id}`}
                          size={150}
                          marginSize={2}
                          fgColor="var(--foreground)"
                          bgColor="var(--background)"
                        />
                      </div>
                      <h3 className="mt-3 font-display text-xl font-semibold">
                        {createdTag.itemName}
                      </h3>
                      <p className="mt-1 text-[10px] font-semibold text-muted-foreground">
                        {createdTag.artisan} · {createdTag.neighborhood}
                      </p>
                      <p className="numeric mt-2 text-[10px] font-bold text-primary">
                        {createdTag.certificationId} · {createdTag.hours} hours
                      </p>
                      <div className="mt-3 flex items-center justify-center gap-1 text-[10px] font-bold text-live">
                        <Tags className="size-3.5" /> Verified craft passport
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadQr}
                      className="pressable mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-primary bg-background text-[10px] font-bold text-primary"
                    >
                      <Download className="size-3.5" /> Download QR
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
      <BottomNav portal="artisan" />
    </div>
  );
}
