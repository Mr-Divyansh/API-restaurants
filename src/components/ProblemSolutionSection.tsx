import {Check, Minus} from 'lucide-react';

const CHALLENGES = [
  'Manual order coordination across dining tables and counters.',
  'Disconnected kitchen communication leading to missed prep notes.',
  'Difficult table management during busy lunch and dinner hours.',
  'Scattered billing records across paper slips and standalone tools.',
  'Stock tracking challenges without clear ingredient visibility.',
];

const SOLUTIONS = [
  'Connected order management across table QR and manual staff entry.',
  'Organized kitchen workflows with structured preparation stages.',
  'Digital menu and QR ordering with clear item customizations.',
  'Centralized table operations and unified KOT/billing records.',
  'Inventory and business reporting organized inside one platform.',
];

export function ProblemSolutionSection() {
  return (
    <section
      id="about"
      className="scroll-mt-16 py-16 sm:py-20 lg:py-24 bg-[#FAF7F0] dark:bg-[#0D1716]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
            Why One Connected System
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
            Restaurant Operations Should Feel Simpler.
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
            Managing orders, kitchen coordination, tables and inventory across
            disconnected processes can make daily restaurant operations harder
            to organize.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* Before: Common Challenges */}
          <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#142220] p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#DDE4DE] dark:border-[#2A403B]">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#172322] dark:text-[#F4F3EC]">
                Common Daily Challenges
              </h3>
              <span className="text-xs font-semibold text-[#66736E] dark:text-[#AFBDB6]">
                Fragmented Tools
              </span>
            </div>

            <ul className="mt-6 space-y-4">
              {CHALLENGES.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#1B2D2A] text-[#66736E] dark:text-[#AFBDB6]"
                    aria-hidden="true"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed text-[#172322] dark:text-[#F4F3EC]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* After: How API Restaurant Helps */}
          <div className="rounded-2xl border border-[#0F4C45]/25 dark:border-[#83CBB8]/30 bg-[#FFFFFF] dark:bg-[#1B2D2A] p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#DDE4DE] dark:border-[#2A403B]">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F4C45] dark:text-[#83CBB8]">
                How API Restaurant Is Designed to Help
              </h3>
              <span className="text-xs font-semibold text-[#C86416] dark:text-[#FFB45E]">
                Connected Platform
              </span>
            </div>

            <ul className="mt-6 space-y-4">
              {SOLUTIONS.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0F4C45] text-[#FFFFFF] dark:bg-[#83CBB8] dark:text-[#0D1716]"
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed text-[#172322] dark:text-[#F4F3EC]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
