import {
  BarChart3,
  ChefHat,
  LayoutGrid,
  QrCode,
  ReceiptText,
} from 'lucide-react';

const CAPABILITIES = [
  {
    title: 'QR Ordering',
    description: 'Table-side digital menu ordering',
    icon: QrCode,
  },
  {
    title: 'Kitchen Workflow',
    description: 'Structured KOT prep stages',
    icon: ChefHat,
  },
  {
    title: 'POS & Billing',
    description: 'Orders, bills and discounts',
    icon: ReceiptText,
  },
  {
    title: 'Table Management',
    description: 'Organized floor and orders',
    icon: LayoutGrid,
  },
  {
    title: 'Business Insights',
    description: 'Sales and operational reports',
    icon: BarChart3,
  },
];

export function CapabilitiesStrip() {
  return (
    <section
      aria-label="Core Capabilities"
      className="border-t border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A]/60"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-4">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DDE4DE] bg-[#FFFFFF] text-[#0F4C45] dark:border-[#2A403B] dark:bg-[#142220] dark:text-[#83CBB8]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-xs leading-snug text-[#66736E] dark:text-[#AFBDB6]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
