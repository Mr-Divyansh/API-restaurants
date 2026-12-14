import {
  BarChart3,
  BellRing,
  BookOpenText,
  ChefHat,
  LayoutGrid,
  PackageSearch,
  QrCode,
  ReceiptText,
  SlidersHorizontal,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'QR Code Ordering',
    description:
      'Let customers scan a table QR code, explore the digital menu and place orders from their phones.',
    icon: QrCode,
    span: 'md:col-span-6 lg:col-span-6',
    emphasis: true,
  },
  {
    title: 'Kitchen Dashboard',
    description:
      'Give kitchen teams a dedicated workspace to view incoming orders and manage preparation stages.',
    icon: ChefHat,
    span: 'md:col-span-6 lg:col-span-6',
    emphasis: true,
  },
  {
    title: 'Digital Menu',
    description:
      'Present food items, prices, categories and customization choices through a clean digital menu.',
    icon: BookOpenText,
    span: 'md:col-span-4 lg:col-span-4',
    emphasis: false,
  },
  {
    title: 'POS & Billing',
    description:
      'Support restaurant order processing, billing and kitchen order ticket workflows.',
    icon: ReceiptText,
    span: 'md:col-span-4 lg:col-span-4',
    emphasis: false,
  },
  {
    title: 'Table Management',
    description:
      'Keep restaurant tables and associated orders organized through a centralized interface.',
    icon: LayoutGrid,
    span: 'md:col-span-4 lg:col-span-4',
    emphasis: false,
  },
  {
    title: 'Inventory Management',
    description:
      'Track stock movement, manage inventory and identify items that need attention.',
    icon: PackageSearch,
    span: 'md:col-span-6 lg:col-span-3',
    emphasis: false,
  },
  {
    title: 'Food Customization',
    description:
      'Capture customer preferences and special food preparation notes.',
    icon: SlidersHorizontal,
    span: 'md:col-span-6 lg:col-span-3',
    emphasis: false,
  },
  {
    title: 'Service Requests',
    description:
      'Help staff organize waiter calls and other restaurant service requests.',
    icon: BellRing,
    span: 'md:col-span-6 lg:col-span-3',
    emphasis: false,
  },
  {
    title: 'Sales & Analytics',
    description:
      'Bring restaurant sales information and operational reports into one overview.',
    icon: BarChart3,
    span: 'md:col-span-6 lg:col-span-3',
    emphasis: false,
  },
];

export function FeatureGridSection() {
  return (
    <section
      id="features"
      className="scroll-mt-16 py-16 sm:py-20 lg:py-24 bg-[#FFFFFF] dark:bg-[#142220] border-y border-[#DDE4DE] dark:border-[#2A403B]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
            Core Platform Capabilities
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
            Everything Your Restaurant Needs in One Platform.
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
            Bring essential restaurant workflows together with a connected
            management experience.
          </p>
        </div>

        {/* Balanced 12-column Bento Grid (2 + 3 + 4 = 9 cards) */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-5">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className={`${feature.span} group rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] ${
                  feature.emphasis
                    ? 'bg-[#F1F4EF] dark:bg-[#1B2D2A] p-6 sm:p-8'
                    : 'bg-[#FAF7F0]/60 dark:bg-[#0D1716]/50 p-6'
                } transition-colors duration-200 hover:border-[#0F4C45]/50 dark:hover:border-[#83CBB8]/50`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      feature.emphasis
                        ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                        : 'bg-[#FFFFFF] text-[#0F4C45] border border-[#DDE4DE] dark:bg-[#142220] dark:text-[#83CBB8] dark:border-[#2A403B]'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>

                <h3 className="mt-5 font-display text-lg font-bold text-[#172322] dark:text-[#F4F3EC]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
