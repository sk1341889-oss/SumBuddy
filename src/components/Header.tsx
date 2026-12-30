import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PRACTICE_INFO, ServiceCategory } from '../data/accounting';

interface HeaderProps {
  activeView: 'site' | 'inbox';
  onNavigateCategory: (category: ServiceCategory) => void;
  onOpenInbox: () => void;
  onRequestQuote: () => void;
}

export function Header({
  activeView,
  onNavigateCategory,
  onOpenInbox,
  onRequestQuote,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryClick = (category: ServiceCategory) => {
    setMobileMenuOpen(false);
    onNavigateCategory(category);
  };

  const handleInboxClick = () => {
    setMobileMenuOpen(false);
    onOpenInbox();
  };

  const handleQuoteClick = () => {
    setMobileMenuOpen(false);
    onRequestQuote();
  };

  return (
    <header className="sticky top-0 z-40 h-[72px] border-b border-slate-200/90 bg-white/95 backdrop-blur-sm sm:h-20">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            if (activeView === 'inbox') {
              e.preventDefault();
              handleCategoryClick('all');
            }
          }}
          className="inline-flex items-center gap-3 font-display text-xl font-bold tracking-tight text-[#0B2239] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
        >
          <img
            src={PRACTICE_INFO.logoUrl}
            alt={`${PRACTICE_INFO.brandName} logo`}
            referrerPolicy="no-referrer"
            className="h-14 w-14 shrink-0 object-contain mix-blend-multiply sm:h-16 sm:w-16"
          />
          <span>{PRACTICE_INFO.brandName}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              handleCategoryClick('all');
            }}
            className="py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B2239] hover:underline hover:underline-offset-4 decoration-slate-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
          >
            All Services
          </a>
          <a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              handleCategoryClick('bookkeeping');
            }}
            className="py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B2239] hover:underline hover:underline-offset-4 decoration-slate-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
          >
            Bookkeeping
          </a>
          <a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              handleCategoryClick('compliance');
            }}
            className="py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B2239] hover:underline hover:underline-offset-4 decoration-slate-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
          >
            GST &amp; Tax
          </a>
          <button
            type="button"
            onClick={handleInboxClick}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B2239] hover:underline hover:underline-offset-4 decoration-slate-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E] cursor-pointer ${
              activeView === 'inbox' ? 'text-[#0F766E] underline underline-offset-4' : ''
            }`}
          >
            Quotes Inbox
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleQuoteClick}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer"
          >
            Request a Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-b border-slate-200 bg-white px-6 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleCategoryClick('all')}
              className="flex min-h-[44px] items-center text-left text-base font-medium text-slate-700 hover:text-[#0B2239]"
            >
              All Services
            </button>
            <button
              type="button"
              onClick={() => handleCategoryClick('bookkeeping')}
              className="flex min-h-[44px] items-center text-left text-base font-medium text-slate-700 hover:text-[#0B2239]"
            >
              Bookkeeping &amp; Clean Up
            </button>
            <button
              type="button"
              onClick={() => handleCategoryClick('compliance')}
              className="flex min-h-[44px] items-center text-left text-base font-medium text-slate-700 hover:text-[#0B2239]"
            >
              GST &amp; Tax Filing
            </button>
            <button
              type="button"
              onClick={handleInboxClick}
              className="flex min-h-[44px] items-center text-left text-base font-medium text-[#0F766E] hover:text-[#0B2239]"
            >
              Quotes Inbox
            </button>
            <button
              type="button"
              onClick={handleQuoteClick}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] cursor-pointer"
            >
              Request a Quote
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
