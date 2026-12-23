import { PageId } from './Navbar';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 bg-[#14213D]/60 backdrop-blur-md text-[#FCFCFC] border-t border-[#FCFCFC]/15 text-center">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center gap-6">
          <div className="max-w-xl mx-auto space-y-2.5">
            <div className="inline-flex items-center justify-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-white overflow-hidden shadow-sm ring-1 ring-[#FCFCFC]/25 flex items-center justify-center shrink-0">
                <img
                  src="/assets/aistudio/Study_Cafe__Finder_Logo_04e2d810.png"
                  alt="SpotToStudy logo"
                  className="w-full h-full object-cover object-center scale-[1.12]"
                />
              </span>
              <p className="font-display text-xl font-semibold text-[#FCFCFC]">
                SpotToStudy
              </p>
            </div>
            <p className="text-base text-[#FCFCFC]/85 leading-relaxed">
              Web-verified cafés and public libraries from Malad to Churchgate
              on Mumbai&apos;s Western line — built for students and freelancers
              looking for a dependable desk.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-base text-[#FCFCFC]">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#B8F2E6] hover:underline cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="hover:text-[#B8F2E6] hover:underline cursor-pointer"
            >
              Browse Spots
            </button>
            <button
              type="button"
              onClick={() => onNavigate('suggest')}
              className="hover:text-[#B8F2E6] hover:underline cursor-pointer"
            >
              Suggest a Spot
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-[#B8F2E6] hover:underline cursor-pointer"
            >
              About &amp; Contact
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#FCFCFC]/15 flex flex-col items-center justify-center gap-2 text-sm text-[#FCFCFC]/80">
          <p>
            Addresses, phone numbers, timings, and official links verified
            online on 23 Dec 2026. Venue photographs provided via Google Maps Platform.
          </p>
          <p>© {new Date().getFullYear()} SpotToStudy · Western Line, Mumbai</p>
        </div>
      </div>
    </footer>
  );
}
