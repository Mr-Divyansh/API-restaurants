import {MouseEvent} from 'react';
import {CapabilitiesStrip} from '../components/CapabilitiesStrip';
import {FeatureGridSection} from '../components/FeatureGridSection';
import {FinalCtaSection} from '../components/FinalCtaSection';
import {PageHeader} from '../components/PageHeader';
import {Reveal} from '../components/Reveal';

interface PageProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function FeaturesPage({onNavigate}: PageProps) {
  return (
    <>
      <PageHeader
        eyebrow="Platform Features"
        title="Practical Capabilities for Front-of-House and Kitchen."
        description="From QR menus and guest customizations to kitchen dashboards, table management, inventory tracking and POS billing—every essential workflow in one place."
        primaryCta={{label: 'Book a Demo', href: '/booking.html'}}
        secondaryCta={{label: 'See Product Workspaces', href: '/product.html'}}
        onNavigate={onNavigate}
      />
      <Reveal>
        <FeatureGridSection />
      </Reveal>
      <Reveal delay={0.05}>
        <CapabilitiesStrip />
      </Reveal>
      <Reveal>
        <FinalCtaSection onNavigate={onNavigate} />
      </Reveal>
    </>
  );
}
