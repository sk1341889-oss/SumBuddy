import { useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InquiryMode, QuoteConsultationSection } from './components/QuoteConsultationSection';
import { ServicesCatalogSection } from './components/ServicesCatalogSection';
import { ServiceCategory } from './data/accounting';

export default function App() {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([
    'books-accounting',
    'gst-filing',
  ]);
  const [inquiryMode, setInquiryMode] = useState<InquiryMode>('quote');

  const scrollToServices = (category: ServiceCategory) => {
    setActiveCategory(category);
    const section = document.getElementById('services');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToQuote = (mode: InquiryMode = 'quote') => {
    setInquiryMode(mode);
    const section = document.getElementById('quote');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 350);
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
    <div className="min-h-screen bg-[#F8F9FA] text-[#0B2239]">
      <Header
        onNavigateCategory={scrollToServices}
        onRequestQuote={() => scrollToQuote('quote')}
      />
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
      <Footer />
    </div>
  );
}
