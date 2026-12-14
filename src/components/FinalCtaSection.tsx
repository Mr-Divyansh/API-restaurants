import {MouseEvent} from 'react';
import {ArrowRight} from 'lucide-react';

interface FinalCtaSectionProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function FinalCtaSection({onNavigate}: FinalCtaSectionProps) {
  return (
    <section className="bg-[#0F4C45] dark:bg-[#142220] border-y border-[#2A403B] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFB45E]">
          API Restaurant by API Devs
        </p>
        <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#FAF7F0] [text-wrap:balance]">
          Ready to Bring Your Restaurant Operations Together?
        </h2>
        <p className="mt-4 mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-[#DDE4DE] dark:text-[#AFBDB6]">
          Tell us about your restaurant and the challenges you want to solve.
          Our team can connect with you to discuss the right solution.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <a
            href="/booking.html"
            onClick={(e) => onNavigate('/booking.html', e)}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:hover:bg-[#f2a449] dark:text-[#0D1716] px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <span>Book a Demo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href="/contact.html"
            onClick={(e) => onNavigate('/contact.html', e)}
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#83CBB8]/40 bg-transparent hover:bg-[#FAF7F0]/10 text-[#FAF7F0] px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Contact Our Team
          </a>
        </div>
      </div>
    </section>
  );
}
