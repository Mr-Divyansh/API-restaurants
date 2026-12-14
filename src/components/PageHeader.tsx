import {MouseEvent} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {ArrowRight} from 'lucide-react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta?: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
  onNavigate?: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  primaryCta,
  secondaryCta,
  onNavigate,
}: PageHeaderProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      className="pt-10 pb-12 sm:pt-14 sm:pb-14 bg-[#FAF7F0] dark:bg-[#0D1716] border-b border-[#DDE4DE] dark:border-[#2A403B]"
      initial={reduceMotion ? false : {opacity: 0, y: 18}}
      animate={reduceMotion ? undefined : {opacity: 1, y: 0}}
      transition={{duration: 0.65, ease: [0.22, 1, 0.36, 1]}}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#0F4C45] dark:text-[#83CBB8]">
            <span
              className="h-[1.5px] w-6 bg-[#E8893A] dark:bg-[#FFB45E]"
              aria-hidden="true"
            />
            {eyebrow}
          </p>
          <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.12] tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
            {title}
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
            {description}
          </p>

          {(primaryCta || secondaryCta) && (
            <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-3.5">
              {primaryCta && (
                <a
                  href={primaryCta.href}
                  onClick={(e) => onNavigate?.(primaryCta.href, e)}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:hover:bg-[#f2a449] dark:text-[#0D1716] px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap shadow-xs"
                >
                  <span>{primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {secondaryCta && (
                <a
                  href={secondaryCta.href}
                  onClick={(e) => onNavigate?.(secondaryCta.href, e)}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#DDE4DE] bg-[#FFFFFF] hover:bg-[#F1F4EF] text-[#172322] dark:border-[#2A403B] dark:bg-[#142220] dark:hover:bg-[#1B2D2A] dark:text-[#F4F3EC] px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {secondaryCta.label}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
