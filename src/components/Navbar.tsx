import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type PageId = 'home' | 'results' | 'details' | 'suggest' | 'about';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onQuickFind: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'results', label: 'Browse Spots' },
  { id: 'suggest', label: 'Suggest a Spot' },
  { id: 'about', label: 'About' },
];

export default function Navbar({
  currentPage,
  onNavigate,
  onQuickFind,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#14213D]/65 backdrop-blur-md text-[#FCFCFC] border-b border-[#FCFCFC]/15">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand logo + Single-line wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-[#FCFCFC] hover:text-[#B8F2E6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8F2E6]"
        >
          <span className="w-10 h-10 rounded-xl bg-white overflow-hidden shadow-sm ring-1 ring-[#FCFCFC]/30 flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/Study_Cafe__Finder_Logo_04e2d810.png"
              alt="SpotToStudy logo"
              className="w-full h-full object-cover object-center scale-[1.12]"
            />
          </span>
          <span>SpotToStudy</span>
        </button>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-base"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'results' && currentPage === 'details');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-[#B8F2E6] border-[#B8F2E6]'
                    : 'text-[#FCFCFC]/85 border-transparent hover:text-[#FCFCFC] hover:border-[#B8F2E6]/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA on desktop + Menu trigger on mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onQuickFind();
            }}
            className="hidden md:inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium hover:bg-[#F2574A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Find spots
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#FCFCFC] hover:bg-[#1E3156] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#0E182D]/92 backdrop-blur-lg border-t border-[#FCFCFC]/15 px-4 pt-2 pb-4 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'results' && currentPage === 'details');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-left px-3 min-h-[44px] flex items-center rounded-lg text-base transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#B8F2E6] text-[#14213D] font-medium'
                    : 'text-[#FCFCFC] hover:bg-[#1E3156]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onQuickFind();
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#FF6B5E] text-[#14213D] text-base font-medium text-center hover:bg-[#F2574A] cursor-pointer"
            >
              Find spots
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
