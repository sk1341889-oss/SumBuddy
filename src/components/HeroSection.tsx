import { ArrowRight } from 'lucide-react';
import { PRACTICE_INFO, PRACTICE_METRICS } from '../data/accounting';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onRequestQuote: () => void;
}

export function HeroSection({ onRequestQuote }: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-slate-200/90 bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-14 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-[#0F766E]">
                {PRACTICE_INFO.brandName} <span aria-hidden="true" className="text-slate-400">·</span>{' '}
                <span className="text-slate-600">{PRACTICE_INFO.tagline}</span>
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#0B2239]">
                Accurate books, timely filings, and clear monthly financials.
              </h1>

              <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-slate-600">
                Dedicated accounting services for growing businesses—covering daily bookkeeping,
                historical books clean up, GST &amp; tax filing, AR/AP maintenance, and executive
                MIS reporting.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0F766E] px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer"
                >
                  Request Quote or Consultation
                </button>

                <a
                  href="#services"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#0B2239] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0F766E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
                >
                  <span>Explore All 7 Services</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500">
              <span>Supported Platforms:</span>
              <span className="ml-2 text-slate-700">{PRACTICE_INFO.platforms}</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full min-h-[280px] overflow-hidden rounded-lg border border-slate-200/90 bg-slate-100">
              <ResilientImage
                src={PRACTICE_INFO.heroImage}
                alt={PRACTICE_INFO.heroImageAlt}
                fallbackLabel="SumBuddy Accounting Practice"
                className="aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-full"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-slate-200 pt-10 lg:grid-cols-4">
          {PRACTICE_METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col">
              <span className="font-mono text-2xl font-medium tracking-tight text-[#0B2239] tabular-nums sm:text-3xl">
                {metric.value}
              </span>
              <span className="mt-1.5 text-sm font-semibold text-[#0B2239]">
                {metric.label}
              </span>
              <span className="mt-1 text-xs leading-relaxed text-slate-500">
                {metric.context}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
