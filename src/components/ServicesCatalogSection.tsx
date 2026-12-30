import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import {
  ACCOUNTING_SERVICES,
  AccountingService,
  ServiceCategory,
} from '../data/accounting';
import { ResilientImage } from './ResilientImage';

interface ServicesCatalogSectionProps {
  activeCategory: ServiceCategory;
  onCategoryChange: (category: ServiceCategory) => void;
  selectedServiceIds: string[];
  onToggleService: (serviceId: string) => void;
  onClearServices: () => void;
  onProceedToQuote: () => void;
}

const FILTER_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services (7)' },
  { id: 'bookkeeping', label: 'Bookkeeping & Clean Up' },
  { id: 'compliance', label: 'GST & Tax Filing' },
  { id: 'operations', label: 'AR, AP & MIS Reporting' },
];

export function ServicesCatalogSection({
  activeCategory,
  onCategoryChange,
  selectedServiceIds,
  onToggleService,
  onClearServices,
  onProceedToQuote,
}: ServicesCatalogSectionProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>([
    'books-accounting',
    'mis-reporting',
  ]);

  const filteredServices =
    activeCategory === 'all'
      ? ACCOUNTING_SERVICES
      : ACCOUNTING_SERVICES.filter((service) => service.category === activeCategory);

  const selectedServices = ACCOUNTING_SERVICES.filter((service) =>
    selectedServiceIds.includes(service.id),
  );

  const toggleDeliverables = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const getSpanClass = (service: AccountingService, index: number, total: number) => {
    if (service.id === 'mis-reporting') {
      return 'lg:col-span-12';
    }
    if (total === 7) {
      if (index === 0) return 'lg:col-span-7';
      if (index === 1) return 'lg:col-span-5';
      return 'lg:col-span-6';
    }
    return 'lg:col-span-6';
  };

  return (
    <section id="services" className="py-20 lg:py-28">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-slate-500">Service Catalog</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Seven core accounting services tailored to your compliance and reporting cycle.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Select any combination of services below to pre-fill a tailored quote or book a
              consultation with our accounting team.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter accounting services"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onCategoryChange(tab.id)}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer ${
                    isSelected
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {selectedServices.length > 0 && (
          <div
            role="region"
            aria-label="Selected services for quote"
            className="mt-8 flex flex-col gap-4 rounded-lg border border-[#0F766E]/25 bg-[#F0FDFA]/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0F766E]">
                Selected for quote ({selectedServices.length})
              </p>
              <p className="mt-1 text-sm text-slate-800">
                {selectedServices.map((item, idx) => (
                  <span key={item.id}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="mx-2 text-slate-400">
                        ·
                      </span>
                    )}
                    {item.title}
                  </span>
                ))}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={onClearServices}
                className="min-h-[40px] text-xs font-medium text-slate-600 whitespace-nowrap hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onProceedToQuote}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer"
              >
                <span>Continue to Quote</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {filteredServices.map((service, index) => {
            const isExpanded = expandedIds.includes(service.id);
            const isSelected = selectedServiceIds.includes(service.id);
            const spanClass = getSpanClass(service, index, filteredServices.length);
            const isHorizontalFeature = service.id === 'mis-reporting';

            return (
              <article
                key={service.id}
                className={`rounded-lg border bg-white p-6 transition-colors duration-150 sm:p-8 ${spanClass} ${
                  isSelected ? 'border-[#0F766E]/60' : 'border-slate-200/90'
                }`}
              >
                <div
                  className={
                    isHorizontalFeature
                      ? 'grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch'
                      : 'flex h-full flex-col justify-between'
                  }
                >
                  <div
                    className={
                      isHorizontalFeature
                        ? 'flex flex-col justify-between lg:col-span-7'
                        : 'flex flex-col'
                    }
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-slate-800 tabular-nums">
                          {service.number}
                        </span>
                        <span>{service.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{service.cadence}</span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-950">
                        {service.title}
                      </h3>

                      <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                        {service.summary}
                      </p>

                      {service.featuredImage && !isHorizontalFeature && (
                        <div className="mt-6 overflow-hidden rounded-md border border-slate-200/80 bg-slate-100">
                          <ResilientImage
                            src={service.featuredImage}
                            alt={service.featuredImageAlt || service.title}
                            fallbackLabel={service.title}
                            className="aspect-[16/9] w-full object-cover"
                          />
                        </div>
                      )}

                      {isExpanded && (
                        <div className="mt-6 border-t border-slate-200 pt-5">
                          <p className="text-xs font-semibold text-slate-900">
                            What is included
                          </p>
                          <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            {service.deliverables.map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 border-t border-slate-200/80 pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-medium text-[#0F766E] tabular-nums">
                          {service.turnaround}
                        </span>
                        <span className="text-slate-500">{service.idealFor}</span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleDeliverables(service.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer"
                        >
                          <span>{isExpanded ? 'Hide deliverables' : 'View deliverables'}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleService(service.id)}
                          aria-pressed={isSelected}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer ${
                            isSelected
                              ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                              : 'border-slate-300 bg-white text-slate-900 hover:border-slate-900'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>Selected for Quote</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" aria-hidden="true" />
                              <span>Add to Quote</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {isHorizontalFeature && service.featuredImage && (
                    <div className="lg:col-span-5">
                      <div className="h-full min-h-[240px] overflow-hidden rounded-md border border-slate-200/80 bg-slate-100">
                        <ResilientImage
                          src={service.featuredImage}
                          alt={service.featuredImageAlt || service.title}
                          fallbackLabel={service.title}
                          className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
