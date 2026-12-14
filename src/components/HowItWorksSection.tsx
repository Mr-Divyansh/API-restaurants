import {
  BookOpen,
  ChefHat,
  ClipboardCheck,
  QrCode,
  Send,
  Utensils,
} from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Scan Table QR',
    description: 'Customer scans the table QR code right from their phone.',
    icon: QrCode,
  },
  {
    number: '02',
    title: 'Explore Menu',
    description: 'Customer explores the digital menu, prices and customization options.',
    icon: BookOpen,
  },
  {
    number: '03',
    title: 'Place Order',
    description: 'The customer places an order with clear preparation notes.',
    icon: Send,
  },
  {
    number: '04',
    title: 'Kitchen Manages',
    description: 'The kitchen team views incoming tickets and updates prep stages.',
    icon: ChefHat,
  },
  {
    number: '05',
    title: 'Serve & Review',
    description:
      'Restaurant staff serves the customer and management can review operations.',
    icon: Utensils,
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-[#FAF7F0] dark:bg-[#0D1716]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
            Connected Service Flow
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
            From Customer Order to Kitchen Workflow.
          </h2>
        </div>

        {/* Desktop: 5-column horizontal layout | Mobile: vertical connected steps */}
        <ol className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 relative">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.number}
                className="relative flex flex-col rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold tracking-wider text-[#C86416] dark:text-[#FFB45E] tabular-nums">
                    STEP {step.number}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1F4EF] text-[#0F4C45] dark:bg-[#1B2D2A] dark:text-[#83CBB8]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                <h3 className="mt-4 font-display text-base font-bold text-[#172322] dark:text-[#F4F3EC]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                  {step.description}
                </p>

                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute top-1/2 -right-3.5 h-[1px] w-3 bg-[#DDE4DE] dark:bg-[#2A403B]"
                  />
                )}
              </li>
            );
          })}
        </ol>

        {/* Manual Staff POS / Order Entry Callout */}
        <div className="mt-8 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A] px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]">
            <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold text-[#172322] dark:text-[#F4F3EC]">
              Manual Staff Ordering &amp; POS Workflow Included
            </h3>
            <p className="mt-0.5 text-sm text-[#66736E] dark:text-[#AFBDB6]">
              Waiters, captains, and counter cashiers can also take orders
              manually through the restaurant&apos;s order-management and POS
              workflow whenever guests prefer table-side service or counter
              ordering.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
