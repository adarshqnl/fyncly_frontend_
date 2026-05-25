// pages/Home.jsx
import Hero from '../../components/sections/Home/Hero';
import ReportSection from '../../components/sections/Home/ReportSection';
import FeaturesSection from '../../components/sections/Home/FeaturesSection';
import TestimonialsSection from '../../components/sections/Home/TestimonialsSection';
import PricingSection from '../../components/sections/common/PricingSection';
import CTASection from '../../components/sections/common/CTASection';
import FAQSection from '../../components/sections/Home/FAQSection';

export default function Home() {
  return (
    <main>
      <section id="home">
        <Hero />
      </section>

      <section id="services">
        <ReportSection />
        <FeaturesSection />
      </section>
      <FAQSection />

      <section id="testimonials">
        <TestimonialsSection />
      </section>
      <CTASection />


      <section id="pricing">
        <PricingSection />
      </section>

    </main>
  );
}
