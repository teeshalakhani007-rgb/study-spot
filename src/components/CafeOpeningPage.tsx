import { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { MoodType } from '../data/spots';
import { SpotFilters } from '../types/filters';
import AnimatedCafeStage, { CafeHotspotAction } from './AnimatedCafeStage';
import RisingBookModal from './RisingBookModal';

interface CafeOpeningPageProps {
  onComplete: (selection?: { station?: string; mood?: MoodType | null }) => void;
  onHotspotFilter: (partial: Partial<SpotFilters>) => void;
}

export default function CafeOpeningPage({
  onComplete,
  onHotspotFilter,
}: CafeOpeningPageProps) {
  const [bookOpen, setBookOpen] = useState(false);
  const [exiting, setExiting] = useState(false);

  const finishWithTransition = (selection?: {
    station?: string;
    mood?: MoodType | null;
  }) => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onComplete(selection);
      return;
    }
    setExiting(true);
    window.setTimeout(() => {
      onComplete(selection);
    }, 420);
  };

  const handleHotspot = (
    partial: Partial<SpotFilters>,
    _action: CafeHotspotAction
  ) => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onHotspotFilter(partial);
      return;
    }
    setExiting(true);
    window.setTimeout(() => {
      onHotspotFilter(partial);
    }, 340);
  };

  const handleBookSelection = (selection: {
    station: string;
    mood: MoodType | null;
  }) => {
    setBookOpen(false);
    finishWithTransition(selection);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SpotToStudy Golden-Hour Study Café Opening"
      className={`fixed inset-0 z-50 bg-[#120C08] overflow-hidden ${
        exiting ? 'intro-glide-in' : ''
      }`}
    >
      {/* Full-Screen Animated Café Artwork with Lamps, Sunlight Dust, Steam, Parallax & Hotspots */}
      <AnimatedCafeStage
        mode="fullscreen"
        enableParallax
        onHotspotFilter={handleHotspot}
        onTapBookStack={() => setBookOpen(true)}
      />

      {/* Soft dark readability overlay concentrated at the top so lower foreground lamps & hotspots stay luminous */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#0C0907]/68 via-[#0C0907]/22 to-transparent"
      />

      {/* Visible Skip Button (Top Right) */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30">
        <button
          type="button"
          onClick={() => finishWithTransition()}
          className="min-h-[44px] px-5 py-2 rounded-lg bg-[#14213D]/85 backdrop-blur-md text-[#FCFCFC] border border-[#FCFCFC]/30 text-base font-medium shadow-lg hover:bg-[#FCFCFC] hover:text-[#14213D] transition-colors cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Centered Readable Title & Primary Action placed on Soft Dark Overlay */}
      {!bookOpen && (
        <div className="pointer-events-none relative z-20 flex flex-col items-center justify-start pt-14 sm:pt-16 md:pt-20 px-4 text-center">
          <div className="pointer-events-auto max-w-xl mx-auto rounded-2xl bg-[#100B08]/64 backdrop-blur-md border border-[#FFE4A0]/28 px-5 py-5 sm:px-9 sm:py-7 shadow-2xl">
            <div className="inline-flex items-center justify-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-white overflow-hidden shadow-sm ring-1 ring-[#FFE4A0]/40 flex items-center justify-center shrink-0">
                <img
                  src="/assets/aistudio/Study_Cafe__Finder_Logo_04e2d810.png"
                  alt="SpotToStudy logo"
                  className="w-full h-full object-cover object-center scale-[1.12]"
                />
              </span>
              <p className="font-display text-lg sm:text-xl font-semibold text-[#FFE4A0] tracking-tight">
                SpotToStudy
              </p>
            </div>
            <h1 className="mt-2 font-display text-[clamp(1.9rem,4.2vw,3.15rem)] font-semibold text-[#FCFCFC] leading-[1.12] tracking-tight">
              Find your next study spot
            </h1>
            <p className="mt-2.5 text-base text-[#FCFCFC]/90 leading-relaxed">
              Libraries and cafés from Malad to Churchgate, Mumbai
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setBookOpen(true)}
                className="min-h-[48px] px-7 py-3 rounded-xl bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-2 shadow-lg whitespace-nowrap cursor-pointer"
              >
                Start exploring
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setBookOpen(true)}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#FCFCFC]/15 text-[#FCFCFC] border border-[#FFE4A0]/40 text-base font-medium hover:bg-[#FCFCFC]/25 transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer sm:hidden"
              >
                <BookOpen className="w-4 h-4 shrink-0 text-[#FFE4A0]" aria-hidden="true" />
                Open book
              </button>
            </div>

            <p className="mt-3.5 text-xs sm:text-sm text-[#FCFCFC]/80">
              Tap the glowing dots on the laptop, headphones, coffee, or books below
            </p>
          </div>
        </div>
      )}

      {/* Rising 3D Page-Turn Book Selector (triggered by "Start exploring" or tapping the stack of books) */}
      {bookOpen && (
        <RisingBookModal
          onSelectComplete={handleBookSelection}
          onClose={() => setBookOpen(false)}
        />
      )}
    </div>
  );
}
