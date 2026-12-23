import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Heart,
  Phone,
  RotateCw,
} from 'lucide-react';
import { StudySpot } from '../data/spots';
import SpotMedia from './SpotMedia';
import { ChargingBattery, NoiseMeter } from './SpotIndicators';

interface SpotCardProps {
  spot: StudySpot;
  isFavourite: boolean;
  onToggleFavourite: (spotId: string) => void;
  onSelect: (spotId: string) => void;
}

export default function SpotCard({
  spot,
  isFavourite,
  onToggleFavourite,
  onSelect,
}: SpotCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [popping, setPopping] = useState(false);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavourite(spot.id);
    setPopping(true);
    window.setTimeout(() => setPopping(false), 280);
  };

  const handleFlipToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFlipped((prev) => !prev);
  };

  const showVerifiedCharging = spot.charging !== 'Not verified';
  const showVerifiedNoise = spot.noise !== 'Not verified';

  return (
    <article className="flip-scene h-full min-h-[480px] transition-transform duration-200 hover:-translate-y-1.5 group">
      <div className={`flip-card-inner h-full ${flipped ? 'is-flipped' : ''}`}>
        {/* FRONT FACE — Frosted Crisp White over Prism Light Leak */}
        <div
          className={`flip-card-face h-full bg-[#FCFCFC]/94 backdrop-blur-md border border-[#FCFCFC]/45 rounded-2xl overflow-hidden flex flex-col transition-shadow duration-200 hover:border-[#B8F2E6] hover:shadow-[0_18px_36px_-14px_rgba(10,14,26,0.55)] ${
            flipped ? 'pointer-events-none' : ''
          }`}
        >
          {/* Real Photo + Heart button */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => onSelect(spot.id)}
              aria-label={`Open full details for ${spot.name}`}
              className="block w-full aspect-[16/10] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D]"
            >
              <SpotMedia spot={spot} className="w-full h-full" />
            </button>

            <button
              type="button"
              onClick={handleHeartClick}
              aria-pressed={isFavourite}
              aria-label={
                isFavourite
                  ? `Remove ${spot.name} from favourites`
                  : `Save ${spot.name} to favourites`
              }
              className={`absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center border transition-colors cursor-pointer shadow-sm ${
                isFavourite
                  ? 'bg-[#FF6B5E] text-[#14213D] border-[#FF6B5E]'
                  : 'bg-[#FCFCFC]/95 text-[#14213D] border-[#14213D]/20 hover:bg-[#B8F2E6]'
              } ${popping ? 'animate-heart-pop' : ''}`}
            >
              <Heart
                className="w-5 h-5"
                fill={isFavourite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Front Content — Centered */}
          <div className="p-5 flex flex-col flex-1 text-center">
            <p className="text-sm text-[#14213D]/80 flex items-center justify-center flex-wrap gap-1.5">
              <span className="font-medium text-[#14213D]">{spot.station}</span>
              <span aria-hidden="true">·</span>
              <span>{spot.type}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#14213D]">
                {spot.bookingLabel}
              </span>
            </p>

            <button
              type="button"
              onClick={() => onSelect(spot.id)}
              className="mt-2 text-center font-display text-lg font-semibold text-[#14213D] leading-snug hover:text-[#FF6B5E] transition-colors cursor-pointer"
            >
              {spot.name}
            </button>

            <p className="mt-1.5 text-sm text-[#14213D]/75 line-clamp-2 leading-relaxed">
              {spot.address}
            </p>

            {/* Clean Verified Specs (No "Charging: Not verified" on cafés) */}
            <dl className="mt-4 pt-3.5 border-t border-[#14213D]/12 space-y-2.5 text-sm">
              <div className="flex items-center justify-center gap-2">
                <Clock
                  className="w-4 h-4 text-[#14213D]/70 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="sr-only">Timings</dt>
                  <dd className="text-[#14213D] line-clamp-1 tabular-nums">
                    {spot.timings}
                  </dd>
                </div>
              </div>

              {spot.phone ? (
                <div className="flex items-center justify-center gap-2">
                  <Phone
                    className="w-4 h-4 text-[#14213D]/70 shrink-0"
                    aria-hidden="true"
                  />
                  <dt className="sr-only">Phone</dt>
                  <dd className="min-w-0">
                    <a
                      href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#14213D] font-medium hover:text-[#FF6B5E] hover:underline tabular-nums"
                    >
                      {spot.phone}
                    </a>
                  </dd>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-1.5 text-[#14213D]/75">
                  <dt>Entry:</dt>
                  <dd className="font-medium text-[#14213D]">
                    {spot.bookingLabel}
                  </dd>
                </div>
              )}

              <div className="flex items-center justify-center gap-1.5">
                <dt className="text-[#14213D]/70 shrink-0">Cost:</dt>
                <dd className="text-[#14213D] line-clamp-1 tabular-nums">
                  {spot.costDisplay}
                </dd>
              </div>

              {(showVerifiedNoise || showVerifiedCharging) && (
                <div className="pt-1 flex flex-wrap items-center justify-center gap-4">
                  {showVerifiedNoise && <NoiseMeter level={spot.noise} compact />}
                  {showVerifiedCharging && (
                    <ChargingBattery status={spot.charging} compact />
                  )}
                </div>
              )}
            </dl>

            {/* Bottom bar */}
            <div className="mt-auto pt-4">
              <div className="pt-3 border-t border-[#14213D]/12 flex flex-col items-center gap-2.5 text-sm">
                <a
                  href={spot.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#14213D]/75 hover:text-[#14213D] hover:underline truncate max-w-[200px]"
                >
                  Source: {spot.sourceName}
                </a>

                <div className="flex items-center justify-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleFlipToggle}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#B8F2E6] text-[#14213D] text-sm hover:bg-[#9BE9D9] transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Flip
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(spot.id)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#FF6B5E] text-[#14213D] text-sm font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    Details
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BACK FACE — Translucent Midnight Navy over Prism Light Leak */}
        <div
          className={`flip-card-face flip-card-back absolute inset-0 bg-[#14213D]/92 backdrop-blur-md text-[#FCFCFC] border border-[#B8F2E6]/35 rounded-2xl p-5 flex flex-col justify-between text-center ${
            !flipped ? 'pointer-events-none' : ''
          }`}
        >
          <div className="relative">
            <button
              type="button"
              onClick={handleHeartClick}
              aria-pressed={isFavourite}
              aria-label={
                isFavourite
                  ? `Remove ${spot.name} from favourites`
                  : `Save ${spot.name} to favourites`
              }
              className={`absolute top-0 right-0 w-9 h-9 rounded-full shrink-0 flex items-center justify-center border transition-colors cursor-pointer ${
                isFavourite
                  ? 'bg-[#FF6B5E] text-[#14213D] border-[#FF6B5E]'
                  : 'bg-[#FCFCFC]/10 text-[#FCFCFC] border-[#FCFCFC]/25 hover:bg-[#FCFCFC]/20'
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={isFavourite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>

            <div className="px-8">
              <p className="text-sm text-[#B8F2E6]">
                {spot.station} · {spot.type} · Checked {spot.lastChecked}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#FCFCFC] leading-snug">
                {spot.name}
              </h3>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div>
                <dt className="text-[#B8F2E6]">Timings</dt>
                <dd className="text-[#FCFCFC] mt-0.5 tabular-nums">
                  {spot.timings}
                </dd>
              </div>
              <div>
                <dt className="text-[#B8F2E6]">Cost</dt>
                <dd className="text-[#FCFCFC] mt-0.5">{spot.costDisplay}</dd>
              </div>
              <div>
                <dt className="text-[#B8F2E6]">Booking / contact</dt>
                <dd className="text-[#FCFCFC] mt-0.5">
                  {spot.bookingType === 'online' && spot.bookingUrl ? (
                    <a
                      href={spot.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 underline text-[#B8F2E6]"
                    >
                      Book now
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : spot.phone ? (
                    <a
                      href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center justify-center gap-1.5 underline text-[#B8F2E6] tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      {spot.bookingType === 'phone'
                        ? `Call to reserve: ${spot.phone}`
                        : spot.phone}
                    </a>
                  ) : (
                    <span>Walk-in only</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[#B8F2E6]">Notes</dt>
                <dd className="text-[#FCFCFC]/90 mt-0.5 leading-relaxed line-clamp-3">
                  {spot.threeHourReason}
                </dd>
              </div>
              <div>
                <dt className="text-[#B8F2E6]">Source</dt>
                <dd className="mt-0.5">
                  <a
                    href={spot.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#FCFCFC]"
                  >
                    {spot.sourceName}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 mt-4 border-t border-[#FCFCFC]/15 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleFlipToggle}
              className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[#B8F2E6] text-[#14213D] text-sm hover:bg-[#9BE9D9] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              Flip back
            </button>
            <button
              type="button"
              onClick={() => onSelect(spot.id)}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#FF6B5E] text-[#14213D] text-sm font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              Full page
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
