import type { Spot, SpotFilter } from '../types';

export function calculateTotal(price: number, guests: number) {
  if (!Number.isInteger(guests) || guests < 1 || guests > 4) {
    throw new Error('Guest count must be between 1 and 4');
  }
  const subtotal = price * guests;
  return {
    subtotal,
    platformFee: 0,
    total: subtotal,
    artisanReceives: subtotal,
  };
}

export function filterSpots(spots: Spot[], filter: SpotFilter): Spot[] {
  switch (filter) {
    case 'open':
      return spots.filter((s) => s.status === 'open');
    case 'gi':
      return spots.filter((s) => s.giTagged);
    case 'short':
      return spots.filter((s) => s.duration <= 120);
    case 'eats':
      return spots.filter((s) => s.category === 'food');
    case 'top_rated':
    case 'all':
    default:
      return spots;
  }
}

export function buildUpiUri(spot: Spot, amount: number, guests: number): string {
  const params = new URLSearchParams({
    pa: spot.upiId,
    pn: spot.artisan,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `Beyond the Palace: ${spot.shortName}, ${guests} guest${guests > 1 ? 's' : ''}`,
  });
  return `upi://pay?${params.toString()}`;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatStatus(spot: Spot): string {
  if (spot.status === 'open') return 'Open now';
  if (spot.status === 'later') return `Opens at ${spot.opensAt ?? 'later'}`;
  return 'Closed now';
}

export function formatDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

export function formatClockMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}
