import { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AlertTriangle, X } from 'lucide-react';
import Navbar, { PageId } from './components/Navbar';
import Footer from './components/Footer';
import PrismLightLeakBackground from './components/PrismLightLeakBackground';
import HomePage from './pages/HomePage';
import ResultsPage from './pages/ResultsPage';
import SpotDetailPage from './pages/SpotDetailPage';
import SuggestSpotPage from './pages/SuggestSpotPage';
import AboutPage from './pages/AboutPage';
import { STUDY_SPOTS } from './data/spots';
import { DEFAULT_FILTERS, SortOption, SpotFilters } from './types/filters';

const FAVOURITES_STORAGE_KEY = 'spottostudy_favourites_v2';
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function loadInitialFavourites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(STUDY_SPOTS.map((s) => s.id));
    return parsed.filter(
      (id): id is string => typeof id === 'string' && validIds.has(id)
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [page, setPage] = useState<PageId>('home');
  const [selectedSpotId, setSelectedSpotId] = useState<string>(STUDY_SPOTS[0].id);
  const [filters, setFilters] = useState<SpotFilters>({ ...DEFAULT_FILTERS });
  const [sortBy, setSortBy] = useState<SortOption>('north-south');
  const [suggestStation, setSuggestStation] = useState<string | undefined>(
    undefined
  );
  const [favourites, setFavourites] = useState<string[]>(loadInitialFavourites);
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FAVOURITES_STORAGE_KEY,
        JSON.stringify(favourites)
      );
    } catch {
      // Ignore storage errors
    }
  }, [favourites]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [page, selectedSpotId]);

  const toggleFavourite = (spotId: string) => {
    setFavourites((prev) =>
      prev.includes(spotId)
        ? prev.filter((id) => id !== spotId)
        : [...prev, spotId]
    );
  };

  const navigateTo = (nextPage: PageId) => {
    if (nextPage !== 'suggest') {
      setSuggestStation(undefined);
    }
    setPage(nextPage);
  };

  const handleApplyFiltersFromHome = (partial: Partial<SpotFilters>) => {
    setFilters({ ...DEFAULT_FILTERS, ...partial });
    setPage('results');
  };

  const handleBrowseAll = () => {
    setFilters({ ...DEFAULT_FILTERS });
    setPage('results');
  };

  const handleSelectSpot = (spotId: string) => {
    setSelectedSpotId(spotId);
    setPage('details');
  };

  const handleSuggestAtStation = (station?: string) => {
    setSuggestStation(station);
    setPage('suggest');
  };

  const activeSpot =
    STUDY_SPOTS.find((s) => s.id === selectedSpotId) || STUDY_SPOTS[0];

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} region="IN" language="en">
      <div className="relative min-h-screen flex flex-col bg-transparent text-[#FCFCFC]">
        <PrismLightLeakBackground />

        {quotaExceeded && (
          <div
            role="status"
            className="sticky top-0 z-50 bg-[#14213D] text-[#FCFCFC] border-b border-[#FF6B5E] px-4 py-3 shadow-lg"
          >
            <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-center gap-3 text-center text-sm sm:text-base">
              <AlertTriangle
                className="w-4 h-4 text-[#FF6B5E] shrink-0"
                aria-hidden="true"
              />
              <p>
                Google Maps Platform demo API quota has been reached — live
                Google venue photos are temporarily paused.{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#B8F2E6] hover:text-[#FCFCFC] font-medium"
                >
                  Learn how to resolve quota limits
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => setQuotaExceeded(false)}
                aria-label="Dismiss Google Maps quota notice"
                className="p-1.5 rounded-md hover:bg-[#1E3156] text-[#FCFCFC] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div className="relative z-10 min-h-screen flex flex-col">
          <Navbar
            currentPage={page}
            onNavigate={navigateTo}
            onQuickFind={handleBrowseAll}
          />

          <div
            key={`${page}-${page === 'details' ? activeSpot.id : ''}`}
            className="flex-1"
          >
            {page === 'home' && (
              <HomePage
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                onApplyFilters={handleApplyFiltersFromHome}
                onSelectSpot={handleSelectSpot}
                onBrowseAll={handleBrowseAll}
              />
            )}

            {page === 'results' && (
              <ResultsPage
                filters={filters}
                sortBy={sortBy}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                onChangeFilters={setFilters}
                onChangeSort={setSortBy}
                onSelectSpot={handleSelectSpot}
                onSuggestAtStation={handleSuggestAtStation}
              />
            )}

            {page === 'details' && (
              <SpotDetailPage
                spot={activeSpot}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                onBack={() => setPage('results')}
                onSelectSpot={handleSelectSpot}
                onSuggestCorrection={(station) => handleSuggestAtStation(station)}
              />
            )}

            {page === 'suggest' && (
              <SuggestSpotPage
                initialStation={suggestStation}
                onBrowseSpots={() => setPage('results')}
              />
            )}

            {page === 'about' && (
              <AboutPage
                onBrowseSpots={handleBrowseAll}
                onSuggestSpot={() => handleSuggestAtStation()}
              />
            )}
          </div>

          <Footer onNavigate={navigateTo} />
        </div>
      </div>
    </APIProvider>
  );
}
