import { useState } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { MoodType, STUDY_SPOTS } from '../data/spots';
import { DEFAULT_FILTERS, SpotFilters } from '../types/filters';
import SpotCard from '../components/SpotCard';
import InteractiveHero from '../components/InteractiveHero';
import CafeOpeningPage from '../components/CafeOpeningPage';

const OPENING_SEEN_KEY = 'spottostudy_cafe_opening_v1';

function shouldShowOpeningInitially(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(OPENING_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

interface HomePageProps {
  favourites: string[];
  onToggleFavourite: (spotId: string) => void;
  onApplyFilters: (next: Partial<SpotFilters>) => void;
  onSelectSpot: (spotId: string) => void;
  onBrowseAll: () => void;
}

const QUICK_FILTERS: {
  label: string;
  sublabel: string;
  filters: Partial<SpotFilters>;
}[] = [
  {
    label: 'Public libraries',
    sublabel: 'Quiet reading halls',
    filters: { type: 'Library' },
  },
  {
    label: 'Work cafés',
    sublabel: 'Coffee along the line',
    filters: { type: 'Café' },
  },
  {
    label: 'Book online',
    sublabel: 'Official reservations',
    filters: { bookingType: 'online' },
  },
  {
    label: 'Call to reserve',
    sublabel: 'Verified phone numbers',
    filters: { bookingType: 'phone' },
  },
  {
    label: 'Walk-in friendly',
    sublabel: 'No reservation needed',
    filters: { bookingType: 'walk-in' },
  },
  {
    label: 'Under ₹200 / passes',
    sublabel: 'Pocket-friendly picks',
    filters: { cost: 'Under ₹200' },
  },
];

export default function HomePage({
  favourites,
  onToggleFavourite,
  onApplyFilters,
  onSelectSpot,
  onBrowseAll,
}: HomePageProps) {
  const [showOpening, setShowOpening] = useState<boolean>(
    shouldShowOpeningInitially
  );
  const [introStation, setIntroStation] = useState<string | undefined>(
    undefined
  );
  const [introMood, setIntroMood] = useState<MoodType | null | undefined>(
    undefined
  );

  const featuredSpots = STUDY_SPOTS.filter((s) => s.featured).slice(0, 3);

  const markOpeningSeen = () => {
    try {
      window.localStorage.setItem(OPENING_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleOpeningComplete = (selection?: {
    station?: string;
    mood?: MoodType | null;
  }) => {
    markOpeningSeen();
    if (selection?.station) setIntroStation(selection.station);
    if (selection?.mood !== undefined) setIntroMood(selection.mood);
    setShowOpening(false);
  };

  const handleOpeningHotspotFilter = (partial: Partial<SpotFilters>) => {
    markOpeningSeen();
    setShowOpening(false);
    onApplyFilters(partial);
  };

  return (
    <main className="page-enter">
      {showOpening && (
        <CafeOpeningPage
          onComplete={handleOpeningComplete}
          onHotspotFilter={handleOpeningHotspotFilter}
        />
      )}

      {/* Interactive Hero Section with Embedded Animated Café Illustration */}
      <InteractiveHero
        initialStation={introStation}
        initialMood={introMood}
        favourites={favourites}
        onToggleFavourite={onToggleFavourite}
        onSelectSpot={onSelectSpot}
        onApplyFilters={onApplyFilters}
        onBrowseAll={onBrowseAll}
        onReplayOpening={() => setShowOpening(true)}
      />

      {/* Quick Filters Strip — Translucent Glass over Prism Light Leak */}
      <section
        aria-labelledby="quick-filters-heading"
        className="border-b border-[#FCFCFC]/15 bg-[#14213D]/40 backdrop-blur-md"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col items-center text-center gap-3 mb-7">
            <div>
              <h2
                id="quick-filters-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#FCFCFC]"
              >
                Quick filters
              </h2>
              <p className="text-base text-[#FCFCFC]/85 mt-1">
                Jump straight into the station-grouped directory.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {favourites.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onApplyFilters({ ...DEFAULT_FILTERS, onlyFavourites: true })
                  }
                  className="min-h-[42px] px-4 py-2 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Heart className="w-4 h-4" fill="currentColor" aria-hidden="true" />
                  Saved ({favourites.length})
                </button>
              )}
              <button
                type="button"
                onClick={onBrowseAll}
                className="text-base font-medium text-[#B8F2E6] hover:text-[#FCFCFC] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                View all {STUDY_SPOTS.length} verified spots
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {QUICK_FILTERS.map((qf) => (
              <button
                key={qf.label}
                type="button"
                onClick={() =>
                  onApplyFilters({
                    ...DEFAULT_FILTERS,
                    ...qf.filters,
                  })
                }
                className="text-center items-center min-h-[82px] p-4 rounded-xl bg-[#FCFCFC]/92 backdrop-blur-md border border-[#FCFCFC]/45 hover:bg-[#B8F2E6] transition-colors flex flex-col justify-center cursor-pointer group"
              >
                <span className="text-base font-medium text-[#14213D] leading-snug">
                  {qf.label}
                </span>
                <span className="text-sm text-[#14213D]/75 mt-1">
                  {qf.sublabel}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Verified Spots */}
      <section
        aria-labelledby="featured-spots-heading"
        className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-4"
      >
        <div className="flex flex-col items-center text-center gap-3 mb-8">
          <div>
            <p className="text-sm text-[#B8F2E6]">
              Web-verified places · Malad to Churchgate
            </p>
            <h2
              id="featured-spots-heading"
              className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#FCFCFC]"
            >
              Featured study spots
            </h2>
          </div>
          <button
            type="button"
            onClick={onBrowseAll}
            className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            Browse all {STUDY_SPOTS.length} spots
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredSpots.map((spot) => (
            <SpotCard
              key={spot.id}
              spot={spot}
              isFavourite={favourites.includes(spot.id)}
              onToggleFavourite={onToggleFavourite}
              onSelect={onSelectSpot}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
