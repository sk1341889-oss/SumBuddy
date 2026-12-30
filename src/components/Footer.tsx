import { PRACTICE_INFO } from '../data/accounting';

interface FooterProps {
  onOpenInbox: () => void;
}

export function Footer({ onOpenInbox }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <a
              href="#top"
              className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
            >
              <img
                src={PRACTICE_INFO.logoUrl}
                alt={`${PRACTICE_INFO.brandName} — ${PRACTICE_INFO.tagline}`}
                referrerPolicy="no-referrer"
                className="h-24 w-24 object-contain mix-blend-multiply"
              />
            </a>
            <div>
              <a
                href="#top"
                className="font-display text-base font-bold tracking-tight text-[#0B2239]"
              >
                {PRACTICE_INFO.brandName}
              </a>
              <p className="mt-0.5 text-xs font-medium text-[#0F766E]">
                {PRACTICE_INFO.tagline}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Books Accounting <span aria-hidden="true">·</span> GST &amp; Tax Filing{' '}
                <span aria-hidden="true">·</span> AR/AP &amp; MIS Reporting
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600"
          >
            <a href="#services" className="hover:text-[#0B2239]">
              Services
            </a>
            <a href="#how-it-works" className="hover:text-[#0B2239]">
              How It Works
            </a>
            <a href="#quote" className="hover:text-[#0B2239]">
              Request a Quote
            </a>
            <button
              type="button"
              onClick={onOpenInbox}
              className="hover:text-[#0B2239] cursor-pointer"
            >
              Quotes Inbox
            </button>
            <a href={`mailto:${PRACTICE_INFO.email}`} className="hover:text-[#0B2239]">
              {PRACTICE_INFO.email}
            </a>
            <a
              href={PRACTICE_INFO.phoneHref}
              className="font-mono tabular-nums hover:text-[#0B2239]"
            >
              {PRACTICE_INFO.phone}
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {PRACTICE_INFO.legalName}. All rights reserved.
          </p>
          <p>Confidential financial handling · Audit-ready documentation</p>
        </div>
      </div>
    </footer>
  );
}
