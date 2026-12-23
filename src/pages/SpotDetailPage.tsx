import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Heart,
  Info,
  MapPin,
  Phone,
} from 'lucide-react';
import { STUDY_SPOTS, StudySpot, getGoogleMapsUrl } from '../data/spots';
import SpotMedia from '../components/SpotMedia';
import SpotCard from '../components/SpotCard';
import { ChargingBattery, NoiseMeter } from '../components/SpotIndicators';

interface SpotDetailPageProps {
  spot: StudySpot;
  favourites: string[];
  onToggleFavourite: (spotId: string) => void;
  onBack: () => void;
  onSelectSpot: (spotId: string) => void;
  onSuggestCorrection: (station: string) => void;
}

export default function SpotDetailPage({
  spot,
  favourites,
  onToggleFavourite,
  onBack,
  onSelectSpot,
  onSuggestCorrection,
}: SpotDetailPageProps) {
  const isFav = favourites.includes(spot.id);
  const mapsUrl = getGoogleMapsUrl(spot);

  // Demo booking form state (clearly reserves no real seat)
  const [demoDate, setDemoDate] = useState('2026-12-24');
  const [demoTime, setDemoTime] = useState('10:00');
  const [demoPeople, setDemoPeople] = useState('1');
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const nearbySpots = [...STUDY_SPOTS]
    .filter((s) => s.id !== spot.id)
    .sort(
      (a, b) =>
        Math.abs(a.stationIndex - spot.stationIndex) -
        Math.abs(b.stationIndex - spot.stationIndex)
    )
    .slice(0, 3);

  const handleDemoBooking = (e: FormEvent) => {
    e.preventDefault();
    setDemoSubmitted(true);
  };

  // Never show unverified charging points on cafés
  const showChargingRow = spot.charging !== 'Not verified';

  return (
    <main className="page-enter max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      {/* Top action row */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] pr-3 text-base font-medium text-[#FCFCFC] hover:text-[#B8F2E6] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to results
        </button>

        <button
          type="button"
          onClick={() => onToggleFavourite(spot.id)}
          aria-pressed={isFav}
          className={`min-h-[46px] px-4 py-2 rounded-lg border text-base font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
            isFav
              ? 'bg-[#FF6B5E] text-[#14213D] border-[#FF6B5E]'
              : 'bg-[#14213D]/80 backdrop-blur-md text-[#FCFCFC] border-[#FCFCFC]/25 hover:bg-[#14213D]'
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isFav ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
          {isFav ? 'Saved to favourites' : 'Save spot'}
        </button>
      </div>

      {/* Centered Title Header */}
      <header className="mt-5 pb-6 border-b border-[#FCFCFC]/15 text-center max-w-3xl mx-auto">
        <p className="text-sm text-[#FCFCFC]/85 flex items-center justify-center flex-wrap gap-2">
          <span className="font-medium text-[#FCFCFC]">{spot.station}</span>
          <span aria-hidden="true">·</span>
          <span>{spot.type}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#B8F2E6]">{spot.bookingLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Checked {spot.lastChecked}</span>
        </p>

        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#FCFCFC] leading-tight">
          {spot.name}
        </h1>

        <p className="mt-2 text-base text-[#FCFCFC]/85 flex items-center justify-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#FF6B5E] shrink-0" aria-hidden="true" />
          <span>{spot.neighbourhood}</span>
        </p>
      </header>

      {/* Main 2-column content */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column */}
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-[#FCFCFC]/35 shadow-xl">
            <SpotMedia spot={spot} priority className="w-full aspect-[16/10]" />
          </div>

          {/* Good for 3 hours? Honest Status Block */}
          <section
            aria-labelledby="three-hour-verdict-heading"
            className="rounded-2xl p-6 bg-[#14213D]/82 backdrop-blur-md border border-[#FCFCFC]/20 text-[#FCFCFC] shadow-lg text-center"
          >
            <div className="flex flex-col items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-sm text-[#B8F2E6]">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Good for 3 hours?</span>
              </div>
              <h2
                id="three-hour-verdict-heading"
                className="font-display text-2xl font-semibold text-[#FCFCFC]"
              >
                {spot.goodFor3Hours}
              </h2>
              <p className="mt-1 text-base text-[#FCFCFC]/90 leading-relaxed max-w-xl">
                {spot.threeHourReason}
              </p>
            </div>
          </section>

          {/* Study Checklist — Clean Verified Details (No unverified charging points on cafés) */}
          <section aria-labelledby="work-checklist-heading">
            <h2
              id="work-checklist-heading"
              className="font-display text-2xl font-semibold text-[#FCFCFC] mb-4 text-center"
            >
              Work &amp; study details
            </h2>

            <dl className="bg-[#FCFCFC]/94 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl divide-y divide-[#14213D]/12 shadow-xl">
              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-center">
                <dt className="sm:col-span-4 text-base font-medium text-[#14213D]/75">
                  Noise meter
                </dt>
                <dd className="sm:col-span-8">
                  <NoiseMeter level={spot.noise} />
                </dd>
              </div>

              {showChargingRow && (
                <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 text-base font-medium text-[#14213D]/75">
                    Charging points
                  </dt>
                  <dd className="sm:col-span-8 text-base text-[#14213D]">
                    <ChargingBattery status={spot.charging} />
                    {spot.chargingNotes && (
                      <p className="mt-1 text-[#14213D]/75">
                        {spot.chargingNotes}
                      </p>
                    )}
                  </dd>
                </div>
              )}

              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                <dt className="sm:col-span-4 text-base font-medium text-[#14213D]/75">
                  Wi-Fi
                </dt>
                <dd className="sm:col-span-8 text-base text-[#14213D]">
                  <span className="font-medium">{spot.wifi}</span>
                  {spot.wifiNotes && (
                    <p className="mt-1 text-sm text-[#14213D]/75">
                      {spot.wifiNotes}
                    </p>
                  )}
                </dd>
              </div>

              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                <dt className="sm:col-span-4 text-base font-medium text-[#14213D]/75">
                  Sitting limit
                </dt>
                <dd className="sm:col-span-8 text-base text-[#14213D]">
                  {spot.sittingLimit}
                </dd>
              </div>

              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                <dt className="sm:col-span-4 text-base font-medium text-[#14213D]/75">
                  Verified source
                </dt>
                <dd className="sm:col-span-8 text-base">
                  <a
                    href={spot.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#14213D] hover:text-[#FF6B5E] underline inline-flex items-center gap-1.5"
                  >
                    {spot.sourceName}
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <span className="block text-sm text-[#14213D]/70 mt-0.5 tabular-nums">
                    Checked online on {spot.lastChecked}
                  </span>
                </dd>
              </div>
            </dl>
          </section>

          {/* Try Demo Booking Form (clearly reserves no real seat) */}
          <section
            aria-labelledby="demo-booking-heading"
            className="bg-[#FCFCFC]/92 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-6 shadow-xl"
          >
            <div className="flex flex-col items-center text-center gap-1.5">
              <div className="inline-flex items-center gap-2">
                <Calendar
                  className="w-5 h-5 text-[#14213D] shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="demo-booking-heading"
                  className="font-display text-xl font-semibold text-[#14213D]"
                >
                  Try demo booking
                </h2>
              </div>
              <p className="text-base text-[#14213D]/85 max-w-xl">
                Demo only — submitting this form does not reserve a real seat
                at {spot.name}. Use the verified phone number or booking link
                on this page for real reservations.
              </p>
            </div>

            {demoSubmitted ? (
              <div
                aria-live="polite"
                className="mt-5 p-4 rounded-xl bg-[#FCFCFC] border border-[#14213D]/20 space-y-2"
              >
                <p className="text-base font-medium text-[#14213D] inline-flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#FF6B5E]" aria-hidden="true" />
                  Demo preview created (no real seat reserved)
                </p>
                <p className="text-sm text-[#14213D]/80 tabular-nums">
                  {spot.name} · Date: {demoDate} · Time: {demoTime} · People:{' '}
                  {demoPeople}
                </p>
                <button
                  type="button"
                  onClick={() => setDemoSubmitted(false)}
                  className="mt-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#14213D] text-[#FCFCFC] text-sm hover:bg-[#1E3156] cursor-pointer"
                >
                  Try another demo slot
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleDemoBooking}
                className="mt-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label
                    htmlFor="demo-date"
                    className="block text-sm font-medium text-[#14213D] mb-1"
                  >
                    Date
                  </label>
                  <input
                    id="demo-date"
                    type="date"
                    required
                    value={demoDate}
                    onChange={(e) => setDemoDate(e.target.value)}
                    className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="demo-time"
                    className="block text-sm font-medium text-[#14213D] mb-1"
                  >
                    Time
                  </label>
                  <input
                    id="demo-time"
                    type="time"
                    required
                    value={demoTime}
                    onChange={(e) => setDemoTime(e.target.value)}
                    className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="demo-people"
                    className="block text-sm font-medium text-[#14213D] mb-1"
                  >
                    People
                  </label>
                  <select
                    id="demo-people"
                    value={demoPeople}
                    onChange={(e) => setDemoPeople(e.target.value)}
                    className="w-full min-h-[46px] px-3 py-2 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] cursor-pointer"
                  >
                    <option value="1">1 person</option>
                    <option value="2">2 people</option>
                    <option value="3">3 people</option>
                    <option value="4">4 people</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[46px] px-4 py-2 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Preview demo
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Right column: Verified Details & Real Booking Action */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          {/* Real Booking / Membership / Walk-in Card */}
          <div className="bg-[#14213D]/85 backdrop-blur-md border border-[#FCFCFC]/20 text-[#FCFCFC] rounded-2xl p-6 space-y-4 shadow-xl text-center">
            <p className="text-sm text-[#B8F2E6]">Booking &amp; access</p>

            {spot.bookingType === 'online' && spot.bookingUrl && (
              <>
                <h2 className="font-display text-2xl font-semibold text-[#FCFCFC]">
                  Official online booking
                </h2>
                <p className="text-base text-[#FCFCFC]/85">
                  Reserve a table through the official website
                  {spot.phone ? ` or call ${spot.phone}` : ''}.
                </p>
                <div className="space-y-2.5 pt-1">
                  <a
                    href={spot.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Book now
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                  {spot.phone && (
                    <a
                      href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                      className="w-full min-h-[46px] px-5 py-2.5 rounded-lg bg-[#B8F2E6] text-[#14213D] text-base font-medium hover:bg-[#9BE9D9] transition-colors inline-flex items-center justify-center gap-2 tabular-nums"
                    >
                      <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Call {spot.phone}
                    </a>
                  )}
                </div>
              </>
            )}

            {spot.bookingType === 'phone' && spot.phone && (
              <>
                <h2 className="font-display text-2xl font-semibold text-[#FCFCFC]">
                  Call to reserve
                </h2>
                <p className="text-base text-[#FCFCFC]/85">
                  Reach this outlet directly on its verified phone number to
                  check seating availability.
                </p>
                <a
                  href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                  className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center justify-center gap-2 tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Call to reserve: {spot.phone}
                </a>
              </>
            )}

            {spot.bookingType === 'membership' && (
              <>
                <h2 className="font-display text-2xl font-semibold text-[#FCFCFC]">
                  Membership required — How to join
                </h2>
                <p className="text-base text-[#FCFCFC]/90 leading-relaxed">
                  {spot.membershipHowToJoin}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {spot.bookingUrl && (
                    <a
                      href={spot.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[46px] px-4 py-2.5 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-2"
                    >
                      Official membership info
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                  {spot.phone && (
                    <a
                      href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                      className="min-h-[46px] px-4 py-2.5 rounded-lg bg-[#B8F2E6] text-[#14213D] text-base font-medium hover:bg-[#9BE9D9] transition-colors inline-flex items-center gap-2 tabular-nums"
                    >
                      <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {spot.phone}
                    </a>
                  )}
                </div>
              </>
            )}

            {spot.bookingType === 'walk-in' && (
              <>
                <h2 className="font-display text-2xl font-semibold text-[#FCFCFC]">
                  Walk-in only
                </h2>
                <p className="text-base text-[#FCFCFC]/85">
                  No official reservation link or direct branch booking number
                  listed — seating is first-come, walk-in.
                </p>
              </>
            )}
          </div>

          {/* Practical Facts & Google Maps Link */}
          <div className="bg-[#FCFCFC]/94 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-6 space-y-5 shadow-xl text-center">
            <h2 className="font-display text-xl font-semibold text-[#14213D]">
              Before you go
            </h2>

            <dl className="space-y-4 text-base">
              <div className="pb-4 border-b border-[#14213D]/12">
                <dt className="text-sm text-[#14213D]/70">Timings</dt>
                <dd className="mt-1 font-medium text-[#14213D] tabular-nums">
                  {spot.timings}
                </dd>
              </div>

              {spot.phone && (
                <div className="pb-4 border-b border-[#14213D]/12">
                  <dt className="text-sm text-[#14213D]/70">Phone</dt>
                  <dd className="mt-1">
                    <a
                      href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center gap-2 font-medium text-[#14213D] hover:text-[#FF6B5E] underline tabular-nums"
                    >
                      <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {spot.phone}
                    </a>
                  </dd>
                </div>
              )}

              <div className="pb-4 border-b border-[#14213D]/12">
                <dt className="text-sm text-[#14213D]/70">Cost</dt>
                <dd className="mt-1 font-medium text-[#14213D] tabular-nums">
                  {spot.costDisplay}
                </dd>
              </div>

              <div className="pb-4 border-b border-[#14213D]/12">
                <dt className="text-sm text-[#14213D]/70">Address</dt>
                <dd className="mt-1 text-[#14213D] leading-relaxed">
                  {spot.address}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-[#14213D]/70">
                  Date checked &amp; source
                </dt>
                <dd className="mt-1 font-medium text-[#14213D] tabular-nums">
                  {spot.lastChecked} ·{' '}
                  <a
                    href={spot.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#FF6B5E]"
                  >
                    {spot.sourceName}
                  </a>
                </dd>
              </div>
            </dl>

            <div className="pt-2 space-y-3">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center justify-center gap-2"
              >
                Open in Google Maps
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => onSuggestCorrection(spot.station)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-lg bg-[#B8F2E6] text-[#14213D] text-base font-medium hover:bg-[#9BE9D9] transition-colors cursor-pointer"
              >
                Share an on-site update
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Nearby on the Western line */}
      <section
        aria-labelledby="nearby-spots-heading"
        className="mt-16 pt-10 border-t border-[#FCFCFC]/15"
      >
        <h2
          id="nearby-spots-heading"
          className="font-display text-2xl font-semibold text-[#FCFCFC] mb-6 text-center"
        >
          More verified spots nearby on the Western line
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {nearbySpots.map((near) => (
            <SpotCard
              key={near.id}
              spot={near}
              isFavourite={favourites.includes(near.id)}
              onToggleFavourite={onToggleFavourite}
              onSelect={onSelectSpot}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
