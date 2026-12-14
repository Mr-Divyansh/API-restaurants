import {useState} from 'react';
import {
  BarChart3,
  BellRing,
  CheckCircle2,
  ChefHat,
  LayoutGrid,
  Package,
  QrCode,
  Smartphone,
  UtensilsCrossed,
} from 'lucide-react';

type WorkspaceTabId = 'customer' | 'chef' | 'manager' | 'owner';

const WORKSPACE_TABS: {
  id: WorkspaceTabId;
  label: string;
  shortLabel: string;
  title: string;
  summary: string;
  highlights: string[];
  icon: typeof Smartphone;
}[] = [
  {
    id: 'customer',
    label: 'Customer Ordering Interface',
    shortLabel: 'Customer QR',
    title: 'Guest Digital Menu & Customization',
    summary:
      'Guests scan the table QR code to browse dish categories, customize spice levels or add-ons, and place orders directly from their phone.',
    highlights: [
      'Digital menu organized by category',
      'Direct QR table ordering flow',
      'Food customization and spice preferences',
      'Special preparation notes sent to kitchen',
    ],
    icon: Smartphone,
  },
  {
    id: 'chef',
    label: 'Chef Dashboard',
    shortLabel: 'Chef Dashboard',
    title: 'Focused Kitchen Ticket & Prep Queue',
    summary:
      'Kitchen teams see new, preparing, and ready tickets in one clear board—keeping dish notes and preparation stages synchronized.',
    highlights: [
      'New orders clearly highlighted on arrival',
      'Preparing stage tracking per ticket',
      'Ready orders flagged for floor staff',
      'Structured kitchen workflow without paper confusion',
    ],
    icon: ChefHat,
  },
  {
    id: 'manager',
    label: 'Restaurant Management',
    shortLabel: 'Operations',
    title: 'Floor, Table, Inventory & Service Hub',
    summary:
      'Managers and floor staff monitor active tables, handle guest waiter calls, manage manual orders, and track ingredient stock levels.',
    highlights: [
      'Centralized table occupancy and orders',
      'Order management and billing support',
      'Inventory movement and low-stock flags',
      'Waiter and service request tracking',
    ],
    icon: LayoutGrid,
  },
  {
    id: 'owner',
    label: 'Owner Dashboard',
    shortLabel: 'Owner Insights',
    title: 'Sales & Operational Overview',
    summary:
      'Owners gain a unified view of daily sales patterns, popular menu items, and outlet operations without compiling manual spreadsheets.',
    highlights: [
      'Daily and weekly sales overview',
      'Structured revenue reports',
      'Popular menu item visibility',
      'Clear operational insights across shifts',
    ],
    icon: BarChart3,
  },
];

const FLOOR_TABLES = [
  {
    table: 'T-01',
    status: 'Occupied',
    detail: 'KOT Sent',
    alertTitle: 'Kitchen Ticket Active · Table 01',
    alertSub: '3 items currently in preparation (Sample)',
  },
  {
    table: 'T-02',
    status: 'Available',
    detail: 'Ready',
    alertTitle: 'Table 02 Ready for Walk-Ins',
    alertSub: 'Cleaned and QR code active for next guests (Sample)',
  },
  {
    table: 'T-03',
    status: 'Service Call',
    detail: 'Water Request',
    alertTitle: 'Service Request · Table 03',
    alertSub: 'Waiter assistance requested (Sample)',
  },
  {
    table: 'T-04',
    status: 'Billing',
    detail: 'Bill Requested',
    alertTitle: 'Counter Billing · Table 04',
    alertSub: 'Sample bill print and payment pending',
  },
] as const;

export function PlatformShowcaseSection() {
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('customer');
  const [selectedSpice, setSelectedSpice] = useState<'Mild' | 'Medium' | 'Spicy'>('Medium');
  const [chefFilter, setChefFilter] = useState<'All' | 'New' | 'Preparing' | 'Ready'>('All');
  const [selectedFloorTable, setSelectedFloorTable] = useState<string>('T-03');

  const currentTab = WORKSPACE_TABS.find((t) => t.id === activeTab) ?? WORKSPACE_TABS[0];
  const activeFloorItem =
    FLOOR_TABLES.find((t) => t.table === selectedFloorTable) ?? FLOOR_TABLES[2];

  return (
    <section
      id="product"
      className="scroll-mt-16 py-16 sm:py-20 lg:py-24 bg-[#FFFFFF] dark:bg-[#142220] border-y border-[#DDE4DE] dark:border-[#2A403B]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
              Platform Experience
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
              One Platform. Different Workspaces. Connected Operations.
            </h2>
          </div>

          <p className="text-xs font-medium text-[#66736E] dark:text-[#AFBDB6] shrink-0">
            Illustrative UI Previews · Sample Data Only
          </p>
        </div>

        {/* Interactive Workspace Tabs */}
        <div
          role="tablist"
          aria-label="Platform Workspace Previews"
          className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 p-1.5 rounded-2xl bg-[#F1F4EF] dark:bg-[#0D1716] border border-[#DDE4DE] dark:border-[#2A403B]"
        >
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center sm:justify-start gap-2.5 rounded-xl px-4 py-3 text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFFFF] text-[#0F4C45] shadow-xs dark:bg-[#1B2D2A] dark:text-[#83CBB8]'
                    : 'text-[#66736E] hover:text-[#172322] dark:text-[#AFBDB6] dark:hover:text-[#F4F3EC]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Workspace Showcase Panel */}
        <div
          role="tabpanel"
          id={`panel-${currentTab.id}`}
          aria-labelledby={`tab-${currentTab.id}`}
          className="mt-6 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] p-6 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Visual Preview Mockup */}
            <div className="lg:col-span-7">
              {activeTab === 'customer' && (
                <div className="mx-auto max-w-md rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]">
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                          Sample Bistro · Table 06
                        </p>
                        <p className="text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                          Digital Menu Preview
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-[#66736E] dark:text-[#AFBDB6]">
                      Sample View
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/60 dark:bg-[#1B2D2A] p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                            Paneer Tikka Bowl
                          </p>
                          <p className="mt-0.5 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                            Char-grilled cottage cheese with mint chutney
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                          ₹310
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-[#DDE4DE] dark:border-[#2A403B]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
                          Select Spice Preference
                        </p>
                        <div className="mt-2 flex gap-2">
                          {(['Mild', 'Medium', 'Spicy'] as const).map((level) => (
                            <button
                              key={level}
                              type="button"
                              aria-pressed={selectedSpice === level}
                              onClick={() => setSelectedSpice(level)}
                              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                                selectedSpice === level
                                  ? 'border-[#0F4C45] bg-[#0F4C45] text-[#FFFFFF] dark:border-[#83CBB8] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                                  : 'border-[#DDE4DE] bg-[#FFFFFF] text-[#172322] hover:bg-[#F1F4EF] dark:border-[#2A403B] dark:bg-[#142220] dark:text-[#F4F3EC] dark:hover:bg-[#1B2D2A]'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A]/60 px-3.5 py-2.5 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                      Order note preview: &ldquo;Prepare {selectedSpice.toLowerCase()} spice, serve chutney on the side.&rdquo;
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'chef' && (
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                    <div>
                      <p className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                        Chef Kitchen Display · Illustrative Queue
                      </p>
                      <p className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                        Filter sample KOT tickets by preparation stage
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['All', 'New', 'Preparing', 'Ready'] as const).map((stage) => (
                        <button
                          key={stage}
                          type="button"
                          aria-pressed={chefFilter === stage}
                          onClick={() => setChefFilter(stage)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            chefFilter === stage
                              ? 'bg-[#0F4C45] text-[#FFFFFF] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                              : 'bg-[#F1F4EF] text-[#66736E] hover:text-[#172322] dark:bg-[#1B2D2A] dark:text-[#AFBDB6] dark:hover:text-[#F4F3EC]'
                          }`}
                        >
                          {stage}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        ticket: 'KOT #104',
                        table: 'Table 02',
                        stage: 'New' as const,
                        items: ['2× Masala Dosa', '1× Filter Coffee'],
                        note: 'Crispy dosa',
                      },
                      {
                        ticket: 'KOT #103',
                        table: 'Table 08',
                        stage: 'Preparing' as const,
                        items: ['1× Dal Makhani', '3× Tandoori Roti'],
                        note: 'Less butter',
                      },
                      {
                        ticket: 'KOT #101',
                        table: 'Counter 03',
                        stage: 'Ready' as const,
                        items: ['2× Veg Pulao', '2× Boondi Raita'],
                        note: 'Pack for pickup',
                      },
                    ]
                      .filter((t) => chefFilter === 'All' || t.stage === chefFilter)
                      .map((ticket) => (
                        <div
                          key={ticket.ticket}
                          className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/70 dark:bg-[#1B2D2A] p-3.5"
                        >
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                              {ticket.ticket}
                            </span>
                            <span
                              className={
                                ticket.stage === 'Ready'
                                  ? 'text-[#0F4C45] dark:text-[#83CBB8]'
                                  : ticket.stage === 'New'
                                    ? 'text-[#C86416] dark:text-[#FFB45E]'
                                    : 'text-[#66736E] dark:text-[#AFBDB6]'
                              }
                            >
                              {ticket.stage}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#66736E] dark:text-[#AFBDB6]">
                            {ticket.table}
                          </p>
                          <ul className="mt-2.5 space-y-1 text-xs font-medium text-[#172322] dark:text-[#F4F3EC]">
                            {ticket.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                          <p className="mt-2.5 pt-2 border-t border-[#DDE4DE] dark:border-[#2A403B] text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                            Note: {ticket.note}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {activeTab === 'manager' && (
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                    <p className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                      Floor &amp; Operations Preview
                    </p>
                    <span className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                      Sample Floor State
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {FLOOR_TABLES.map((t) => {
                      const isSelected = selectedFloorTable === t.table;
                      return (
                        <button
                          key={t.table}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedFloorTable(t.table)}
                          className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#0F4C45] bg-[#FFFFFF] ring-1 ring-[#0F4C45]/20 dark:border-[#83CBB8] dark:bg-[#1B2D2A] dark:ring-[#83CBB8]/25'
                              : 'border-[#DDE4DE] bg-[#FAF7F0]/70 hover:bg-[#FAF7F0] dark:border-[#2A403B] dark:bg-[#1B2D2A]/60 dark:hover:bg-[#1B2D2A]'
                          }`}
                        >
                          <p className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                            {t.table}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8]">
                            {t.status}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                            {t.detail}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A]/70 p-3">
                      <BellRing
                        className="h-4 w-4 text-[#C86416] dark:text-[#FFB45E] shrink-0"
                        aria-hidden="true"
                      />
                      <div className="text-xs">
                        <p className="font-semibold text-[#172322] dark:text-[#F4F3EC]">
                          {activeFloorItem.alertTitle}
                        </p>
                        <p className="text-[#66736E] dark:text-[#AFBDB6]">
                          {activeFloorItem.alertSub}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A]/70 p-3">
                      <Package
                        className="h-4 w-4 text-[#0F4C45] dark:text-[#83CBB8] shrink-0"
                        aria-hidden="true"
                      />
                      <div className="text-xs">
                        <p className="font-semibold text-[#172322] dark:text-[#F4F3EC]">
                          Inventory Attention · Fresh Cream
                        </p>
                        <p className="text-[#66736E] dark:text-[#AFBDB6]">
                          Sample low-stock reminder threshold
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'owner' && (
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                    <p className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                      Owner Overview · Illustrative Layout
                    </p>
                    <span className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                      Sample Figures
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/70 dark:bg-[#1B2D2A] p-3">
                      <p className="text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                        Sample Daily Sales
                      </p>
                      <p className="mt-1 font-display text-base sm:text-lg font-bold text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                        ₹24,850
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/70 dark:bg-[#1B2D2A] p-3">
                      <p className="text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                        Sample Orders
                      </p>
                      <p className="mt-1 font-display text-base sm:text-lg font-bold text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                        68
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/70 dark:bg-[#1B2D2A] p-3">
                      <p className="text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                        QR vs Manual
                      </p>
                      <p className="mt-1 font-display text-base sm:text-lg font-bold text-[#0F4C45] dark:text-[#83CBB8] tabular-nums">
                        42 / 26
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/70 dark:bg-[#1B2D2A] p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#172322] dark:text-[#F4F3EC] mb-3">
                      <span>Sample Popular Menu Items</span>
                      <UtensilsCrossed className="h-3.5 w-3.5 text-[#C86416] dark:text-[#FFB45E]" aria-hidden="true" />
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {[
                        {name: 'Paneer Tikka Masala', share: 'w-[78%]', count: '18 orders'},
                        {name: 'Masala Dosa Platter', share: 'w-[62%]', count: '14 orders'},
                        {name: 'Veg Dum Biryani', share: 'w-[48%]', count: '11 orders'},
                      ].map((row) => (
                        <div key={row.name}>
                          <div className="flex justify-between text-[#172322] dark:text-[#F4F3EC] mb-1">
                            <span>{row.name}</span>
                            <span className="tabular-nums text-[#66736E] dark:text-[#AFBDB6]">
                              {row.count}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#DDE4DE] dark:bg-[#142220] overflow-hidden">
                            <div className={`h-full rounded-full bg-[#0F4C45] dark:bg-[#83CBB8] ${row.share}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Workspace Description & Key Capabilities */}
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C86416] dark:text-[#FFB45E]">
                {currentTab.label}
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#172322] dark:text-[#F4F3EC]">
                {currentTab.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                {currentTab.summary}
              </p>

              <ul className="mt-6 space-y-3">
                {currentTab.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45] dark:text-[#83CBB8]"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium text-[#172322] dark:text-[#F4F3EC]">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
