import { ArrowRight, Mail } from 'lucide-react';
import { CHECKED_DATE, STUDY_SPOTS } from '../data/spots';

interface AboutPageProps {
  onBrowseSpots: () => void;
  onSuggestSpot: () => void;
}

const CHECK_STEPS = [
  {
    number: '01.',
    title: 'Real Places Only',
    body: 'Every library and café in SpotToStudy is verified against its official website or public listing before being added, with its street address, phone number, Google Maps link, and source link included.',
  },
  {
    number: '02.',
    title: 'Zero Invented Details',
    body: 'We never make up Wi-Fi speeds, noise levels, or outlet counts. Only verified facts and official contacts are displayed so you can plan your study session with confidence.',
  },
  {
    number: '03.',
    title: 'Clear Booking & Entry Rules',
    body: 'We distinguish between official online booking ("Book now"), verified branch phone numbers ("Call to reserve"), library memberships ("How to join"), and "Walk-in only" cafés.',
  },
  {
    number: '04.',
    title: 'Transparent Checked Dates',
    body: 'Timings and membership fees change across Mumbai. Every listing displays the date it was last verified so you know how fresh the record is.',
  },
];

export default function AboutPage({
  onBrowseSpots,
  onSuggestSpot,
}: AboutPageProps) {
  return (
    <main className="page-enter max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Purpose */}
      <section className="max-w-3xl mx-auto pb-12 border-b border-[#FCFCFC]/15 text-center">
        <p className="text-sm text-[#B8F2E6]">About SpotToStudy</p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#FCFCFC] leading-tight">
          A straightforward Western line guide to real cafés and libraries from
          Malad to Churchgate
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#FCFCFC]/92 leading-relaxed">
          Map apps rarely group libraries and work-friendly cafés cleanly by
          train station—or tell you upfront whether a reading room needs
          membership or a café takes phone reservations.
        </p>
        <p className="mt-3 text-base text-[#FCFCFC]/85 leading-relaxed">
          SpotToStudy helps students and freelancers aged 18–30 commuting on
          Mumbai&apos;s Western line compare {STUDY_SPOTS.length} real,
          web-verified spots with direct phone numbers, live Google Maps venue
          photos, honest source links, and zero made-up specs.
        </p>

        <div className="mt-6 p-5 rounded-xl bg-[#14213D]/80 backdrop-blur-md border border-[#FCFCFC]/20 text-[#FCFCFC] shadow-lg">
          <p className="text-base leading-relaxed">
            <span className="font-medium text-[#B8F2E6]">
              Verification standard:
            </span>{' '}
            All {STUDY_SPOTS.length} places were checked online on{' '}
            {CHECKED_DATE}, including branch addresses, timings, official links,
            and published phone numbers.
          </p>
        </div>
      </section>

      {/* How spots are checked */}
      <section
        aria-labelledby="how-checked-heading"
        className="py-12 border-b border-[#FCFCFC]/15"
      >
        <div className="max-w-2xl mx-auto mb-8 text-center">
          <h2
            id="how-checked-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-[#FCFCFC]"
          >
            How spots are checked
          </h2>
          <p className="mt-2 text-base text-[#FCFCFC]/85">
            Four clear rules guide every listing in the directory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CHECK_STEPS.map((step) => (
            <article
              key={step.number}
              className="bg-[#FCFCFC]/93 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-6 shadow-xl text-center"
            >
              <h3 className="font-display text-xl font-semibold text-[#14213D]">
                <span className="text-[#FF6B5E] mr-2 tabular-nums">
                  {step.number}
                </span>
                {step.title}
              </h3>
              <p className="mt-2.5 text-base text-[#14213D]/85 leading-relaxed">
                {step.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section
        aria-labelledby="contact-heading"
        className="pt-12 max-w-3xl mx-auto text-center"
      >
        <h2
          id="contact-heading"
          className="font-display text-2xl sm:text-3xl font-semibold text-[#FCFCFC]"
        >
          Contact
        </h2>
        <p className="mt-2.5 text-base text-[#FCFCFC]/85 leading-relaxed">
          Have an on-site seating or Wi-Fi update for one of our listed spots,
          or want to add a library near your Western line station?
        </p>

        <div className="mt-6 bg-[#FCFCFC]/94 backdrop-blur-md text-[#14213D] border border-[#FCFCFC]/45 rounded-2xl p-6 space-y-5 shadow-xl text-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#14213D]/12">
            <div>
              <p className="text-sm text-[#14213D]/70">Email</p>
              <a
                href="mailto:hello@spottostudy.in"
                className="mt-0.5 inline-flex items-center justify-center gap-2 text-base font-medium text-[#14213D] hover:text-[#FF6B5E] hover:underline"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                hello@spottostudy.in
              </a>
            </div>
            <div>
              <p className="text-sm text-[#14213D]/70">Coverage</p>
              <p className="mt-0.5 text-base font-medium text-[#14213D]">
                Western Line · Malad to Churchgate, Mumbai
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onSuggestSpot}
              className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              Suggest a spot
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onBrowseSpots}
              className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#14213D] text-[#FCFCFC] text-base font-medium hover:bg-[#1E3156] transition-colors cursor-pointer"
            >
              Browse verified spots
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
