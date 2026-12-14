import {MouseEvent, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
  ArrowRight,
  ChefHat,
  CheckCircle2,
  Clock,
  QrCode,
  UtensilsCrossed,
} from 'lucide-react';

interface HeroSectionProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

type SampleTableKey = 'T-04' | 'T-07' | 'T-11';

const SAMPLE_ORDERS: Record<
  SampleTableKey,
  {
    table: string;
    guests: string;
    stage: 'Preparing' | 'New KOT' | 'Ready';
    items: {name: string; qty: number; note?: string; price: string}[];
    total: string;
  }
> = {
  'T-04': {
    table: 'Table 04 · Main Hall',
    guests: '4 Guests',
    stage: 'Preparing',
    items: [
      {name: 'Paneer Tikka Masala', qty: 1, note: 'Medium spice', price: '₹340'},
      {name: 'Butter Garlic Naan', qty: 3, price: '₹210'},
      {name: 'Jeera Rice', qty: 1, price: '₹190'},
    ],
    total: '₹740',
  },
  'T-07': {
    table: 'Table 07 · Courtyard',
    guests: '2 Guests',
    stage: 'New KOT',
    items: [
      {name: 'Filter Coffee', qty: 2, note: 'Less sugar', price: '₹180'},
      {name: 'Masala Dosa Platter', qty: 2, price: '₹360'},
    ],
    total: '₹540',
  },
  'T-11': {
    table: 'Table 11 · Patio',
    guests: '3 Guests',
    stage: 'Ready',
    items: [
      {name: 'Veg Dum Biryani', qty: 2, note: 'Extra raita', price: '₹560'},
      {name: 'Fresh Lime Soda', qty: 3, note: 'Sweet & salted', price: '₹240'},
    ],
    total: '₹800',
  },
};

export function HeroSection({onNavigate}: HeroSectionProps) {
  const reduceMotion = useReducedMotion();
  const [selectedTable, setSelectedTable] = useState<SampleTableKey>('T-04');
  const [sentTables, setSentTables] = useState<Partial<Record<SampleTableKey, boolean>>>({});
  const activeOrder = SAMPLE_ORDERS[selectedTable];
  const isSent = Boolean(sentTables[selectedTable]);

  return (
    <section
      id="home"
      className="scroll-mt-16 relative overflow-x-clip pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Copy & Primary Actions */}
          <motion.div
            className="lg:col-span-5 xl:col-span-5"
            initial={reduceMotion ? false : {opacity: 0, y: 24}}
            animate={reduceMotion ? undefined : {opacity: 1, y: 0}}
            transition={{duration: 0.72, ease: [0.22, 1, 0.36, 1]}}
          >
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#0F4C45] dark:text-[#83CBB8]">
              <span className="h-[1.5px] w-6 bg-[#E8893A] dark:bg-[#FFB45E]" aria-hidden="true" />
              Restaurant Management, Reimagined
            </p>

            <h1 className="mt-4 font-display text-[2.25rem] sm:text-[2.75rem] lg:text-[3.1rem] xl:text-[3.4rem] font-extrabold leading-[1.08] tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
              Run Your Restaurant{' '}
              <span className="text-[#C86416] dark:text-[#FFB45E]">Smarter</span>{' '}
              with API Restaurant.
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#66736E] dark:text-[#AFBDB6] max-w-xl">
              Manage orders, menus, tables, kitchen operations and billing — all
              through one connected restaurant management platform.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <a
                href="/booking.html"
                onClick={(e) => onNavigate('/booking.html', e)}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:hover:bg-[#f2a449] dark:text-[#0D1716] px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap shadow-xs"
              >
                <span>Book a Demo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="/features.html"
                onClick={(e) => onNavigate('/features.html', e)}
                className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#DDE4DE] bg-[#FFFFFF] hover:bg-[#F1F4EF] text-[#172322] dark:border-[#2A403B] dark:bg-[#142220] dark:hover:bg-[#1B2D2A] dark:text-[#F4F3EC] px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Explore Features
              </a>
            </div>

            <p className="mt-5 text-xs sm:text-sm font-medium text-[#66736E] dark:text-[#AFBDB6]">
              Designed for modern restaurants, cafés and food businesses.
            </p>
          </motion.div>

          {/* Right Column: Interactive Illustrative Dashboard + Mobile QR Preview */}
          <motion.div
            className="lg:col-span-7 xl:col-span-7"
            initial={reduceMotion ? false : {opacity: 0, y: 34}}
            animate={reduceMotion ? undefined : {opacity: 1, y: 0}}
            transition={{
              duration: 0.82,
              delay: reduceMotion ? 0 : 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#0F4C45] shadow-[0_24px_48px_-16px_rgba(15,76,69,0.18)]">
                <img
                  src="/src/images/biz_independent_restaurant_1797227886893.jpg"
                  alt="Modern restaurant dining room with connected table service"
                  className="h-44 sm:h-52 w-full object-cover"
                  fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0D1716]/90 via-[#0D1716]/45 to-transparent" />
                <div className="absolute inset-y-0 left-0 flex max-w-[72%] flex-col justify-end p-5 sm:p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFB45E]">
                    Built for real dining rooms
                  </p>
                  <p className="mt-1.5 font-display text-lg sm:text-xl font-bold leading-snug text-white">
                    One calm system from guest scan to kitchen handoff.
                  </p>
                </div>
              </div>

              {/* Desktop / Owner Operations Frame */}
              <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] shadow-[0_24px_48px_-16px_rgba(15,76,69,0.12)] dark:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.45)] overflow-hidden">
                {/* Browser Chrome Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A] px-4 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-[#0F4C45] dark:bg-[#83CBB8]" aria-hidden="true" />
                    <span>API Restaurant · Operations Workspace</span>
                  </div>
                  <span className="text-[11px] font-medium text-[#66736E] dark:text-[#AFBDB6] whitespace-nowrap">
                    Illustrative Preview · Sample Data
                  </span>
                </div>

                {/* Inner Workspace Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-[#DDE4DE] dark:divide-[#2A403B]">
                  {/* Left Sub-panel: Active Tables Selector */}
                  <div className="sm:col-span-5 p-4 bg-[#FAF7F0]/60 dark:bg-[#0D1716]/40">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
                        Active Tables
                      </span>
                      <span className="text-xs font-medium text-[#0F4C45] dark:text-[#83CBB8] tabular-nums">
                        3 sample orders
                      </span>
                    </div>

                    <div className="space-y-2" role="tablist" aria-label="Sample active tables">
                      {(Object.keys(SAMPLE_ORDERS) as SampleTableKey[]).map((key) => {
                        const order = SAMPLE_ORDERS[key];
                        const isSelected = selectedTable === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setSelectedTable(key)}
                            className={`w-full text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#0F4C45] bg-[#FFFFFF] dark:border-[#83CBB8] dark:bg-[#1B2D2A]'
                                : 'border-[#DDE4DE] bg-[#FFFFFF]/70 hover:bg-[#FFFFFF] dark:border-[#2A403B] dark:bg-[#142220]/60 dark:hover:bg-[#1B2D2A]/70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                                {key}
                              </span>
                              <span className="text-[11px] font-semibold text-[#0F4C45] dark:text-[#83CBB8]">
                                {order.stage}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#66736E] dark:text-[#AFBDB6]">
                              <span>{order.guests}</span>
                              <span className="font-medium text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                                {order.total}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Sub-panel: Order & KOT Ticket Details */}
                  <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                        <div>
                          <p className="text-xs font-medium text-[#66736E] dark:text-[#AFBDB6]">
                            Selected Order Ticket
                          </p>
                          <h2 className="mt-0.5 font-display text-base font-bold text-[#172322] dark:text-[#F4F3EC]">
                            {activeOrder.table}
                          </h2>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8] shrink-0">
                          {activeOrder.stage === 'Ready' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : activeOrder.stage === 'Preparing' ? (
                            <ChefHat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {activeOrder.stage}
                        </span>
                      </div>

                      <ul className="mt-3.5 space-y-2.5">
                        {activeOrder.items.map((item) => (
                          <li
                            key={item.name}
                            className="flex items-start justify-between gap-3 text-sm"
                          >
                            <div>
                              <p className="font-medium text-[#172322] dark:text-[#F4F3EC]">
                                <span className="tabular-nums font-semibold text-[#0F4C45] dark:text-[#83CBB8] mr-1.5">
                                  {item.qty}×
                                </span>
                                {item.name}
                              </p>
                              {item.note && (
                                <p className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                                  Note: {item.note}
                                </p>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-[#172322] dark:text-[#F4F3EC] tabular-nums shrink-0">
                              {item.price}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#DDE4DE] dark:border-[#2A403B] flex items-center justify-between text-sm">
                      <span className="text-[#66736E] dark:text-[#AFBDB6] font-medium">
                        Sample Bill Estimate
                      </span>
                      <span className="font-bold text-[#172322] dark:text-[#F4F3EC] tabular-nums">
                        {activeOrder.total}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact Mobile QR Menu Interface Preview Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                <div className="sm:col-span-7 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 shadow-xs">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]">
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#172322] dark:text-[#F4F3EC] leading-tight">
                          Mobile QR Digital Menu
                        </p>
                        <p className="text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                          {selectedTable} · Customer Phone Preview
                        </p>
                      </div>
                    </div>
                    <UtensilsCrossed
                      className="h-4 w-4 shrink-0 text-[#E8893A] dark:text-[#FFB45E]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="rounded-lg bg-[#F1F4EF] dark:bg-[#1B2D2A] px-3 py-2 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]">
                        <span>Tandoori Paneer Platter</span>
                        <span className="tabular-nums">₹320</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                        Customize spice &amp; mint chutney
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={isSent}
                      onClick={() =>
                        setSentTables((prev) => ({
                          ...prev,
                          [selectedTable]: !prev[selectedTable],
                        }))
                      }
                      className={`shrink-0 rounded-lg px-3.5 py-2.5 text-center text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isSent
                          ? 'bg-[#E8893A] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716]'
                          : 'bg-[#0F4C45] hover:bg-[#0b3b35] text-[#FAF7F0] dark:bg-[#83CBB8] dark:hover:bg-[#70bca8] dark:text-[#0D1716]'
                      }`}
                    >
                      {isSent ? 'Queued in Preview ✓' : 'Send to Kitchen'}
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-5 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#F1F4EF] dark:bg-[#1B2D2A] p-4 flex flex-col justify-center">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F4C45] dark:text-[#83CBB8]">
                    Unified Order Flow
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                    Guest QR orders and manual staff POS entries sync into the
                    same kitchen ticket queue.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
