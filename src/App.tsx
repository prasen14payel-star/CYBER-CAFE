import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServiceCategoriesGrid } from './components/ServiceCategoriesGrid';
import { ServiceSubmenuModal } from './components/ServiceSubmenuModal';
import { CollegeGateway } from './components/CollegeGateway';
import { GovtJobsHub } from './components/GovtJobsHub';
import { SchemesFinder } from './components/SchemesFinder';
import { SmartToolsDock } from './components/SmartToolsDock';
import { RateCardModal } from './components/RateCardModal';
import { WhatsAppModal } from './components/WhatsAppModal';
import { Footer } from './components/Footer';
import { ServiceCategory, SmartToolId } from './types/portal';

export default function App() {
  const [rateCardOpen, setRateCardOpen] = useState(false);
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [activeTool, setActiveTool] = useState<SmartToolId | null>(null);

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 portal-grid-bg">
      <Navbar onOpenWhatsApp={() => setWhatsAppOpen(true)} />

      <main>
        <HeroSection
          onOpenRateCard={() => setRateCardOpen(true)}
          onOpenWhatsApp={() => setWhatsAppOpen(true)}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          onSelectTool={(toolId) => setActiveTool(toolId)}
        />

        <ServiceCategoriesGrid onSelectCategory={(cat) => setSelectedCategory(cat)} />

        <CollegeGateway />

        <GovtJobsHub />

        <SchemesFinder />

        <SmartToolsDock activeTool={activeTool} onSelectTool={setActiveTool} />
      </main>

      <Footer />

      <RateCardModal
        open={rateCardOpen}
        onClose={() => setRateCardOpen(false)}
        onOpenWhatsApp={() => setWhatsAppOpen(true)}
      />

      <WhatsAppModal open={whatsAppOpen} onClose={() => setWhatsAppOpen(false)} />

      <ServiceSubmenuModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
      />
    </div>
  );
}
