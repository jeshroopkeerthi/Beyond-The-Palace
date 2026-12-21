import type {
  ArtisanApprovalStatus,
  ArtisanProfile,
  Booking,
  CraftKind,
  CraftPassport,
  Portal,
  Review,
  Spot,
  SpotCategory,
  SpotStatus,
} from '../types';

export interface DbSpotRow {
  id: string;
  artisan_user_id: string | null;
  name: string;
  short_name: string;
  neighborhood: string;
  category: string;
  art: string;
  artisan: string;
  artisan_role: string;
  gi_tagged: boolean;
  certification_id: string | null;
  status: string;
  opens_at: string | null;
  duration: number;
  price: number;
  artifact_price_min?: number | null;
  artifact_price_max?: number | null;
  experience_label: string;
  distance: string;
  walk_from_palace: number;
  lat: number;
  lng: number;
  story: string;
  description: string;
  address: string;
  kannada_transcript: string;
  english_transcript: string;
  materials: string[] | null;
  hours: number;
  slots: string[] | null;
  upi_id: string;
}

export interface DbReviewRow {
  id: string;
  spot_id: string;
  traveler_user_id: string;
  traveler_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface DbProfileRow {
  id: string;
  email: string;
  display_name: string;
  portal: string;
  approval_status?: string | null;
  license_file_name?: string | null;
  license_data_url?: string | null;
  rejection_reason?: string | null;
  created_at?: string;
  approved_at?: string | null;
}

export interface DbBookingRow {
  id: string;
  spot_id: string;
  traveler_user_id: string;
  guest_name: string;
  slot: string;
  guests: number;
  amount: number;
  platform_fee: number;
  pass_code: string;
  created_at: string;
}

export interface DbCraftRow {
  id: string;
  spot_id: string;
  artisan_user_id: string | null;
  item_name: string;
  artisan: string;
  neighborhood: string;
  certification_id: string;
  materials: string[] | null;
  hours: number;
  tipped: boolean;
  created_at: string;
}

export function mapSpotRow(row: DbSpotRow): Spot {
  return {
    id: row.id,
    artisanUserId: row.artisan_user_id,
    name: row.name,
    shortName: row.short_name,
    neighborhood: row.neighborhood,
    category: row.category as SpotCategory,
    art: row.art as CraftKind,
    artisan: row.artisan,
    artisanRole: row.artisan_role,
    giTagged: Boolean(row.gi_tagged),
    certificationId: row.certification_id ?? undefined,
    status: row.status as SpotStatus,
    opensAt: row.opens_at ?? undefined,
    duration: row.duration,
    price: row.price,
    artifactPriceMin: row.artifact_price_min ?? undefined,
    artifactPriceMax: row.artifact_price_max ?? undefined,
    experienceLabel: row.experience_label,
    distance: row.distance || 'Nearby',
    walkFromPalace: row.walk_from_palace ?? 0,
    geo: { lat: row.lat, lng: row.lng },
    story: row.story,
    description: row.description,
    address: row.address,
    kannadaTranscript: row.kannada_transcript,
    englishTranscript: row.english_transcript,
    materials: row.materials ?? [],
    hours: row.hours ?? 1,
    slots: row.slots ?? [],
    upiId: row.upi_id,
  };
}

export function mapBookingRow(row: DbBookingRow): Booking {
  return {
    id: row.id,
    spotId: row.spot_id,
    travelerUserId: row.traveler_user_id,
    guestName: row.guest_name,
    slot: row.slot,
    guests: row.guests,
    amount: row.amount,
    platformFee: row.platform_fee,
    passCode: row.pass_code,
    createdAt: row.created_at,
  };
}

export function mapCraftRow(row: DbCraftRow): CraftPassport {
  return {
    id: row.id,
    spotId: row.spot_id,
    artisanUserId: row.artisan_user_id,
    itemName: row.item_name,
    artisan: row.artisan,
    neighborhood: row.neighborhood,
    certificationId: row.certification_id,
    materials: row.materials ?? [],
    hours: row.hours,
    tipped: Boolean(row.tipped),
    createdAt: row.created_at,
  };
}

export function mapReviewRow(row: DbReviewRow): Review {
  return {
    id: row.id,
    spotId: row.spot_id,
    travelerUserId: row.traveler_user_id,
    travelerName: row.traveler_name || 'Traveler',
    rating: Number(row.rating),
    comment: row.comment || '',
    createdAt: row.created_at,
  };
}

export function mapProfileRow(row: DbProfileRow): ArtisanProfile {
  return {
    id: row.id,
    email: row.email || '',
    displayName: row.display_name || row.email?.split('@')[0] || 'Member',
    portal: (row.portal === 'artisan' || row.portal === 'admin' ? row.portal : 'traveler') as Portal,
    approvalStatus: (row.approval_status === 'approved' || row.approval_status === 'rejected'
      ? row.approval_status
      : 'pending') as ArtisanApprovalStatus,
    licenseFileName: row.license_file_name ?? undefined,
    licenseDataUrl: row.license_data_url ?? undefined,
    rejectionReason: row.rejection_reason ?? undefined,
    createdAt: row.created_at,
    approvedAt: row.approved_at ?? undefined,
  };
}
