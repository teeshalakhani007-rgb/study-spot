import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Heart,
  Maximize2,
  Phone,
  Search,
  Shuffle,
} from 'lucide-react';
import {
  ACTIVE_STATIONS_WITH_SPOTS,
  MoodType,
  STUDY_SPOTS,
  StudySpot,
} from '../data/spots';
import { DEFAULT_FILTERS, SpotFilters } from '../types/filters';
import SpotMedia from './SpotMedia';
import AnimatedCafeStage from './AnimatedCafeStage';
import RisingBookModal from './RisingBookModal';

interface InteractiveHeroProps {
  initialStation?: string;
  initialMood?: MoodType | null;
  favourites: string[];
  onToggleFavourite: (spotId: string) => void;
  onSelectSpot: (spotId: string) => void;
  onApplyFilters: (next: Partial<SpotFilters>) => void;
  onBrowseAll: () => void;
  onReplayOpening?: () => void;
}

const ROTATING_WORDS = ['quiet', 'café', 'library', 'Western line'];

const MOODS: {
  id: MoodType;
  label: string;
}[] = [
  { id: 'quiet-focus', label: 'Quiet focus' },
  { id: 'coffee-work', label: 'Coffee and work' },
  { id: 'low-budget', label: 'Low budget' },
];

export default function InteractiveHero({
  initialStation,
  initialMood,
  favourites,
  onToggleFavourite,
  onSelectSpot,
  onApplyFilters,
  onBrowseAll,
  onReplayOpening,
}: InteractiveHeroProps) {
  const initialIdx = Math.max(
    0,
    ACTIVE_STATIONS_WITH_SPOTS.indexOf(initialStation || 'Bandra')
  );

  const [stationIdx, setStationIdx] = useState<number>(initialIdx);
  const [activeMood, setActiveMood] = useState<MoodType | null>(
    initialMood ?? null
  );
  const [wordIndex, setWordIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isShuffling, setIsShuffling] = useState<boolean>(false);
  const [surpriseId, setSurpriseId] = useState<string | null>(null);
  const [inlineBookOpen, setInlineBookOpen] = useState<boolean>(false);

  const railRef = useRef<HTMLDivElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const shuffleTimerRef = useRef<number | null>(null);

  // Sync if user picked a station or mood inside the 3D book intro
  useEffect(() => {
    if (initialStation) {
      const idx = ACTIVE_STATIONS_WITH_SPOTS.indexOf(initialStation);
      if (idx !== -1) setStationIdx(idx);
    }
  }, [initialStation]);

  useEffect(() => {
    if (initialMood !== undefined) {
      setActiveMood(initialMood);
    }
  }, [initialMood]);

  // Rotating headline word (disabled for prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const interval = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2400);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (shuffleTimerRef.current !== null) {
        window.clearTimeout(shuffleTimerRef.current);
      }
    };
  }, []);

  const selectedStation = ACTIVE_STATIONS_WITH_SPOTS[stationIdx] || 'Bandra';
  const trainPercent =
    ACTIVE_STATIONS_WITH_SPOTS.length > 1
      ? (stationIdx / (ACTIVE_STATIONS_WITH_SPOTS.length - 1)) * 100
      : 0;

  // Live preview spots based on dragged/tapped station + mood
  const stationSpots = STUDY_SPOTS.filter((s) => s.station === selectedStation);
  const moodFiltered = activeMood
    ? stationSpots.filter((s) => s.moods.includes(activeMood))
    : stationSpots;
  const usingNearbyFallback = Boolean(activeMood && moodFiltered.length === 0);
  const rawPreview = usingNearbyFallback
    ? STUDY_SPOTS.filter((s) => s.moods.includes(activeMood!)).sort(
        (a, b) =>
          Math.abs(
            ACTIVE_STATIONS_WITH_SPOTS.indexOf(a.station) - stationIdx
          ) -
          Math.abs(
            ACTIVE_STATIONS_WITH_SPOTS.indexOf(b.station) - stationIdx
          )
      )
    : moodFiltered;

  const previewSpots: StudySpot[] = surpriseId
    ? [
        ...rawPreview.filter((s) => s.id === surpriseId),
        ...rawPreview.filter((s) => s.id !== surpriseId),
      ].slice(0, 2)
    : rawPreview.slice(0, 2);

  // Pointer drag handler for the Malad -> Churchgate train rail
  const updateIndexFromClientX = (clientX: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const clamped = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const ratio = rect.width > 0 ? clamped / rect.width : 0;
    const nextIdx = Math.round(
      ratio * (ACTIVE_STATIONS_WITH_SPOTS.length - 1)
    );
    setStationIdx(nextIdx);
    setSurpriseId(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateIndexFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateIndexFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);
  };

  const handleSurpriseShuffle = () => {
    if (isShuffling) return;
    const pool = activeMood
      ? STUDY_SPOTS.filter((s) => s.moods.includes(activeMood))
      : STUDY_SPOTS;
    const winner = pool[Math.floor(Math.random() * pool.length)] || STUDY_SPOTS[0];
    const winnerStationIdx = Math.max(
      0,
      ACTIVE_STATIONS_WITH_SPOTS.indexOf(winner.station)
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStationIdx(winnerStationIdx);
      setSurpriseId(winner.id);
      return;
    }

    setIsShuffling(true);
    let step = 0;
    const run = () => {
      step += 1;
      const randomIdx = Math.floor(
        Math.random() * ACTIVE_STATIONS_WITH_SPOTS.length
      );
      setStationIdx(randomIdx);

      if (step < 7) {
        shuffleTimerRef.current = window.setTimeout(run, 75 + step * 18);
      } else {
        setStationIdx(winnerStationIdx);
        setSurpriseId(winner.id);
        setIsShuffling(false);
      }
    };
    run();
  };

  const handleOpenFilteredResults = () => {
    const next: Partial<SpotFilters> = {
      ...DEFAULT_FILTERS,
      station: usingNearbyFallback ? 'All' : selectedStation,
    };
    if (activeMood === 'quiet-focus') next.type = 'Library';
    if (activeMood === 'coffee-work') next.type = 'Café';
    if (activeMood === 'low-budget') next.cost = 'Under ₹200';
    onApplyFilters(next);
  };

  return (
    <section className="bg-transparent text-[#FCFCFC] border-b border-[#FCFCFC]/15">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-14">
        {/* Centered Top Hero Header & Rotating Headline Word */}
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-sm sm:text-base text-[#B8F2E6]">
            Mumbai Western Line · {STUDY_SPOTS.length} verified libraries &amp; cafés
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold tracking-tight text-[#FCFCFC] leading-[1.1] mx-auto">
            Find your next{' '}
            <span
              key={ROTATING_WORDS[wordIndex]}
              className="inline-block text-[#B8F2E6] underline decoration-[#FF6B5E] decoration-4 underline-offset-4 animate-word-in"
            >
              {ROTATING_WORDS[wordIndex]}
            </span>{' '}
            study spot
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#FCFCFC]/90 max-w-2xl mx-auto leading-relaxed">
            Libraries and cafés from Malad to Churchgate — drag the train,
            pick a mood, or shuffle a verified stop in seconds.
          </p>

          {/* Primary Actions: Find spots (Coral) + Surprise me (Mint) */}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleOpenFilteredResults}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
              Find spots
            </button>

            <button
              type="button"
              onClick={handleSurpriseShuffle}
              disabled={isShuffling}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#B8F2E6] text-[#14213D] text-base font-medium hover:bg-[#9BE9D9] disabled:opacity-75 transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Shuffle
                className={`w-4 h-4 shrink-0 ${isShuffling ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isShuffling ? 'Shuffling...' : 'Surprise me'}
            </button>
          </div>
        </div>

        {/* Full-Width Rounded Animated Café Illustration directly below heading/tagline, above filters */}
        <div className="mt-8 space-y-3">
          <div className="relative">
            <AnimatedCafeStage
              mode="inline"
              onHotspotFilter={(partial) => onApplyFilters(partial)}
              onTapBookStack={() => setInlineBookOpen(true)}
            />

            {onReplayOpening && (
              <button
                type="button"
                onClick={onReplayOpening}
                className="absolute top-3 right-3 z-20 min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#14213D]/82 backdrop-blur-md text-[#FCFCFC] border border-[#FCFCFC]/25 text-xs sm:text-sm font-medium hover:bg-[#FCFCFC] hover:text-[#14213D] transition-colors inline-flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Full-screen view
              </button>
            )}
          </div>

          <p className="text-center text-sm text-[#FCFCFC]/85">
            Tap the glowing dots on the laptop, headphones, or coffee to filter — or tap the stack of books to pick a station &amp; mood.
          </p>
        </div>

        {inlineBookOpen && (
          <RisingBookModal
            initialStation={selectedStation}
            initialMood={activeMood}
            onSelectComplete={({ station, mood }) => {
              const nextIdx = ACTIVE_STATIONS_WITH_SPOTS.indexOf(station);
              if (nextIdx !== -1) setStationIdx(nextIdx);
              setActiveMood(mood);
              setSurpriseId(null);
              setInlineBookOpen(false);
              consoleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }}
            onClose={() => setInlineBookOpen(false)}
          />
        )}

        {/* Interactive Console: Frosted White Card floating over Prism Light Leak */}
        <div
          ref={consoleRef}
          className="mt-8 bg-[#FCFCFC]/92 backdrop-blur-md text-[#14213D] rounded-2xl p-4 sm:p-6 lg:p-7 border border-[#FCFCFC]/50 shadow-2xl"
        >
          {/* Mood Selector Row */}
          <div className="flex flex-col items-center justify-center gap-3 pb-5 border-b border-[#14213D]/12 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-sm text-[#14213D]/75 mr-1">Mood:</span>
              {MOODS.map((m) => {
                const isSelected = activeMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveMood(isSelected ? null : m.id);
                      setSurpriseId(null);
                    }}
                    aria-pressed={isSelected}
                    className={`min-h-[42px] px-4 py-2 rounded-lg text-sm sm:text-base transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#14213D] text-[#FCFCFC] font-medium'
                        : 'bg-[#B8F2E6]/70 text-[#14213D] hover:bg-[#B8F2E6]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
              {activeMood && (
                <button
                  type="button"
                  onClick={() => setActiveMood(null)}
                  className="min-h-[38px] px-2.5 text-sm text-[#14213D] underline underline-offset-4 hover:text-[#FF6B5E] cursor-pointer"
                >
                  Clear mood
                </button>
              )}
            </div>

            <p className="text-sm font-medium text-[#14213D] tabular-nums">
              Selected stop: {selectedStation} · {stationSpots.length} verified
            </p>
          </div>

          {/* Draggable & Tappable Train Track (Malad to Churchgate) */}
          <div className="mt-5">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-4 text-sm text-[#14213D]/80 mb-2.5 text-center">
              <span>Drag the train or tap a station</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-[#14213D]">
                Malad → Churchgate
              </span>
            </div>

            <div className="overflow-x-auto pb-2 -mx-1 px-1">
              <div className="min-w-[680px] pt-9 pb-2.5 px-4 rounded-xl bg-[#ECFBF7] border border-[#14213D]/12 select-none">
                {/* Interactive Draggable Rail Zone */}
                <div
                  ref={railRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Western line station train selector from Malad to Churchgate"
                  aria-valuemin={0}
                  aria-valuemax={ACTIVE_STATIONS_WITH_SPOTS.length - 1}
                  aria-valuenow={stationIdx}
                  aria-valuetext={selectedStation}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setStationIdx((i) =>
                        Math.min(ACTIVE_STATIONS_WITH_SPOTS.length - 1, i + 1)
                      );
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setStationIdx((i) => Math.max(0, i - 1));
                    }
                  }}
                  className={`relative mx-7 touch-none ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                >
                  {/* Animated Local Train */}
                  <div
                    aria-hidden="true"
                    className={`absolute -top-9 -ml-7 pointer-events-none ${
                      isDragging
                        ? ''
                        : 'transition-[left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
                    }`}
                    style={{ left: `${trainPercent}%` }}
                  >
                    <svg
                      width="56"
                      height="30"
                      viewBox="0 0 56 30"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M23 5 L28 1 L33 5"
                        stroke="#14213D"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <rect x="3" y="6" width="50" height="18" rx="4" fill="#14213D" />
                      <rect x="3" y="16" width="50" height="4" fill="#FF6B5E" />
                      <rect x="9" y="9" width="7" height="5" rx="1" fill="#B8F2E6" />
                      <rect x="19" y="9" width="7" height="5" rx="1" fill="#B8F2E6" />
                      <rect x="29" y="9" width="7" height="5" rx="1" fill="#B8F2E6" />
                      <rect x="39" y="9" width="8" height="5" rx="1" fill="#B8F2E6" />
                      <circle cx="14" cy="26" r="2.75" fill="#14213D" stroke="#FCFCFC" strokeWidth="1" />
                      <circle cx="42" cy="26" r="2.75" fill="#14213D" stroke="#FCFCFC" strokeWidth="1" />
                    </svg>
                  </div>

                  {/* Rail Track */}
                  <div
                    aria-hidden="true"
                    className="absolute left-0 right-0 top-[14px] h-2 rounded-full bg-[#14213D]/15"
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute left-0 top-[14px] h-2 rounded-full bg-[#FF6B5E] ${
                      isDragging
                        ? ''
                        : 'transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
                    }`}
                    style={{ width: `${trainPercent}%` }}
                  />

                  {/* Tappable Station Stops */}
                  <div className="relative z-10 flex items-start justify-between">
                    {ACTIVE_STATIONS_WITH_SPOTS.map((st, idx) => {
                      const active = idx === stationIdx;
                      return (
                        <button
                          key={st}
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => {
                            setStationIdx(idx);
                            setSurpriseId(null);
                          }}
                          className="flex flex-col items-center gap-1.5 -mx-4 px-1.5 pb-1 min-w-[66px] min-h-[48px] cursor-pointer group"
                        >
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-transform ${
                              active
                                ? 'bg-[#FF6B5E] border-[#14213D] scale-110'
                                : 'bg-[#FCFCFC] border-[#14213D] group-hover:bg-[#14213D]'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                active
                                  ? 'bg-[#14213D]'
                                  : 'bg-[#14213D] group-hover:bg-[#B8F2E6]'
                              }`}
                            />
                          </span>
                          <span
                            className={`text-xs whitespace-nowrap ${
                              active
                                ? 'font-semibold text-[#14213D]'
                                : 'text-[#14213D]/80 group-hover:text-[#14213D]'
                            }`}
                          >
                            {st}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview Cards with Live Google Places Photos & Verified Phone Links */}
          <div className="mt-5">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 mb-4 text-center">
              <p className="text-sm sm:text-base font-medium text-[#14213D]">
                {surpriseId
                  ? `Surprise stop at ${selectedStation}`
                  : usingNearbyFallback
                  ? `No ${MOODS.find((m) => m.id === activeMood)?.label.toLowerCase()} spot right at ${selectedStation} — closest matches on the line`
                  : `Live preview at ${selectedStation}`}
              </p>
              <button
                type="button"
                onClick={handleOpenFilteredResults}
                className="text-sm font-medium text-[#14213D] hover:text-[#FF6B5E] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                See all matching spots
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {previewSpots.map((spot) => {
                const isFav = favourites.includes(spot.id);
                const isSurpriseHighlight = spot.id === surpriseId;
                return (
                  <article
                    key={spot.id}
                    className={`rounded-xl overflow-hidden border transition-colors flex flex-col sm:flex-row ${
                      isSurpriseHighlight
                        ? 'bg-[#14213D] text-[#FCFCFC] border-[#14213D]'
                        : 'bg-[#FCFCFC] text-[#14213D] border-[#14213D]/15 hover:border-[#14213D]/40'
                    }`}
                  >
                    {/* Live Google Places Photo Thumbnail */}
                    <button
                      type="button"
                      onClick={() => onSelectSpot(spot.id)}
                      aria-label={`View ${spot.name}`}
                      className="sm:w-40 md:w-44 h-40 sm:h-auto shrink-0 overflow-hidden bg-[#14213D] cursor-pointer group"
                    >
                      <SpotMedia
                        spot={spot}
                        compact
                        priority
                        className="w-full h-full"
                      />
                    </button>

                    {/* Centered Card Details */}
                    <div className="p-4 flex flex-col justify-between flex-1 min-w-0 text-center">
                      <div className="relative">
                        <div className="flex items-start justify-center gap-2">
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs ${
                                isSurpriseHighlight
                                  ? 'text-[#B8F2E6]'
                                  : 'text-[#14213D]/75'
                              }`}
                            >
                              {spot.station} · {spot.type} · {spot.bookingLabel}
                            </p>
                            <button
                              type="button"
                              onClick={() => onSelectSpot(spot.id)}
                              className={`mt-1 text-center font-display text-base sm:text-lg font-semibold leading-snug hover:underline cursor-pointer ${
                                isSurpriseHighlight
                                  ? 'text-[#FCFCFC]'
                                  : 'text-[#14213D]'
                              }`}
                            >
                              {spot.name}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleFavourite(spot.id)}
                            aria-pressed={isFav}
                            aria-label={
                              isFav
                                ? `Remove ${spot.name} from favourites`
                                : `Save ${spot.name} to favourites`
                            }
                            className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center border transition-colors cursor-pointer ${
                              isFav
                                ? 'bg-[#FF6B5E] text-[#14213D] border-[#FF6B5E]'
                                : isSurpriseHighlight
                                ? 'bg-[#FCFCFC]/15 text-[#FCFCFC] border-[#FCFCFC]/25 hover:bg-[#FCFCFC]/25'
                                : 'bg-[#FCFCFC] text-[#14213D] border-[#14213D]/20 hover:bg-[#B8F2E6]'
                            }`}
                          >
                            <Heart
                              className="w-4 h-4"
                              fill={isFav ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <p
                          className={`mt-1.5 text-sm leading-relaxed line-clamp-1 tabular-nums ${
                            isSurpriseHighlight
                              ? 'text-[#FCFCFC]/85'
                              : 'text-[#14213D]/80'
                          }`}
                        >
                          {spot.timings}
                        </p>
                      </div>

                      <div
                        className={`mt-3 pt-3 border-t flex flex-wrap items-center justify-center gap-3 ${
                          isSurpriseHighlight
                            ? 'border-[#FCFCFC]/15'
                            : 'border-[#14213D]/12'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectSpot(spot.id)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                            isSurpriseHighlight
                              ? 'bg-[#B8F2E6] text-[#14213D] hover:bg-[#9BE9D9]'
                              : 'bg-[#FF6B5E] text-[#14213D] hover:bg-[#F2574A]'
                          }`}
                        >
                          Details
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        {spot.bookingType === 'online' && spot.bookingUrl ? (
                          <a
                            href={spot.bookingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`text-sm inline-flex items-center gap-1 hover:underline ${
                              isSurpriseHighlight
                                ? 'text-[#B8F2E6]'
                                : 'text-[#14213D]'
                            }`}
                          >
                            Book now
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        ) : spot.phone ? (
                          <a
                            href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                            className={`text-sm inline-flex items-center gap-1.5 hover:underline tabular-nums ${
                              isSurpriseHighlight
                                ? 'text-[#B8F2E6]'
                                : 'text-[#14213D]'
                            }`}
                          >
                            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                            {spot.phone}
                          </a>
                        ) : (
                          <span
                            className={`text-sm ${
                              isSurpriseHighlight
                                ? 'text-[#FCFCFC]/80'
                                : 'text-[#14213D]/75'
                            }`}
                          >
                            {spot.bookingLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        {/* Centered bottom link to browse full grouped list */}
        <div className="mt-5 flex flex-col items-center justify-center gap-2 text-center text-sm sm:text-base text-[#FCFCFC]/85">
          <p>
            All listings verified online on 23 Dec 2026 with official phone
            numbers, live Google Maps photos, addresses, and maps.
          </p>
          <button
            type="button"
            onClick={onBrowseAll}
            className="text-[#B8F2E6] hover:underline inline-flex items-center gap-1.5 cursor-pointer font-medium"
          >
            Browse all {STUDY_SPOTS.length} spots by station
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
