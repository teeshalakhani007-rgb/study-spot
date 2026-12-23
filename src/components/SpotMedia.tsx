import { useEffect, useRef, useState } from 'react';
import { Coffee, BookOpen, MapPin } from 'lucide-react';
import { StudySpot } from '../data/spots';
import { useGooglePlacePhoto } from '../hooks/useGooglePlacePhoto';

interface SpotMediaProps {
  spot: StudySpot;
  className?: string;
  compact?: boolean;
  priority?: boolean;
}

export default function SpotMedia({
  spot,
  className = '',
  compact = false,
  priority = false,
}: SpotMediaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState<boolean>(priority);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
  }, [spot.id]);

  useEffect(() => {
    if (priority || inView) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [priority, inView]);

  const { photo, loading } = useGooglePlacePhoto(
    spot.mapQuery,
    inView,
    compact ? 420 : 840,
    compact ? 320 : 540
  );

  const showLivePhoto = Boolean(photo?.photoUri && !imgFailed);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#14213D] select-none ${className}`}
    >
      {showLivePhoto && photo ? (
        <img
          src={photo.photoUri}
          alt={`Google Maps photograph of ${spot.name} near ${spot.station}, Mumbai`}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : loading ? (
        <div className="w-full h-full bg-gradient-to-br from-[#14213D] via-[#1E3156] to-[#14213D] animate-pulse flex flex-col items-center justify-center gap-2 text-[#B8F2E6]/90 p-4 text-center">
          {spot.type === 'Café' ? (
            <Coffee className={compact ? 'w-6 h-6' : 'w-8 h-8'} aria-hidden="true" />
          ) : (
            <BookOpen className={compact ? 'w-6 h-6' : 'w-8 h-8'} aria-hidden="true" />
          )}
          {!compact && (
            <span className="text-xs text-[#FCFCFC]/75">
              Loading Google photo…
            </span>
          )}
        </div>
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#14213D] to-[#1E3156] flex flex-col items-center justify-center gap-1.5 text-[#B8F2E6] p-4 text-center">
          {spot.type === 'Café' ? (
            <Coffee className={compact ? 'w-6 h-6' : 'w-8 h-8'} aria-hidden="true" />
          ) : (
            <BookOpen className={compact ? 'w-6 h-6' : 'w-8 h-8'} aria-hidden="true" />
          )}
          <span className="text-xs sm:text-sm text-[#FCFCFC]/90 font-medium">
            {spot.station} · {spot.type}
          </span>
          {!compact && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#B8F2E6]/85">
              <MapPin className="w-3 h-3" aria-hidden="true" />
              Photos available on Google Maps
            </span>
          )}
        </div>
      )}

      {/* Subtle bottom gradient for caption & Google photo attribution legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#14213D]/85 via-[#14213D]/35 to-transparent"
      />

      {/* Mandatory Google Places Photo Author Attribution */}
      {showLivePhoto && photo && (
        <div className="absolute top-2.5 left-2.5 z-10 max-w-[75%]">
          {photo.authorName && photo.authorUri ? (
            <a
              href={photo.authorUri}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="block truncate rounded bg-[#14213D]/80 backdrop-blur-sm px-2 py-0.5 text-[11px] text-[#FCFCFC]/95 hover:text-[#B8F2E6] underline-offset-2 hover:underline"
              title={`Google Maps photo by ${photo.authorName}`}
            >
              Google photo · {photo.authorName}
            </a>
          ) : photo.authorName ? (
            <span className="block truncate rounded bg-[#14213D]/80 backdrop-blur-sm px-2 py-0.5 text-[11px] text-[#FCFCFC]/95">
              Google photo · {photo.authorName}
            </span>
          ) : (
            <span className="block truncate rounded bg-[#14213D]/80 backdrop-blur-sm px-2 py-0.5 text-[11px] text-[#FCFCFC]/95">
              Photo via Google Maps
            </span>
          )}
        </div>
      )}

      {!compact && (
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-xs font-medium text-[#14213D] bg-[#FCFCFC]/95 px-2.5 py-1 rounded-md border border-[#14213D]/15 shadow-sm">
          <span>
            {spot.station} · {spot.type}
          </span>
          <span className="tabular-nums">Checked {spot.lastChecked}</span>
        </div>
      )}
    </div>
  );
}
