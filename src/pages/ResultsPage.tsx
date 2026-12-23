import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  BookingType,
  ChargingStatus,
  CostTier,
  NoiseLevel,
  SittingTier,
  STUDY_SPOTS,
  SpotType,
  StudySpot,
  WESTERN_LINE_STATIONS,
  WifiStatus,
  getNearestStationsWithSpots,
} from '../data/spots';
import {
  DEFAULT_FILTERS,
  SortOption,
  SpotFilters,
  countActiveFilters,
} from '../types/filters';
import SpotCard from '../components/SpotCard';

interface ResultsPageProps {
  filters: SpotFilters;
  sortBy: SortOption;
  favourites: string[];
  onToggleFavourite: (spotId: string) => void;
  onChangeFilters: (next: SpotFilters) => void;
  onChangeSort: (next: SortOption) => void;
  onSelectSpot: (spotId: string) => void;
  onSuggestAtStation: (station?: string) => void;
}

const PAGE_BATCH_SIZE = 9;

const TYPE_OPTIONS: ('All' | SpotType)[] = ['All', 'Library', 'Café'];
const BOOKING_OPTIONS: { value: 'All' | BookingType; label: string }[] = [
  { value: 'All', label: 'Any booking type' },
  { value: 'online', label: 'Book now (Online)' },
  { value: 'phone', label: 'Call to reserve' },
  { value: 'membership', label: 'Membership required' },
  { value: 'walk-in', label: 'Walk-in only' },
];
const NOISE_OPTIONS: ('All' | NoiseLevel)[] = [
  'All',
  'Quiet',
  'Moderate',
  'Lively',
];
const WIFI_OPTIONS: ('All' | WifiStatus)[] = [
  'All',
  'Fast & free',
  'Reliable',
  'Limited',
  'No Wi-Fi',
];
const CHARGING_OPTIONS: ('All' | ChargingStatus)[] = [
  'All',
  'Most seats',
  'Limited',
  'None',
];
const COST_OPTIONS: ('All' | CostTier)[] = [
  'All',
  'Free',
  'Under ₹200',
  '₹200–₹400',
  'Membership',
];
const SITTING_OPTIONS: ('All' | SittingTier)[] = [
  'All',
  '3+ hours',
  '2–3 hours',
];

export default function ResultsPage({
  filters,
  sortBy,
  favourites,
  onToggleFavourite,
  onChangeFilters,
  onChangeSort,
  onSelectSpot,
  onSuggestAtStation,
}: ResultsPageProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);

  // Reset pagination whenever filters or sort change
  useEffect(() => {
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [filters, sortBy]);

  const activeCount = countActiveFilters(filters);

  const updateFilter = <K extends keyof SpotFilters>(
    key: K,
    value: SpotFilters[K]
  ) => {
    onChangeFilters({ ...filters, [key]: value });
  };

  const resetFilters = () => {
    onChangeFilters({ ...DEFAULT_FILTERS });
  };

  const filteredSpots = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const list = STUDY_SPOTS.filter((spot) => {
      if (filters.station !== 'All' && spot.station !== filters.station) {
        return false;
      }
      if (filters.type !== 'All' && spot.type !== filters.type) {
        return false;
      }
      if (filters.bookingType !== 'All' && spot.bookingType !== filters.bookingType) {
        return false;
      }
      if (filters.noise !== 'All' && spot.noise !== filters.noise) {
        return false;
      }
      if (filters.wifi !== 'All' && spot.wifi !== filters.wifi) {
        return false;
      }
      if (filters.charging !== 'All' && spot.charging !== filters.charging) {
        return false;
      }
      if (filters.cost !== 'All' && spot.costTier !== filters.cost) {
        return false;
      }
      if (
        filters.sittingTime !== 'All' &&
        spot.sittingTier !== filters.sittingTime
      ) {
        return false;
      }
      if (filters.onlyFavourites && !favourites.includes(spot.id)) {
        return false;
      }
      if (
        q &&
        !`${spot.name} ${spot.station} ${spot.neighbourhood} ${spot.address} ${spot.type} ${spot.bookingLabel} ${spot.phone ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'north-south':
          if (a.stationIndex !== b.stationIndex) {
            return a.stationIndex - b.stationIndex;
          }
          return a.name.localeCompare(b.name);
        case 'south-north':
          if (a.stationIndex !== b.stationIndex) {
            return b.stationIndex - a.stationIndex;
          }
          return a.name.localeCompare(b.name);
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'libraries-first':
          if (a.type !== b.type) return a.type === 'Library' ? -1 : 1;
          return a.stationIndex - b.stationIndex;
        case 'cafes-first':
          if (a.type !== b.type) return a.type === 'Café' ? -1 : 1;
          return a.stationIndex - b.stationIndex;
        default:
          return 0;
      }
    });
  }, [filters, sortBy, favourites]);

  const visibleSpots = filteredSpots.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredSpots.length - visibleSpots.length);

  // Group visible spots by Western line station while preserving sort order
  const groupedByStation = useMemo(() => {
    const groups: { station: string; spots: StudySpot[] }[] = [];
    for (const spot of visibleSpots) {
      const existing = groups.find((g) => g.station === spot.station);
      if (existing) {
        existing.spots.push(spot);
      } else {
        groups.push({ station: spot.station, spots: [spot] });
      }
    }
    return groups;
  }, [visibleSpots]);

  const nearestFallback =
    filteredSpots.length === 0 && filters.station !== 'All'
      ? getNearestStationsWithSpots(filters.station)
      : [];

  const wifiFallbackCafes =
    filteredSpots.length === 0 && filters.wifi !== 'All'
      ? STUDY_SPOTS.filter((s) => s.type === 'Café').slice(0, 6)
      : [];

  const renderFilterControls = (idPrefix: string) => (
    <div className="space-y-5">
      {/* Saved favourites toggle */}
      <button
        type="button"
        onClick={() => updateFilter('onlyFavourites', !filters.onlyFavourites)}
        aria-pressed={filters.onlyFavourites}
        className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl border text-base flex items-center justify-between transition-colors cursor-pointer ${
          filters.onlyFavourites
            ? 'bg-[#14213D] text-[#FCFCFC] border-[#14213D]'
            : 'bg-[#FCFCFC] text-[#14213D] border-[#14213D]/20 hover:bg-[#ECFBF7]'
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <Heart
            className="w-4 h-4 shrink-0"
            fill={filters.onlyFavourites ? '#FF6B5E' : 'none'}
            stroke={filters.onlyFavourites ? '#FF6B5E' : 'currentColor'}
            aria-hidden="true"
          />
          Saved favourites
        </span>
        <span className="tabular-nums text-sm">{favourites.length}</span>
      </button>

      {/* Station */}
      <div>
        <label
          htmlFor={`${idPrefix}-station`}
          className="block text-sm font-medium text-[#14213D] mb-1.5"
        >
          Station (Malad to Churchgate)
        </label>
        <select
          id={`${idPrefix}-station`}
          value={filters.station}
          onChange={(e) => updateFilter('station', e.target.value)}
          className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
        >
          <option value="All">All stations</option>
          {WESTERN_LINE_STATIONS.map((station) => (
            <option key={station} value={station}>
              {station}
            </option>
          ))}
        </select>
      </div>

      {/* Type */}
      <fieldset>
        <legend className="text-sm font-medium text-[#14213D] mb-2">
          Library or café
        </legend>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#ECFBF7] rounded-lg border border-[#14213D]/12">
          {TYPE_OPTIONS.map((opt) => {
            const active = filters.type === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => updateFilter('type', opt)}
                className={`min-h-[40px] px-2 py-1.5 text-sm rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#14213D] text-[#FCFCFC] font-medium'
                    : 'text-[#14213D] hover:bg-[#B8F2E6]/70'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Booking / Entry */}
      <div>
        <label
          htmlFor={`${idPrefix}-booking`}
          className="block text-sm font-medium text-[#14213D] mb-1.5"
        >
          Booking or entry
        </label>
        <select
          id={`${idPrefix}-booking`}
          value={filters.bookingType}
          onChange={(e) =>
            updateFilter(
              'bookingType',
              e.target.value as SpotFilters['bookingType']
            )
          }
          className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
        >
          {BOOKING_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Cost */}
      <div>
        <label
          htmlFor={`${idPrefix}-cost`}
          className="block text-sm font-medium text-[#14213D] mb-1.5"
        >
          Cost
        </label>
        <select
          id={`${idPrefix}-cost`}
          value={filters.cost}
          onChange={(e) =>
            updateFilter('cost', e.target.value as SpotFilters['cost'])
          }
          className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
        >
          {COST_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? 'Any cost' : opt}
            </option>
          ))}
        </select>
      </div>

      {/* Noise */}
      <div>
        <label
          htmlFor={`${idPrefix}-noise`}
          className="block text-sm font-medium text-[#14213D] mb-1.5"
        >
          Noise
        </label>
        <select
          id={`${idPrefix}-noise`}
          value={filters.noise}
          onChange={(e) =>
            updateFilter('noise', e.target.value as SpotFilters['noise'])
          }
          className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
        >
          {NOISE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? 'Any noise' : opt}
            </option>
          ))}
        </select>
      </div>

      {/* Wi-Fi */}
      <div>
        <label
          htmlFor={`${idPrefix}-wifi`}
          className="block text-sm font-medium text-[#14213D] mb-1.5"
        >
          Wi-Fi
        </label>
        <select
          id={`${idPrefix}-wifi`}
          value={filters.wifi}
          onChange={(e) =>
            updateFilter('wifi', e.target.value as SpotFilters['wifi'])
          }
          className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
        >
          {WIFI_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? 'Any Wi-Fi' : opt}
            </option>
          ))}
        </select>
      </div>

      {/* Charging */}
      <div>
        <label
          htmlFor={`${idPrefix}-charging`}
          className="block text-sm font-medium text-[#14213D] mb-1.5"
        >
          Charging points
        </label>
        <select
          id={`${idPrefix}-charging`}
          value={filters.charging}
          onChange={(e) =>
            updateFilter('charging', e.target.value as SpotFilters['charging'])
          }
          className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
        >
          {CHARGING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? 'Any charging' : opt}
            </option>
          ))}
        </select>
      </div>

      {/* Sitting time */}
      <div>
        <label
          htmlFor={`${idPrefix}-sitting`}
          className="block text-sm font-medium text-[#14213D] mb-1.5"
        >
          Sitting time
        </label>
        <select
          id={`${idPrefix}-sitting`}
          value={filters.sittingTime}
          onChange={(e) =>
            updateFilter(
              'sittingTime',
              e.target.value as SpotFilters['sittingTime']
            )
          }
          className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
        >
          {SITTING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? 'Any sitting time' : opt}
            </option>
          ))}
        </select>
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full min-h-[46px] px-4 py-2 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <main className="page-enter max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      {/* Centered Page Header + Direct Search Bar */}
      <div className="pb-7 border-b border-[#FCFCFC]/15 space-y-5 text-center">
        <div className="max-w-3xl mx-auto">
          <p className="text-sm text-[#B8F2E6]">
            Real, web-verified directory · Grouped by Western line station
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#FCFCFC]">
            {filters.onlyFavourites
              ? 'Your saved study spots'
              : filters.station !== 'All'
              ? `Verified spots near ${filters.station}`
              : 'Study spots from Malad to Churchgate'}
          </h1>
          <p className="mt-2 text-base text-[#FCFCFC]/85 tabular-nums">
            Showing {visibleSpots.length} of {filteredSpots.length} matching
            spots ({STUDY_SPOTS.length} total verified on 23 Dec 2026)
          </p>
        </div>

        {/* Dedicated prominent centered search input */}
        <div className="relative max-w-2xl mx-auto">
          <Search
            className="w-5 h-5 text-[#14213D]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="directory-search" className="sr-only">
            Search spots by name, station, road, phone, or type
          </label>
          <input
            id="directory-search"
            type="search"
            value={filters.query}
            onChange={(e) => updateFilter('query', e.target.value)}
            placeholder="Search by café, library, station, or road (e.g. Bandra, Sassoon, Subko, Fort)..."
            className="w-full min-h-[48px] pl-11 pr-4 py-2.5 bg-[#FCFCFC]/94 backdrop-blur-md border border-[#FCFCFC]/45 rounded-xl text-base text-[#14213D] placeholder:text-[#14213D]/55 focus:border-[#B8F2E6] shadow-md"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            Filter{activeCount > 0 ? ` (${activeCount})` : ''}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="results-sort" className="sr-only">
              Sort study spots
            </label>
            <ArrowUpDown
              className="w-4 h-4 text-[#B8F2E6] hidden sm:block shrink-0"
              aria-hidden="true"
            />
            <select
              id="results-sort"
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SortOption)}
              className="min-h-[46px] px-3.5 py-2 bg-[#FCFCFC]/94 backdrop-blur-md border border-[#FCFCFC]/45 rounded-lg text-base text-[#14213D] focus:border-[#B8F2E6] cursor-pointer"
            >
              <option value="north-south">Sort: Malad → Churchgate</option>
              <option value="south-north">Sort: Churchgate → Malad</option>
              <option value="libraries-first">Sort: Libraries first</option>
              <option value="cafes-first">Sort: Cafés first</option>
              <option value="name-asc">Sort: Name A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main layout: Laptop left sidebar + Station-grouped card grid; Mobile single column */}
      <div className="mt-8 flex flex-col lg:flex-row items-start gap-8">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Filter study spots"
          className="hidden lg:block w-72 shrink-0 bg-[#FCFCFC]/92 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-5 sticky top-24 shadow-xl"
        >
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#14213D]/12">
            <h2 className="font-display text-lg font-semibold text-[#14213D]">
              Filters
            </h2>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-medium text-[#14213D] hover:text-[#FF6B5E] hover:underline cursor-pointer"
              >
                Reset ({activeCount})
              </button>
            )}
          </div>
          {renderFilterControls('desktop')}
        </aside>

        {/* Station-Grouped Results */}
        <section
          aria-label="Verified study spots grouped by station"
          className="flex-1 min-w-0 w-full space-y-10"
        >
          {groupedByStation.length > 0 ? (
            <>
              {groupedByStation.map((group) => (
                <div key={group.station} className="space-y-4">
                  <div className="flex flex-col items-center justify-center text-center gap-1 pb-2.5 border-b border-[#FCFCFC]/20">
                    <h2 className="font-display text-2xl font-semibold text-[#FCFCFC]">
                      {group.station}
                    </h2>
                    <span className="text-sm font-medium text-[#B8F2E6] tabular-nums">
                      {group.spots.length} shown
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {group.spots.map((spot) => (
                      <SpotCard
                        key={spot.id}
                        spot={spot}
                        isFavourite={favourites.includes(spot.id)}
                        onToggleFavourite={onToggleFavourite}
                        onSelect={onSelectSpot}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {/* Show more pagination */}
              {remainingCount > 0 && (
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) => prev + PAGE_BATCH_SIZE)
                    }
                    className="min-h-[48px] px-6 py-3 rounded-xl bg-[#14213D]/85 backdrop-blur-md border border-[#FCFCFC]/25 text-[#FCFCFC] text-base font-medium hover:bg-[#14213D] transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    Show more ({remainingCount} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredSpots.length)}
                    className="min-h-[48px] px-5 py-3 rounded-xl bg-[#B8F2E6] text-[#14213D] text-base font-medium hover:bg-[#9BE9D9] transition-colors cursor-pointer"
                  >
                    Show all {filteredSpots.length}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="bg-[#FCFCFC]/92 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-6 sm:p-8 shadow-xl text-center">
              <h2 className="font-display text-2xl font-semibold text-[#14213D]">
                {filters.onlyFavourites
                  ? 'No saved favourites yet'
                  : filters.wifi !== 'All'
                  ? 'Wi-Fi speeds not yet verified on site'
                  : 'No verified spots match those filters'}
              </h2>
              <p className="mt-2 text-base text-[#14213D]/85 max-w-xl mx-auto leading-relaxed">
                {filters.onlyFavourites
                  ? 'Tap the heart button on any café or library card to save it to your shortlist.'
                  : filters.wifi !== 'All'
                  ? 'We never invent Wi-Fi speeds. Browse verified cafés below (confirm Wi-Fi at the counter) or share an on-site speed update.'
                  : filters.station !== 'All'
                  ? `We haven't added a verified listing right at ${filters.station} yet. Check the closest stations below or suggest a real place near ${filters.station}.`
                  : 'Try clearing one of the active filters to see all verified libraries and cafés along the Western line.'}
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors cursor-pointer"
                >
                  Show all {STUDY_SPOTS.length} verified spots
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSuggestAtStation(
                      filters.station !== 'All' ? filters.station : undefined
                    )
                  }
                  className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#14213D] text-[#FCFCFC] text-base font-medium hover:bg-[#1E3156] transition-colors cursor-pointer"
                >
                  Suggest a spot
                  {filters.station !== 'All' ? ` near ${filters.station}` : ''}
                </button>
              </div>

              {nearestFallback.length > 0 && (
                <div className="mt-8 pt-6 border-t border-[#14213D]/15">
                  <h3 className="font-display text-lg font-semibold text-[#14213D] mb-4 text-center">
                    Closest verified spots on the Western line
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {nearestFallback.map((spot) => (
                      <SpotCard
                        key={spot.id}
                        spot={spot}
                        isFavourite={favourites.includes(spot.id)}
                        onToggleFavourite={onToggleFavourite}
                        onSelect={onSelectSpot}
                      />
                    ))}
                  </div>
                </div>
              )}

              {nearestFallback.length === 0 && wifiFallbackCafes.length > 0 && (
                <div className="mt-8 pt-6 border-t border-[#14213D]/15">
                  <h3 className="font-display text-lg font-semibold text-[#14213D] mb-4 text-center">
                    Verified cafés along the Western line (confirm Wi-Fi on site)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {wifiFallbackCafes.map((spot) => (
                      <SpotCard
                        key={spot.id}
                        spot={spot}
                        isFavourite={favourites.includes(spot.id)}
                        onToggleFavourite={onToggleFavourite}
                        onSelect={onSelectSpot}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter study spots"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-[#14213D]/55"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-sm bg-[#FCFCFC] h-full flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 bg-[#14213D] text-[#FCFCFC]">
              <h2 className="font-display text-lg font-semibold">
                Filter spots
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-[#FCFCFC] hover:bg-[#1E3156] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {renderFilterControls('mobile')}
            </div>

            <div className="p-4 border-t border-[#14213D]/15 bg-[#ECFBF7]">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors cursor-pointer"
              >
                Show {filteredSpots.length} spot
                {filteredSpots.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
