import {MouseEvent} from 'react';
import {ArrowRight, Compass, MessageSquareText} from 'lucide-react';

interface PricingSectionProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function PricingSection({onNavigate}: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="scroll-mt-16 py-16 sm:py-20 bg-[#FAF7F0] dark:bg-[#0D1716]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
              Tailored Onboarding
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
              Plans Designed Around Your Restaurant.
            </h2>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
              Every restaurant has different operational needs. Talk to our team
              to explore the right setup and subscription options for your
              business.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href="/contact.html"
              onClick={(e) => onNavigate('/contact.html', e)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F4C45] hover:bg-[#0b3b35] text-[#FAF7F0] dark:bg-[#83CBB8] dark:hover:bg-[#70bca8] dark:text-[#0D1716] px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              <span>Discuss Pricing</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProductVisionSection() {
  return (
    <section className="py-16 sm:py-20 bg-[#F1F4EF] dark:bg-[#1B2D2A]/50 border-y border-[#DDE4DE] dark:border-[#2A403B]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C86416] dark:text-[#FFB45E]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Our Product Vision</span>
            </div>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC]">
              Built in the Open for Real Indian Restaurant Workflows.
            </h2>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <h3 className="font-display text-base font-bold text-[#172322] dark:text-[#F4F3EC]">
                Reduce Tool Fragmentation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                Many restaurants juggle separate QR menus, paper KOT pads, and
                billing registers. Our goal is to connect them cleanly.
              </p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#172322] dark:text-[#F4F3EC]">
                Respect Every Team Role
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                Chefs need clarity during rush hours, captains need speed at
                tables, and owners need accurate daily summaries.
              </p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#172322] dark:text-[#F4F3EC]">
                Practical Early Conversations
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                API Restaurant is actively being shaped with hospitality
                operators—share your daily workflow challenges with our team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
