import { useRef, useState } from 'react';
import { AdminQuotesInbox } from './components/AdminQuotesInbox';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InquiryMode, QuoteConsultationSection } from './components/QuoteConsultationSection';
import { ServicesCatalogSection } from './components/ServicesCatalogSection';
import { ServiceCategory } from './data/accounting';

export default function App() {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [activeView, setActiveView] = useState<'site' | 'inbox'>('site');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([
    'books-accounting',
    'gst-filing',
  ]);
  const [inquiryMode, setInquiryMode] = useState<InquiryMode>('quote');

  const scrollToServices = (category: ServiceCategory) => {
    setActiveCategory(category);
    setActiveView('site');
    window.setTimeout(() => {
      const section = document.getElementById('services');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const scrollToQuote = (mode: InquiryMode = 'quote') => {
    setInquiryMode(mode);
    setActiveView('site');
    window.setTimeout(() => {
      const section = document.getElementById('quote');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      window.setTimeout(() => {
        nameInputRef.current?.focus();
      }, 300);
    }, 60);
  };

  const openInbox = () => {
    setActiveView('inbox');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleService = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  const handleClearServices = () => {
    setSelectedServiceIds([]);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F8F9FA] text-[#0B2239]">
        <Header
          activeView={activeView}
          onNavigateCategory={scrollToServices}
          onOpenInbox={openInbox}
          onRequestQuote={() => scrollToQuote('quote')}
        />

        {activeView === 'inbox' ? (
          <main>
            <AdminQuotesInbox
              onBackToSite={() => {
                setActiveView('site');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </main>
        ) : (
          <main>
            <HeroSection onRequestQuote={() => scrollToQuote('quote')} />
            <ServicesCatalogSection
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              selectedServiceIds={selectedServiceIds}
              onToggleService={handleToggleService}
              onClearServices={handleClearServices}
              onProceedToQuote={() => scrollToQuote('quote')}
            />
            <QuoteConsultationSection
              nameInputRef={nameInputRef}
              inquiryMode={inquiryMode}
              onModeChange={setInquiryMode}
              selectedServiceIds={selectedServiceIds}
              onToggleService={handleToggleService}
            />
          </main>
        )}

        <Footer onOpenInbox={openInbox} />
      </div>
    </ErrorBoundary>
  );
}
