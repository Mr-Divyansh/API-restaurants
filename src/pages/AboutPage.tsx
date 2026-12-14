import {MouseEvent} from 'react';
import {FinalCtaSection} from '../components/FinalCtaSection';
import {PageHeader} from '../components/PageHeader';
import {ProductVisionSection} from '../components/PricingAndVisionSection';
import {ProblemSolutionSection} from '../components/ProblemSolutionSection';
import {WhoIsItForSection} from '../components/WhoIsItForSection';

interface PageProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function AboutPage({onNavigate}: PageProps) {
  return (
    <>
      <PageHeader
        eyebrow="About API Restaurant"
        title="Built to Simplify Daily Restaurant Operations."
        description="API Restaurant is developed by API Devs to help independent restaurants, cafés, QSR outlets, hotels, cloud kitchens and food courts replace disconnected tools with one cohesive system."
        primaryCta={{label: 'Book a Demo', href: '/booking.html'}}
        secondaryCta={{label: 'Explore Our Product', href: '/product.html'}}
        onNavigate={onNavigate}
      />
      <ProblemSolutionSection />
      <ProductVisionSection />
      <WhoIsItForSection />
      <FinalCtaSection onNavigate={onNavigate} />
    </>
  );
}
