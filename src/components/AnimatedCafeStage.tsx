import { CSSProperties, useEffect, useRef, useState } from 'react';
import { BookOpen, Coffee, Headphones, Wifi } from 'lucide-react';
import { SpotFilters } from '../types/filters';

export const CAFE_ARTWORK_SRC =
  '/assets/aistudio/Golden-Hour_Study_Cafe__a4a89b08.png';

export type CafeHotspotAction = 'wifi' | 'quiet' | 'cafes';

interface AnimatedCafeStageProps {
  mode: 'fullscreen' | 'inline';
  onHotspotFilter: (partial: Partial<SpotFilters>, action: CafeHotspotAction) => void;
  onTapBookStack: () => void;
  enableParallax?: boolean;
}

const DUST_MOTES: {
  left: string;
  top: string;
  size: number;
  dur: string;
  delay: string;
}[] = [
  { left: '7%', top: '14%', size: 3, dur: '9.5s', delay: '0s' },
  { left: '12%', top: '26%', size: 4, dur: '11s', delay: '1.2s' },
  { left: '16%', top: '19%', size: 2.5, dur: '8.4s', delay: '2.6s' },
  { left: '19%', top: '38%', size: 3.5, dur: '10.2s', delay: '0.7s' },
  { left: '23%', top: '22%', size: 3, dur: '12s', delay: '3.1s' },
  { left: '27%', top: '44%', size: 4, dur: '9.8s', delay: '1.8s' },
  { left: '31%', top: '16%', size: 2.5, dur: '8.8s', delay: '4.0s' },
  { left: '34%', top: '31%', size: 3.5, dur: '11.4s', delay: '2.1s' },
  { left: '38%', top: '48%', size: 3, dur: '9.2s', delay: '0.4s' },
  { left: '21%', top: '53%', size: 2.5, dur: '10.6s', delay: '3.5s' },
  { left: '10%', top: '45%', size: 3, dur: '11.8s', delay: '1.5s' },
  { left: '29%', top: '28%', size: 4, dur: '8.9s', delay: '2.9s' },
  { left: '41%', top: '36%', size: 2.5, dur: '10.4s', delay: '4.4s' },
  { left: '14%', top: '33%', size: 3, dur: '9.1s', delay: '5.0s' },
];

export default function AnimatedCafeStage({
  mode,
  onHotspotFilter,
  onTapBookStack,
  enableParallax = false,
}: AnimatedCafeStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchStartRef = useRef<{ x: number; baseOffsetX: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Gentle mouse movement parallax on desktop (fullscreen mode)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableParallax || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({
      x: Number((-normX * 2.4).toFixed(2)),
      y: Number((-normY * 1.4).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    if (!enableParallax) return;
    setOffset({ x: 0, y: 0 });
  };

  // Smooth touch swipe movement on phones (fullscreen mode)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!enableParallax || reducedMotion || e.touches.length === 0) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      baseOffsetX: offset.x,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!enableParallax || reducedMotion || !touchStartRef.current) return;
    const deltaPx = e.touches[0].clientX - touchStartRef.current.x;
    const nextX = Math.max(-14, Math.min(14, touchStartRef.current.baseOffsetX + deltaPx * 0.045));
    setOffset((prev) => ({ ...prev, x: Number(nextX.toFixed(2)) }));
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  const parallaxStyle: CSSProperties =
    enableParallax && !reducedMotion
      ? {
          transform: `translate3d(${offset.x}%, ${offset.y}%, 0)`,
          transition: touchStartRef.current
            ? 'none'
            : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
        }
      : {};

  // Inner stage holds the exact 16:9 artwork + pixel-locked effects so nothing ever drifts or stretches.
  const stageContent = (
    <div
      className={`relative w-full h-full ${
        !reducedMotion ? 'cafe-slow-zoom' : ''
      }`}
    >
      {/* Unchanged Café Artwork */}
      <img
        src={CAFE_ARTWORK_SRC}
        alt="Golden-hour study café illustration with warm hanging lamps, sunlit windows, espresso machine, students studying on laptops with headphones, and a stack of books on the foreground table"
        draggable={false}
        className="block w-full h-full object-cover select-none"
      />

      {/* LAYER 1: Soft Golden Sunlight & Floating Dust near Left Windows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Warm golden sunbeams streaming diagonally from the left café windows */}
        <div
          className={`absolute -left-[6%] -top-[6%] w-[56%] h-[78%] mix-blend-screen ${
            !reducedMotion ? 'sunbeam-shimmer' : 'opacity-50'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 22% 28%, rgba(255, 224, 150, 0.44) 0%, rgba(255, 195, 105, 0.2) 45%, transparent 74%)',
          }}
        />
        <div
          className={`absolute left-[2%] top-[8%] w-[46%] h-[62%] mix-blend-screen ${
            !reducedMotion ? 'sunbeam-shimmer' : 'opacity-40'
          }`}
          style={{
            background:
              'linear-gradient(128deg, rgba(255, 232, 168, 0.28) 0%, rgba(255, 206, 120, 0.14) 36%, transparent 66%)',
          }}
        />

        {/* Floating golden dust motes near windows */}
        {!reducedMotion &&
          DUST_MOTES.map((mote, i) => (
            <span
              key={i}
              className="dust-mote absolute rounded-full bg-[#FFE9AE] shadow-[0_0_6px_rgba(255,222,135,0.9)]"
              style={
                {
                  left: mote.left,
                  top: mote.top,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  '--dust-dur': mote.dur,
                  '--dust-delay': mote.delay,
                } as CSSProperties
              }
            />
          ))}
      </div>

      {/* LAYER 2: Warm Gently Flickering Hanging Lamps, Wall Orb & Table Lamp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Hanging Lamp 1 (above bookshelf) */}
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-[15%] aspect-square rounded-full mix-blend-screen ${
            !reducedMotion ? 'lamp-flicker-1' : 'opacity-70'
          }`}
          style={{
            left: '53.8%',
            top: '13.2%',
            background:
              'radial-gradient(circle, rgba(255, 236, 176, 0.85) 0%, rgba(255, 184, 77, 0.36) 36%, transparent 70%)',
          }}
        />

        {/* Hanging Lamp 2 (center smaller pendant) */}
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-[12%] aspect-square rounded-full mix-blend-screen ${
            !reducedMotion ? 'lamp-flicker-2' : 'opacity-65'
          }`}
          style={{
            left: '69.2%',
            top: '16.5%',
            background:
              'radial-gradient(circle, rgba(255, 234, 170, 0.82) 0%, rgba(255, 180, 72, 0.34) 38%, transparent 72%)',
          }}
        />

        {/* Hanging Lamp 3 (right larger pendant over menu board) */}
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-[17%] aspect-square rounded-full mix-blend-screen ${
            !reducedMotion ? 'lamp-flicker-3' : 'opacity-72'
          }`}
          style={{
            left: '77.2%',
            top: '9.8%',
            background:
              'radial-gradient(circle, rgba(255, 238, 182, 0.88) 0%, rgba(255, 188, 78, 0.38) 38%, transparent 70%)',
          }}
        />

        {/* Wall Shelf Glowing Orb Lamp */}
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-[9%] aspect-square rounded-full mix-blend-screen ${
            !reducedMotion ? 'lamp-flicker-2' : 'opacity-70'
          }`}
          style={{
            left: '65.4%',
            top: '24.4%',
            background:
              'radial-gradient(circle, rgba(255, 236, 175, 0.9) 0%, rgba(255, 184, 78, 0.4) 40%, transparent 72%)',
          }}
        />

        {/* Foreground Mushroom Table Lamp (beside the book stack) */}
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-[20%] aspect-square rounded-full mix-blend-screen ${
            !reducedMotion ? 'lamp-table-glow' : 'opacity-78'
          }`}
          style={{
            left: '83.6%',
            top: '85.5%',
            background:
              'radial-gradient(circle, rgba(255, 230, 152, 0.88) 0%, rgba(255, 174, 66, 0.42) 38%, rgba(255, 145, 45, 0.12) 60%, transparent 75%)',
          }}
        />
      </div>

      {/* LAYER 3: Rising Steam from the Right-Side Espresso Machine */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-[10%] h-[20%]"
          style={{ left: '89.2%', top: '18.5%' }}
        >
          <svg
            viewBox="0 0 90 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full overflow-visible"
          >
            <path
              d="M24 108 C14 86, 34 68, 22 44 C14 28, 26 16, 20 4"
              stroke="#FFF3DB"
              strokeWidth="4.2"
              strokeLinecap="round"
              opacity="0.72"
              className="espresso-steam-1"
              style={{ filter: 'blur(2.2px)' }}
            />
            <path
              d="M46 112 C36 88, 58 66, 44 40 C36 24, 50 12, 44 0"
              stroke="#FFF6E5"
              strokeWidth="4.8"
              strokeLinecap="round"
              opacity="0.78"
              className="espresso-steam-2"
              style={{ filter: 'blur(2.5px)' }}
            />
            <path
              d="M66 106 C58 84, 74 68, 64 46 C58 32, 70 20, 64 8"
              stroke="#FFF3DB"
              strokeWidth="3.6"
              strokeLinecap="round"
              opacity="0.65"
              className="espresso-steam-3"
              style={{ filter: 'blur(2px)' }}
            />
          </svg>
        </div>
      )}

      {/* LAYER 4: Clickable Glowing Dots (Laptop -> Wi-Fi, Headphones -> Quiet, Coffee -> Cafés) */}
      {/* Laptop Glowing Dot -> Wi-Fi filter */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onHotspotFilter({ wifi: 'Fast & free' }, 'wifi');
        }}
        aria-label="Filter study spots by Wi-Fi"
        style={{ left: '44.8%', top: '85.8%' }}
        className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B8F2E6] rounded-full"
      >
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className="hotspot-pulse absolute w-5 h-5 rounded-full bg-[#B8F2E6]/75"
          />
        )}
        <span
          aria-hidden="true"
          className="relative w-3.5 h-3.5 rounded-full bg-[#B8F2E6] ring-2 ring-[#14213D] shadow-[0_0_14px_rgba(184,242,230,0.95)] transition-transform duration-200 group-hover:scale-125"
        />
        <span className="pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#14213D]/95 text-[#FCFCFC] border border-[#B8F2E6]/50 px-2.5 py-1 text-xs font-medium shadow-lg inline-flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 transition-opacity duration-200">
          <Wifi className="w-3.5 h-3.5 text-[#B8F2E6] shrink-0" aria-hidden="true" />
          Wi-Fi spots
        </span>
      </button>

      {/* Headphones Glowing Dot -> Quiet spots */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onHotspotFilter({ type: 'Library' }, 'quiet');
        }}
        aria-label="Browse quiet study spots and libraries"
        style={{ left: '63.3%', top: '67.5%' }}
        className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B8F2E6] rounded-full"
      >
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className="hotspot-pulse absolute w-5 h-5 rounded-full bg-[#FFE4A0]/80"
          />
        )}
        <span
          aria-hidden="true"
          className="relative w-3.5 h-3.5 rounded-full bg-[#FFE4A0] ring-2 ring-[#14213D] shadow-[0_0_14px_rgba(255,228,160,0.95)] transition-transform duration-200 group-hover:scale-125"
        />
        <span className="pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#14213D]/95 text-[#FCFCFC] border border-[#FFE4A0]/50 px-2.5 py-1 text-xs font-medium shadow-lg inline-flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 transition-opacity duration-200">
          <Headphones className="w-3.5 h-3.5 text-[#FFE4A0] shrink-0" aria-hidden="true" />
          Quiet spots
        </span>
      </button>

      {/* Coffee Glowing Dot -> Cafés */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onHotspotFilter({ type: 'Café' }, 'cafes');
        }}
        aria-label="Browse work-friendly cafés"
        style={{ left: '53.6%', top: '82.2%' }}
        className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF6B5E] rounded-full"
      >
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className="hotspot-pulse absolute w-5 h-5 rounded-full bg-[#FF6B5E]/80"
          />
        )}
        <span
          aria-hidden="true"
          className="relative w-3.5 h-3.5 rounded-full bg-[#FF6B5E] ring-2 ring-[#14213D] shadow-[0_0_14px_rgba(255,107,94,0.95)] transition-transform duration-200 group-hover:scale-125"
        />
        <span className="pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#14213D]/95 text-[#FCFCFC] border border-[#FF6B5E]/55 px-2.5 py-1 text-xs font-medium shadow-lg inline-flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 transition-opacity duration-200">
          <Coffee className="w-3.5 h-3.5 text-[#FF6B5E] shrink-0" aria-hidden="true" />
          Cafés
        </span>
      </button>

      {/* LAYER 5: Tappable Stack of Books (bottom-right foreground table) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTapBookStack();
        }}
        aria-label="Tap the stack of books to open station and mood selectors"
        style={{ left: '91%', top: '94.5%' }}
        className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 w-[14%] min-w-[76px] h-[11%] min-h-[48px] flex items-center justify-center rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFE4A0]"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-xl border border-[#FFE4A0]/55 bg-[#FFE4A0]/10 group-hover:bg-[#FFE4A0]/25 group-hover:border-[#FFE4A0] transition-colors shadow-[0_0_20px_rgba(255,212,120,0.35)]"
        />
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className="hotspot-pulse absolute w-5 h-5 rounded-full bg-[#FFE4A0]/75"
          />
        )}
        <span
          aria-hidden="true"
          className="relative w-3 h-3 rounded-full bg-[#FFE4A0] ring-2 ring-[#8B0000] shadow-[0_0_12px_rgba(255,228,160,0.95)]"
        />
        <span className="pointer-events-none absolute bottom-full mb-2 right-0 whitespace-nowrap rounded-lg bg-[#8B0000]/95 text-[#FAF9F6] border border-[#FFE4A0]/55 px-2.5 py-1 text-xs font-medium shadow-lg inline-flex items-center gap-1.5 opacity-100 transition-opacity duration-200">
          <BookOpen className="w-3.5 h-3.5 text-[#FFE4A0] shrink-0" aria-hidden="true" />
          Tap books
        </span>
      </button>
    </div>
  );

  if (mode === 'inline') {
    return (
      <div
        ref={containerRef}
        className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#1A120C] border border-[#FCFCFC]/25 shadow-2xl"
      >
        {stageContent}
      </div>
    );
  }

  // Full-screen mode: aspect-locked 16:9 canvas sized to cover viewport without distortion,
  // with sensible mobile horizontal framing so foreground student, laptop, headphones, and lamp stay visible.
  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="absolute inset-0 overflow-hidden bg-[#120C08] touch-pan-y"
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-[58%] sm:-translate-x-1/2 -translate-y-1/2"
        style={{
          width: 'max(106vw, 188vh)',
          height: 'max(106vh, 59.6vw)',
        }}
      >
        <div className="w-full h-full" style={parallaxStyle}>
          {stageContent}
        </div>
      </div>
    </div>
  );
}
