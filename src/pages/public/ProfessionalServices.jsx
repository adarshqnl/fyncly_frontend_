// pages/ProfessionalServices.jsx
import ProfessionalsSectionHero from '../../components/sections/Professionalassistedservices/ProfessionalsSectionHero';
import ProfessionalsSection from '../../components/sections/Professionalassistedservices/ProfessionalsSection';
import CTASection from '../../components/sections/common/CTASection';
import TransformationSection from '../../components/sections/Professionalassistedservices/TransformationSection';
import PricingSection from '../../components/sections/common/PricingSection';

export default function ProfessionalServices() {
  return (
    <main>
      <ProfessionalsSectionHero />
      <ProfessionalsSection />
      <CTASection />
      <TransformationSection />
      <PricingSection />


    </main>
  );
}
