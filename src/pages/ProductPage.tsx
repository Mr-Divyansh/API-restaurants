import {MouseEvent} from 'react';
import {FinalCtaSection} from '../components/FinalCtaSection';
import {HowItWorksSection} from '../components/HowItWorksSection';
import {PageHeader} from '../components/PageHeader';
import {PlatformShowcaseSection} from '../components/PlatformShowcaseSection';
import {Reveal} from '../components/Reveal';

interface PageProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function ProductPage({onNavigate}: PageProps) {
  return (
    <>
      <PageHeader
        eyebrow="Our Product"
        title="One Connected Platform Across Every Restaurant Role."
        description="Explore how guest QR ordering, kitchen ticket displays, floor operations and owner sales insights work together inside API Restaurant."
        primaryCta={{label: 'Book a Demo', href: '/booking.html'}}
        secondaryCta={{label: 'View All Features', href: '/features.html'}}
        onNavigate={onNavigate}
      />
      <Reveal>
        <PlatformShowcaseSection />
      </Reveal>
      <Reveal delay={0.05}>
        <HowItWorksSection />
      </Reveal>
      <Reveal>
        <FinalCtaSection onNavigate={onNavigate} />
      </Reveal>
    </>
  );
}
