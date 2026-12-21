export type Portal = 'traveler' | 'artisan' | 'admin';

export type ArtisanApprovalStatus = 'pending' | 'approved' | 'rejected';

export type CraftKind =
  | 'ganjifa'
  | 'inlay'
  | 'silk'
  | 'tiffin'
  | 'lacquer'
  | 'stepwell';

export type SpotStatus = 'open' | 'later' | 'closed';
export type SpotCategory = 'craft' | 'food' | 'heritage';
export type SpotFilter = 'all' | 'top_rated' | 'open' | 'gi' | 'short' | 'eats';
export type TravelerTab = 'discover' | 'gems' | 'trail' | 'navigate' | 'passes';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Spot {
  id: string;
  artisanUserId: string | null;
  name: string;
  shortName: string;
  neighborhood: string;
  category: SpotCategory;
  art: CraftKind;
  artisan: string;
  artisanRole: string;
  giTagged: boolean;
  certificationId?: string;
  status: SpotStatus;
  opensAt?: string;
  duration: number;
  price: number;
  artifactPriceMin?: number;
  artifactPriceMax?: number;
  experienceLabel: string;
  distance: string;
  walkFromPalace: number;
  geo: LatLng;
  story: string;
  description: string;
  address: string;
  kannadaTranscript: string;
  englishTranscript: string;
  materials: string[];
  hours: number;
  slots: string[];
  upiId: string;
}

export interface NewSpotInput {
  name: string;
  shortName: string;
  neighborhood: string;
  category: SpotCategory;
  art: CraftKind;
  artisan: string;
  artisanRole: string;
  giTagged: boolean;
  certificationId?: string;
  duration: number;
  price: number;
  artifactPriceMin: number;
  artifactPriceMax: number;
  experienceLabel: string;
  address: string;
  lat: number;
  lng: number;
  story: string;
  description: string;
  materials: string[];
  slots: string[];
  upiId: string;
}

export interface Review {
  id: string;
  spotId: string;
  travelerUserId: string;
  travelerName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export interface ArtisanProfile {
  id: string;
  email: string;
  displayName: string;
  portal: Portal;
  approvalStatus: ArtisanApprovalStatus;
  licenseFileName?: string;
  licenseDataUrl?: string;
  rejectionReason?: string;
  createdAt?: string;
  approvedAt?: string;
}

export interface CraftPassport {
  id: string;
  spotId: string;
  artisanUserId: string | null;
  itemName: string;
  artisan: string;
  neighborhood: string;
  certificationId: string;
  materials: string[];
  hours: number;
  tipped?: boolean;
  createdAt?: string;
}

export interface Booking {
  id: string;
  spotId: string;
  travelerUserId: string;
  slot: string;
  guests: number;
  amount: number;
  platformFee: number;
  passCode: string;
  guestName: string;
  createdAt?: string;
}

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
}

export type TravelMode = 'foot' | 'driving';

export interface WalkingRoute {
  distanceMeters: number;
  durationSeconds: number;
  coordinates: [number, number][];
  steps: RouteStep[];
  mode?: TravelMode;
  trafficLevel?: 'clear' | 'moderate' | 'heavy';
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  portal: Portal;
  approvalStatus?: ArtisanApprovalStatus;
  licenseFileName?: string;
  licenseDataUrl?: string;
  rejectionReason?: string;
}
