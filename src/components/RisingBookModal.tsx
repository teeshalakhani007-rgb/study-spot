import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { ACTIVE_STATIONS_WITH_SPOTS, MoodType } from '../data/spots';

interface RisingBookModalProps {
  initialStation?: string;
  initialMood?: MoodType | null;
  onSelectComplete: (selection: {
    station: string;
    mood: MoodType | null;
  }) => void;
  onClose: () => void;
}

const BOOK_MOODS: { id: MoodType; label: string }[] = [
  { id: 'quiet-focus', label: 'Quiet focus' },
  { id: 'coffee-work', label: 'Coffee and work' },
  { id: 'low-budget', label: 'Low budget' },
];

export default function RisingBookModal({
  initialStation = 'Bandra',
  initialMood = null,
  onSelectComplete,
  onClose,
}: RisingBookModalProps) {
  const [phase, setPhase] = useState<'rising' | 'opening' | 'open' | 'gliding'>(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'open'
        : 'rising'
  );
  const [chosenStation, setChosenStation] = useState<string>(initialStation);
  const [chosenMood, setChosenMood] = useState<MoodType | null>(initialMood);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPhase('open');
      return;
    }

    // Rise smoothly from the bottom-right book stack, then open the 3D cover
    const riseFrame = window.requestAnimationFrame(() => {
      setPhase('opening');
    });
    const openTimer = window.setTimeout(() => {
      setPhase('open');
    }, 420);

    return () => {
      window.cancelAnimationFrame(riseFrame);
      window.clearTimeout(openTimer);
    };
  }, []);

  const handleConfirm = (
    stationVal: string = chosenStation,
    moodVal: MoodType | null = chosenMood
  ) => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onSelectComplete({ station: stationVal, mood: moodVal });
      return;
    }
    setPhase('gliding');
    window.setTimeout(() => {
      onSelectComplete({ station: stationVal, mood: moodVal });
    }, 360);
  };

  const isCoverOpen = phase === 'open' || phase === 'gliding';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose your Western line station and study mood"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#0D0A08]/72 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`book-rise-wrap relative w-full max-w-[660px] ${
          phase === 'rising'
            ? 'book-rise-start'
            : phase === 'gliding'
            ? 'book-rise-glide'
            : 'book-rise-center'
        }`}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close book selector"
          className="absolute -top-12 right-0 z-30 min-h-[40px] min-w-[40px] px-3 py-1.5 rounded-lg bg-[#FAF9F6] text-[#8B0000] border border-[#8B0000]/25 text-sm font-medium inline-flex items-center gap-1.5 shadow-md hover:bg-[#87CEEB] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          Close
        </button>

        <div className="book-stage w-full">
          <div
            className={`book-assembly relative mx-auto w-full min-h-[340px] sm:min-h-[370px] ${
              isCoverOpen ? 'book-opened' : 'book-resting'
            }`}
          >
            {/* Soft shadow beneath the risen book */}
            <div
              aria-hidden="true"
              className="absolute -bottom-5 left-6 right-6 h-8 rounded-full bg-black/55 blur-lg pointer-events-none"
            />

            {/* Paper edge thickness on right */}
            <div
              aria-hidden="true"
              className="absolute inset-y-1.5 right-0 w-1/2 translate-x-1.5 rounded-r-xl bg-[#EAE4D7] border border-[#8B0000]/20 shadow-lg"
            />

            {/* RIGHT PAGE — Interactive Station & Mood Selectors */}
            <div className="absolute inset-y-0 right-0 w-1/2 bg-[#FAF9F6] text-[#8B0000] rounded-r-xl border border-[#8B0000]/20 p-3.5 sm:p-5 flex flex-col justify-between text-center shadow-inner overflow-y-auto">
              <div>
                <p className="font-display text-xs sm:text-sm font-semibold text-[#8B0000]">
                  Pick a station
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {ACTIVE_STATIONS_WITH_SPOTS.map((st) => {
                    const active = chosenStation === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setChosenStation(st)}
                        className={`px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#8B0000] text-[#FAF9F6]'
                            : 'bg-[#87CEEB]/55 text-[#8B0000] hover:bg-[#87CEEB]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3 sm:mt-4 font-display text-xs sm:text-sm font-semibold text-[#8B0000]">
                  Pick a mood
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {BOOK_MOODS.map((m) => {
                    const active = chosenMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setChosenMood(active ? null : m.id)
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#8B0000] text-[#FAF9F6]'
                            : 'bg-[#87CEEB]/55 text-[#8B0000] hover:bg-[#87CEEB]'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#87CEEB]/70">
                <button
                  type="button"
                  onClick={() => handleConfirm()}
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#8B0000] text-[#FAF9F6] text-xs sm:text-sm font-medium hover:bg-[#6E0000] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Continue to {chosenStation}
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Book Spine Groove */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-1/2 -ml-1.5 w-3 bg-gradient-to-r from-[#5F0000] via-[#8B0000] to-[#5F0000] rounded-sm z-10 pointer-events-none shadow-md"
            />

            {/* 3D Turning Cover -> Left Open Page */}
            <div
              className={`book-cover-flap absolute inset-y-0 right-0 w-1/2 z-20 ${
                isCoverOpen ? 'book-is-open' : ''
              }`}
            >
              {/* Front Closed Dark Red Cover */}
              <div className="book-cover-face absolute inset-0 bg-[#8B0000] text-[#FAF9F6] rounded-r-xl border-2 border-[#FAF9F6]/20 p-4 sm:p-6 flex flex-col items-center justify-between text-center shadow-2xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-r-lg border border-[#87CEEB]/40"
                />
                <span className="font-display text-xs sm:text-sm font-semibold text-[#87CEEB]">
                  Mumbai · Western Line
                </span>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#FAF9F6] leading-tight">
                    SpotToStudy
                  </p>
                  <p className="mt-1.5 font-display text-xs sm:text-sm font-semibold text-[#FAF9F6]/90">
                    Cafés &amp; libraries from Malad to Churchgate
                  </p>
                </div>
                <span className="font-display text-xs font-semibold text-[#87CEEB]">
                  Opening guide…
                </span>
              </div>

              {/* INSIDE LEFT PAGE */}
              <div className="book-cover-face book-cover-inside absolute inset-0 bg-[#FAF9F6] text-[#8B0000] rounded-l-xl border border-[#8B0000]/20 p-4 sm:p-6 flex flex-col items-center justify-between text-center shadow-inner">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="font-display text-xs sm:text-sm font-semibold text-[#8B0000]/80">
                    SpotToStudy
                  </span>
                  <span className="w-10 h-1 rounded-full bg-[#87CEEB]" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg sm:text-2xl font-semibold text-[#8B0000] leading-tight">
                    Find your next study spot
                  </h2>
                  <p className="font-display text-xs sm:text-sm font-semibold text-[#8B0000]/85 leading-relaxed">
                    Libraries and cafés from Malad to Churchgate
                  </p>
                  <p className="pt-1 text-xs text-[#8B0000]/75">
                    Selected: <span className="font-semibold text-[#8B0000]">{chosenStation}</span>
                    {chosenMood
                      ? ` · ${BOOK_MOODS.find((m) => m.id === chosenMood)?.label}`
                      : ''}
                  </p>
                </div>

                <div className="w-full pt-2 border-t border-[#87CEEB]/70 font-display text-xs font-semibold text-[#8B0000]/75">
                  Malad → Churchgate
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
