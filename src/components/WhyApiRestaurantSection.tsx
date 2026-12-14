import {
  BarChart3,
  ChefHat,
  Layers,
  QrCode,
  Settings2,
  Users,
  Workflow,
} from 'lucide-react';

const VALUE_PROPS = [
  {
    title: 'Connected Workflows',
    description:
      'Bring important restaurant operations into a coordinated platform.',
    icon: Workflow,
  },
  {
    title: 'Role-Based Experience',
    description:
      'Give owners, managers, kitchen teams and service staff relevant workspaces.',
    icon: Users,
  },
  {
    title: 'Flexible Restaurant Setup',
    description:
      'Support different restaurant workflows and configurations.',
    icon: Settings2,
  },
  {
    title: 'Business Visibility',
    description:
      'Make important operational and sales information easier to review.',
    icon: BarChart3,
  },
];

export function WhyApiRestaurantSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-[#FFFFFF] dark:bg-[#142220] border-y border-[#DDE4DE] dark:border-[#2A403B]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
              Why API Restaurant
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
              More Than a Digital Menu. A Connected Restaurant Platform.
            </h2>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {VALUE_PROPS.map((prop) => {
                const Icon = prop.icon;
                return (
                  <div
                    key={prop.title}
                    className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/70 dark:bg-[#0D1716]/60 p-5 transition-colors hover:border-[#0F4C45]/45 dark:hover:border-[#83CBB8]/45"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-[#172322] dark:text-[#F4F3EC]">
                      {prop.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                      {prop.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Central Connected Architecture Diagram */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A] p-6 sm:p-8">
              <div className="text-center pb-6 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C86416] dark:text-[#FFB45E]">
                  Unified Architecture Concept
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#172322] dark:text-[#F4F3EC]">
                  One System Connecting Front-of-House &amp; Kitchen
                </h3>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                    <QrCode className="h-4 w-4 text-[#0F4C45] dark:text-[#83CBB8]" aria-hidden="true" />
                    <span>Guest &amp; Waiter Input</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                    QR self-ordering and manual staff POS order entry feed into
                    the same order stream.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                    <ChefHat className="h-4 w-4 text-[#C86416] dark:text-[#FFB45E]" aria-hidden="true" />
                    <span>Kitchen Execution</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                    Instant KOT routing with dish customizations and prep-stage
                    status updates.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                    <Layers className="h-4 w-4 text-[#0F4C45] dark:text-[#83CBB8]" aria-hidden="true" />
                    <span>Floor &amp; Inventory Sync</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                    Table billing, guest service requests, and ingredient stock
                    tracking stay aligned.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                    <BarChart3 className="h-4 w-4 text-[#C86416] dark:text-[#FFB45E]" aria-hidden="true" />
                    <span>Owner Reporting</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                    Operational summaries and sales reports built directly from
                    daily restaurant activity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
