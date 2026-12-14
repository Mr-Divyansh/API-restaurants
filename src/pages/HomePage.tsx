import {MouseEvent} from 'react';
import {CapabilitiesStrip} from '../components/CapabilitiesStrip';
import {FinalCtaSection} from '../components/FinalCtaSection';
import {HeroSection} from '../components/HeroSection';
import {WhyApiRestaurantSection} from '../components/WhyApiRestaurantSection';

interface PageProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function HomePage({onNavigate}: PageProps) {
  return (
    <>
      <HeroSection onNavigate={onNavigate} />
      <CapabilitiesStrip />
      <WhyApiRestaurantSection />
      <FinalCtaSection onNavigate={onNavigate} />
    </>
  );
}
