import {MouseEvent} from 'react';
import {CapabilitiesStrip} from '../components/CapabilitiesStrip';
import {ContactSection} from '../components/ContactSection';
import {FaqSection} from '../components/FaqSection';
import {FeatureGridSection} from '../components/FeatureGridSection';
import {FinalCtaSection} from '../components/FinalCtaSection';
import {HeroSection} from '../components/HeroSection';
import {HowItWorksSection} from '../components/HowItWorksSection';
import {PlatformShowcaseSection} from '../components/PlatformShowcaseSection';
import {PricingSection, ProductVisionSection} from '../components/PricingAndVisionSection';
import {ProblemSolutionSection} from '../components/ProblemSolutionSection';
import {Reveal} from '../components/Reveal';
import {WhoIsItForSection} from '../components/WhoIsItForSection';
import {WhyApiRestaurantSection} from '../components/WhyApiRestaurantSection';

interface PageProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function HomePage({onNavigate}: PageProps) {
  return (
    <>
      <HeroSection onNavigate={onNavigate} />
      <Reveal>
        <CapabilitiesStrip />
      </Reveal>
      <Reveal delay={0.05}>
        <ProblemSolutionSection />
      </Reveal>
      <Reveal delay={0.05}>
        <FeatureGridSection />
      </Reveal>
      <Reveal delay={0.05}>
        <HowItWorksSection />
      </Reveal>
      <Reveal delay={0.05}>
        <PlatformShowcaseSection />
      </Reveal>
      <Reveal delay={0.05}>
        <WhoIsItForSection />
      </Reveal>
      <Reveal delay={0.05}>
        <WhyApiRestaurantSection />
      </Reveal>
      <Reveal delay={0.05}>
        <PricingSection onNavigate={onNavigate} />
      </Reveal>
      <Reveal delay={0.05}>
        <ProductVisionSection />
      </Reveal>
      <Reveal delay={0.05}>
        <FaqSection />
      </Reveal>
      <Reveal delay={0.05}>
        <ContactSection />
      </Reveal>
      <Reveal delay={0.05}>
        <FinalCtaSection onNavigate={onNavigate} />
      </Reveal>
    </>
  );
}
