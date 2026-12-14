import {CheckCircle2, Clock, ShieldCheck} from 'lucide-react';
import {EnquiryForm} from '../components/EnquiryForm';
import {Reveal} from '../components/Reveal';

const DEMO_HIGHLIGHTS = [
  {
    title: 'Walkthrough of Relevant Workspaces',
    description:
      'Review Guest QR Ordering, Chef Kitchen Dashboard, Floor & Table Management, and Owner Sales Reports.',
    icon: CheckCircle2,
  },
  {
    title: 'Workflow & Setup Alignment',
    description:
      'Discuss how manual staff POS entry, KOT workflows, and customizations fit your dining room or kitchen.',
    icon: Clock,
  },
  {
    title: 'No Payment Details Collected',
    description:
      'Your contact information is used solely to coordinate your demonstration and onboarding discussion.',
    icon: ShieldCheck,
  },
];

export function BookingPage() {
  return (
    <Reveal>
      <section className="py-12 sm:py-16 lg:py-20 bg-[#FAF7F0] dark:bg-[#0D1716]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Demo Overview */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
              <span
                className="h-[1.5px] w-6 bg-[#E8893A] dark:bg-[#FFB45E]"
                aria-hidden="true"
              />
              Demo Request
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
              Book a Demo of API Restaurant.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
              Share your restaurant details to schedule a guided walkthrough
              with the API Devs team. We tailor every session to your outlet
              type and operational priorities.
            </p>

            <div className="mt-8 space-y-5 border-t border-[#DDE4DE] dark:border-[#2A403B] pt-6">
              {DEMO_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F4EF] text-[#0F4C45] dark:bg-[#1B2D2A] dark:text-[#83CBB8]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-display text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Demo Request Form */}
          <div className="lg:col-span-7 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-[#172322] dark:text-[#F4F3EC]">
              Tell Us About Your Restaurant
            </h2>
            <p className="mt-1 text-xs text-[#66736E] dark:text-[#AFBDB6] mb-5">
              Complete the form below and select your preferred contact method.
            </p>

            <EnquiryForm idPrefix="booking-page" submitLabel="Request Demo" />
          </div>
        </div>
      </div>
      </section>
    </Reveal>
  );
}
