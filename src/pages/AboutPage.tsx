import {MouseEvent} from 'react';
import {FinalCtaSection} from '../components/FinalCtaSection';
import {PageHeader} from '../components/PageHeader';
import {ProductVisionSection} from '../components/PricingAndVisionSection';
import {ProblemSolutionSection} from '../components/ProblemSolutionSection';
import {Reveal} from '../components/Reveal';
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
      <Reveal>
        <ProblemSolutionSection />
      </Reveal>
      <Reveal delay={0.05}>
        <ProductVisionSection />
      </Reveal>
      <Reveal delay={0.05}>
        <WhoIsItForSection />
      </Reveal>

      <Reveal>
        <section className="py-16 sm:py-20 lg:py-24 bg-[#FFFFFF] dark:bg-[#142220]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide uppercase text-[#0F4C45] dark:text-[#83CBB8]">
              The people behind the product
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC]">
              Meet the Founders
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
              API Restaurant is being built by a team focused on practical technology for restaurant businesses.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
            <article className="overflow-hidden rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716]">
              <div className="aspect-[4/3] overflow-hidden bg-[#E8EEE8] dark:bg-[#1B2D2A]">
                <img
                  src="/src/images/D1.jpeg"
                  alt="Mr. Divyansh, Founder of API Restaurant"
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                />
              </div>
              <div className="p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4C45] dark:text-[#83CBB8]">
                  Founder
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#172322] dark:text-[#F4F3EC]">
                  Mr. Divyansh
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                  BCA student, full-stack developer and founder of D Web Studio. He works on web development, software products, AI and automation, and creates technology and gaming content as DG2BOSS.
                </p>
                <a
                  href="https://github.com/Mr-Divyansh"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0F4C45] hover:text-[#E8893A] dark:text-[#83CBB8] dark:hover:text-[#FFB45E] transition-colors"
                >
                  View GitHub Profile <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716]">
              <div className="aspect-[4/3] overflow-hidden bg-[#E8EEE8] dark:bg-[#1B2D2A]">
                <img
                  src="/src/images/A2.jpeg"
                  alt="Abhay Gautam, Co-Founder of API Restaurant"
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                />
              </div>
              <div className="p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4C45] dark:text-[#83CBB8]">
                  Co-Founder
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#172322] dark:text-[#F4F3EC]">
                  Abhay Gautam
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                  Co-founder of API Restaurant, contributing to the work of building the platform.
                </p>
                <span className="mt-5 inline-flex text-sm text-[#66736E] dark:text-[#AFBDB6]">
                  GitHub profile coming soon
                </span>
              </div>
            </article>
          </div>
        </div>
        </section>
      </Reveal>

      <Reveal>
        <FinalCtaSection onNavigate={onNavigate} />
      </Reveal>
    </>
  );
}
