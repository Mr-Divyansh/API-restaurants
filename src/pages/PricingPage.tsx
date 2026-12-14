import {MouseEvent} from 'react';
import {FaqSection} from '../components/FaqSection';
import {FinalCtaSection} from '../components/FinalCtaSection';
import {PageHeader} from '../components/PageHeader';
import {PricingSection} from '../components/PricingAndVisionSection';
import {Reveal} from '../components/Reveal';

interface PageProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function PricingPage({onNavigate}: PageProps) {
  return (
    <>
      <PageHeader
        eyebrow="Pricing & Plans"
        title="Setups Built Around Your Restaurant Format."
        description="Because an independent dine-in restaurant operates differently from a café or cloud kitchen, we discuss your operational workflow before recommending a plan."
        primaryCta={{label: 'Contact Our Team', href: '/contact.html'}}
        secondaryCta={{label: 'Book a Demo', href: '/booking.html'}}
        onNavigate={onNavigate}
      />
      <Reveal>
        <PricingSection onNavigate={onNavigate} />
      </Reveal>
      <Reveal delay={0.05}>
        <FaqSection />
      </Reveal>
      <Reveal>
        <FinalCtaSection onNavigate={onNavigate} />
      </Reveal>
    </>
  );
}
