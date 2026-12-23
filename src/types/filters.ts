import {
  BookingType,
  ChargingStatus,
  CostTier,
  NoiseLevel,
  SittingTier,
  SpotType,
  WifiStatus,
} from '../data/spots';

export type SortOption =
  | 'north-south'
  | 'south-north'
  | 'name-asc'
  | 'libraries-first'
  | 'cafes-first';

export interface SpotFilters {
  station: string;
  type: 'All' | SpotType;
  noise: 'All' | NoiseLevel;
  wifi: 'All' | WifiStatus;
  charging: 'All' | ChargingStatus;
  cost: 'All' | CostTier;
  sittingTime: 'All' | SittingTier;
  bookingType: 'All' | BookingType;
  onlyFavourites: boolean;
  query: string;
}

export const DEFAULT_FILTERS: SpotFilters = {
  station: 'All',
  type: 'All',
  noise: 'All',
  wifi: 'All',
  charging: 'All',
  cost: 'All',
  sittingTime: 'All',
  bookingType: 'All',
  onlyFavourites: false,
  query: '',
};

export function countActiveFilters(filters: SpotFilters): number {
  let count = 0;
  if (filters.station !== 'All') count++;
  if (filters.type !== 'All') count++;
  if (filters.noise !== 'All') count++;
  if (filters.wifi !== 'All') count++;
  if (filters.charging !== 'All') count++;
  if (filters.cost !== 'All') count++;
  if (filters.sittingTime !== 'All') count++;
  if (filters.bookingType !== 'All') count++;
  if (filters.onlyFavourites) count++;
  if (filters.query.trim() !== '') count++;
  return count;
}
