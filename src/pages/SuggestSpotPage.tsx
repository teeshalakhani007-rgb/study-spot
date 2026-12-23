import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { SpotType, WESTERN_LINE_STATIONS } from '../data/spots';

interface SuggestSpotPageProps {
  initialStation?: string;
  onBrowseSpots: () => void;
}

interface FormState {
  spotName: string;
  station: string;
  type: SpotType;
  address: string;
  costEstimate: string;
  goodFor3Hours: 'Yes' | 'Partial' | 'Not sure';
  notes: string;
  email: string;
}

interface FormErrors {
  spotName?: string;
  address?: string;
  email?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SuggestSpotPage({
  initialStation,
  onBrowseSpots,
}: SuggestSpotPageProps) {
  const [form, setForm] = useState<FormState>({
    spotName: '',
    station: initialStation || 'Bandra',
    type: 'Café',
    address: '',
    costEstimate: '',
    goodFor3Hours: 'Yes',
    notes: '',
    email: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedEntry, setSubmittedEntry] = useState<FormState | null>(null);

  useEffect(() => {
    if (initialStation) {
      setForm((prev) => ({ ...prev, station: initialStation }));
    }
  }, [initialStation]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.spotName.trim().length < 2) {
      next.spotName = 'Please enter the name of the library or café.';
    }
    if (form.address.trim().length < 5) {
      next.address = 'Please add a street name, road, or landmark near the station.';
    }
    if (form.email.trim() !== '' && !EMAIL_PATTERN.test(form.email.trim())) {
      next.email = 'Please enter a valid email address or leave this blank.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmittedEntry({ ...form });
  };

  const handleReset = () => {
    setSubmittedEntry(null);
    setForm({
      spotName: '',
      station: initialStation || 'Bandra',
      type: 'Café',
      address: '',
      costEstimate: '',
      goodFor3Hours: 'Yes',
      notes: '',
      email: '',
    });
  };

  return (
    <main className="page-enter max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="max-w-2xl mx-auto">
        <div className="text-center">
          <p className="text-sm text-[#B8F2E6]">
            Help us verify more spots · Malad to Churchgate
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#FCFCFC]">
            Suggest a study spot
          </h1>
          <p className="mt-3 text-base text-[#FCFCFC]/85 leading-relaxed">
            Know a real reading hall or café near a Western line station—or want
            to share on-site Wi-Fi, noise, or seating updates for a listed place?
            Send it below.
          </p>
        </div>

        {/* Demo notice */}
        <div className="mt-6 p-4 rounded-xl bg-[#14213D]/82 backdrop-blur-md border border-[#FCFCFC]/20 text-[#FCFCFC] flex flex-col sm:flex-row items-center justify-center text-center gap-2.5">
          <Info className="w-5 h-5 text-[#B8F2E6] shrink-0" aria-hidden="true" />
          <p className="text-base leading-relaxed">
            <span className="font-medium text-[#B8F2E6]">Demo form:</span>{' '}
            Submissions are validated and previewed locally in your browser
            until connected to a live form service.
          </p>
        </div>

        {submittedEntry ? (
          <section
            aria-live="polite"
            className="mt-8 bg-[#FCFCFC]/94 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-6 sm:p-8 shadow-xl page-enter"
          >
            <div className="flex flex-col items-center text-center gap-2">
              <CheckCircle2
                className="w-7 h-7 text-[#FF6B5E] shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-display text-2xl font-semibold text-[#14213D]">
                Demo suggestion logged!
              </h2>
              <p className="text-base text-[#14213D]/85">
                Thanks for sharing a spot near {submittedEntry.station}. Here
                is the summary that would be queued for verification:
              </p>
            </div>

            <dl className="mt-6 pt-5 border-t border-[#14213D]/15 space-y-3 text-base text-[#14213D]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-[#14213D]/70">Place</dt>
                <dd className="sm:col-span-2 font-medium">
                  {submittedEntry.spotName} ({submittedEntry.type})
                </dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-[#14213D]/70">Station</dt>
                <dd className="sm:col-span-2">{submittedEntry.station}</dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-[#14213D]/70">Address / landmark</dt>
                <dd className="sm:col-span-2">{submittedEntry.address}</dd>
              </div>
              {submittedEntry.costEstimate && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-[#14213D]/70">Typical cost</dt>
                  <dd className="sm:col-span-2">{submittedEntry.costEstimate}</dd>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-[#14213D]/70">Good for 3 hours?</dt>
                <dd className="sm:col-span-2">{submittedEntry.goodFor3Hours}</dd>
              </div>
              {submittedEntry.notes && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <dt className="text-[#14213D]/70">Notes</dt>
                  <dd className="sm:col-span-2">{submittedEntry.notes}</dd>
                </div>
              )}
            </dl>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors cursor-pointer"
              >
                Suggest another spot
              </button>
              <button
                type="button"
                onClick={onBrowseSpots}
                className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#14213D] text-[#FCFCFC] text-base font-medium hover:bg-[#1E3156] transition-colors cursor-pointer"
              >
                Back to browse spots
              </button>
            </div>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 bg-[#FCFCFC]/94 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl"
          >
            <div>
              <label
                htmlFor="suggest-name"
                className="block text-base font-medium text-[#14213D] mb-1.5"
              >
                Spot name <span className="text-[#FF6B5E]">*</span>
              </label>
              <input
                id="suggest-name"
                type="text"
                required
                value={form.spotName}
                onChange={(e) => setForm({ ...form, spotName: e.target.value })}
                placeholder="e.g. Santacruz Public Library or Pali Hill Coffee"
                aria-invalid={Boolean(errors.spotName)}
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D]"
              />
              {errors.spotName && (
                <p className="mt-1.5 text-sm font-medium text-[#FF6B5E]">
                  {errors.spotName}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="suggest-station"
                  className="block text-base font-medium text-[#14213D] mb-1.5"
                >
                  Nearest Western line station
                </label>
                <select
                  id="suggest-station"
                  value={form.station}
                  onChange={(e) => setForm({ ...form, station: e.target.value })}
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
                >
                  {WESTERN_LINE_STATIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset>
                <legend className="text-base font-medium text-[#14213D] mb-1.5">
                  Type of place
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {(['Library', 'Café'] as SpotType[]).map((t) => {
                    const active = form.type === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setForm({ ...form, type: t })}
                        className={`min-h-[48px] px-3 py-2 rounded-lg border text-base transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#14213D] text-[#FCFCFC] border-[#14213D] font-medium'
                            : 'bg-[#FCFCFC] text-[#14213D] border-[#14213D]/25 hover:bg-[#ECFBF7]'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <div>
              <label
                htmlFor="suggest-address"
                className="block text-base font-medium text-[#14213D] mb-1.5"
              >
                Address or landmark <span className="text-[#FF6B5E]">*</span>
              </label>
              <input
                id="suggest-address"
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g. Off Linking Road, Bandra West"
                aria-invalid={Boolean(errors.address)}
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D]"
              />
              {errors.address && (
                <p className="mt-1.5 text-sm font-medium text-[#FF6B5E]">
                  {errors.address}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="suggest-cost"
                  className="block text-base font-medium text-[#14213D] mb-1.5"
                >
                  Approximate cost (optional)
                </label>
                <input
                  id="suggest-cost"
                  type="text"
                  value={form.costEstimate}
                  onChange={(e) =>
                    setForm({ ...form, costEstimate: e.target.value })
                  }
                  placeholder="e.g. ₹200/month or ₹250 coffee"
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D]"
                />
              </div>

              <div>
                <label
                  htmlFor="suggest-3hr"
                  className="block text-base font-medium text-[#14213D] mb-1.5"
                >
                  Good for 3 hours?
                </label>
                <select
                  id="suggest-3hr"
                  value={form.goodFor3Hours}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      goodFor3Hours: e.target.value as FormState['goodFor3Hours'],
                    })
                  }
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] focus:border-[#14213D] cursor-pointer"
                >
                  <option value="Yes">Yes — easy to sit 3+ hours</option>
                  <option value="Partial">Partial — okay off-peak</option>
                  <option value="Not sure">Not sure yet</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="suggest-notes"
                className="block text-base font-medium text-[#14213D] mb-1.5"
              >
                On-site Wi-Fi, seating, or noise notes (optional)
              </label>
              <textarea
                id="suggest-notes"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Share first-hand info on Wi-Fi stability, sitting comfort, or weekday noise."
                className="w-full px-3.5 py-2.5 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D]"
              />
            </div>

            <div>
              <label
                htmlFor="suggest-email"
                className="block text-base font-medium text-[#14213D] mb-1.5"
              >
                Your email (optional)
              </label>
              <input
                id="suggest-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#FCFCFC] border border-[#14213D]/25 rounded-lg text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D]"
              />
              {errors.email && (
                <p className="mt-1.5 text-sm font-medium text-[#FF6B5E]">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="pt-2 text-center">
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors cursor-pointer"
              >
                Submit spot for checking
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
