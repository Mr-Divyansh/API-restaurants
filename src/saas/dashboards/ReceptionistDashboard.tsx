import { useEffect, useState } from 'react';
import {
  Bell,
  CalendarPlus,
  CheckCircle2,
  Clock,
  CreditCard,
  History,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  formatCurrencyPaise,
  type DashboardSnapshot,
  type OrderRecord,
  type TableRecord,
  type TableStatus,
} from '../../types/saas';
import {
  createServiceRequestApi,
  updateReservationStatusApi,
  updateTableStatusApi,
} from '../apiClient';
import {
  OrderStatusBadge,
  TableStatusBadge,
  formatElapsed,
} from '../components/StatusBadges';
import {
  CreateOrderModal,
  PaymentModal,
  ReservationModal,
  SeatTableModal,
  TableHistoryModal,
} from '../components/WorkspaceModals';

type FilterTab = 'ALL' | 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING_REQUIRED';

export function ReceptionistDashboard({
  snapshot,
  onRefresh,
}: {
  snapshot: DashboardSnapshot;
  onRefresh: () => void;
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const [seatTarget, setSeatTarget] = useState<TableRecord | null>(null);
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [reserveDefaultTable, setReserveDefaultTable] = useState<number | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderDefaultTable, setOrderDefaultTable] = useState<number | null>(null);
  const [historyTarget, setHistoryTarget] = useState<TableRecord | null>(null);
  const [paymentTarget, setPaymentTarget] = useState<OrderRecord | null>(null);
  const [detailTarget, setDetailTarget] = useState<TableRecord | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const waiters = snapshot.staff.filter((s) => s.roleCode === 'WAITER' && s.isActive);
  const restId = snapshot.restaurant.publicId;

  // Keep occupied/reserved at top and available below
  const filteredTables = snapshot.tables.filter((t) => {
    if (filter === 'AVAILABLE' && t.status !== 'AVAILABLE') return false;
    if (
      filter === 'OCCUPIED' &&
      !['OCCUPIED', 'ORDER_IN_PROGRESS', 'PAYMENT_PENDING'].includes(t.status)
    ) {
      return false;
    }
    if (filter === 'RESERVED' && t.status !== 'RESERVED') return false;
    if (filter === 'CLEANING_REQUIRED' && t.status !== 'CLEANING_REQUIRED') return false;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${t.tableNumber} ${t.section} ${t.customerName || ''} ${t.customerPhone || ''} ${t.activeReservation?.customerName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeOrderForTable = (tableId: number): OrderRecord | undefined =>
    snapshot.orders.find(
      (o) => o.tableId === tableId && !['COMPLETED', 'CANCELLED'].includes(o.status),
    );

  const handleRequestWaiter = async (table: TableRecord) => {
    setBusyId(`waiter-${table.id}`);
    setActionFeedback(null);
    try {
      await createServiceRequestApi(restId, {
        tableId: table.id,
        requestType: 'WAITER',
        priority: 'NORMAL',
        message: `Reception requested waiter at ${table.tableNumber}`,
      });
      setActionFeedback(`Waiter notified for ${table.tableNumber}.`);
      onRefresh();
    } catch (err) {
      setActionFeedback(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRequestCleaning = async (table: TableRecord) => {
    setBusyId(`clean-${table.id}`);
    setActionFeedback(null);
    try {
      await updateTableStatusApi(restId, table.id, { status: 'CLEANING_REQUIRED' });
      setActionFeedback(`Cleaning requested for ${table.tableNumber}.`);
      onRefresh();
    } catch (err) {
      setActionFeedback(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAvailable = async (table: TableRecord) => {
    setBusyId(`avail-${table.id}`);
    setActionFeedback(null);
    try {
      await updateTableStatusApi(restId, table.id, { status: 'AVAILABLE' });
      setActionFeedback(`${table.tableNumber} marked AVAILABLE.`);
      onRefresh();
    } catch (err) {
      setActionFeedback(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    total: snapshot.tables.length,
    available: snapshot.tables.filter((t) => t.status === 'AVAILABLE').length,
    occupied: snapshot.tables.filter((t) =>
      ['OCCUPIED', 'ORDER_IN_PROGRESS', 'PAYMENT_PENDING'].includes(t.status),
    ).length,
    reserved: snapshot.tables.filter((t) => t.status === 'RESERVED').length,
    cleaning: snapshot.tables.filter((t) => t.status === 'CLEANING_REQUIRED').length,
  };

  return (
    <div className="space-y-6" data-tick={nowTick}>
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Floor &amp; Table Reception
          </h1>
          <p className="text-sm text-[#66736E] dark:text-[#AFBDB6]">
            {counts.available} available · {counts.occupied} occupied · {counts.reserved}{' '}
            reserved · {counts.cleaning} cleaning required
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setReserveDefaultTable(null);
              setReserveModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:hover:bg-[#f2a449] dark:text-[#0D1716] px-4 py-2.5 text-sm font-semibold shadow-xs cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4" />
            New Reservation
          </button>
          <button
            type="button"
            onClick={() => {
              setOrderDefaultTable(null);
              setOrderModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F4C45] hover:bg-[#0c3c36] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-4 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Order
          </button>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-3.5">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#66736E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search table #, guest name, phone..."
            className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'ALL', label: `All (${counts.total})` },
              { id: 'OCCUPIED', label: `Occupied (${counts.occupied})` },
              { id: 'RESERVED', label: `Reserved (${counts.reserved})` },
              { id: 'CLEANING_REQUIRED', label: `Cleaning (${counts.cleaning})` },
              { id: 'AVAILABLE', label: `Available (${counts.available})` },
            ] as Array<{ id: FilterTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                  : 'bg-[#F1F4EF] text-[#66736E] hover:text-[#172322] dark:bg-[#1B2D2A] dark:text-[#AFBDB6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {actionFeedback && (
        <div className="rounded-xl border border-[#0F4C45]/25 bg-[#0F4C45]/8 dark:border-[#83CBB8]/30 dark:bg-[#83CBB8]/10 px-4 py-2.5 text-xs font-medium text-[#0F4C45] dark:text-[#83CBB8]">
          {actionFeedback}
        </div>
      )}

      {/* 8-Table Visual Grid */}
      {filteredTables.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDE4DE] dark:border-[#2A403B] p-12 text-center text-sm text-[#66736E] dark:text-[#AFBDB6]">
          No tables match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {filteredTables.map((table) => {
            const activeOrder = activeOrderForTable(table.id);
            const isOccupiedGroup = [
              'OCCUPIED',
              'ORDER_IN_PROGRESS',
              'PAYMENT_PENDING',
            ].includes(table.status);

            return (
              <div
                key={table.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-shadow shadow-xs hover:shadow-md bg-[#FFFFFF] dark:bg-[#142220] ${
                  isOccupiedGroup
                    ? 'border-[#0F4C45]/35 dark:border-[#83CBB8]/35'
                    : table.status === 'RESERVED'
                      ? 'border-sky-300 dark:border-sky-800/70'
                      : table.status === 'CLEANING_REQUIRED'
                        ? 'border-amber-300 dark:border-amber-700/70'
                        : 'border-[#DDE4DE] dark:border-[#2A403B]'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold tracking-tight">
                        {table.tableNumber}
                      </h2>
                      <p className="text-[11px] text-[#66736E] dark:text-[#AFBDB6]">
                        {table.section} · {table.capacity} seats
                      </p>
                    </div>
                    <TableStatusBadge status={table.status} />
                  </div>

                  {/* Card Metrics */}
                  <div className="mt-4 space-y-2 rounded-xl bg-[#FAF7F0] dark:bg-[#0D1716] border border-[#DDE4DE]/80 dark:border-[#2A403B] p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[#66736E] dark:text-[#AFBDB6]">
                        <Users className="h-3.5 w-3.5" /> Guests
                      </span>
                      <span className="font-semibold tabular-nums">
                        {table.guestCount > 0
                          ? `${table.guestCount}${table.customerName ? ` (${table.customerName})` : ''}`
                          : '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[#66736E] dark:text-[#AFBDB6]">
                        <Clock className="h-3.5 w-3.5" /> Occupied
                      </span>
                      <span className="font-semibold tabular-nums">
                        {table.occupiedAt ? formatElapsed(table.occupiedAt) : '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[#66736E] dark:text-[#AFBDB6]">
                        <UtensilsCrossed className="h-3.5 w-3.5" /> Order
                      </span>
                      {activeOrder ? (
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-semibold">
                            {activeOrder.orderNumber}
                          </span>
                          <OrderStatusBadge status={activeOrder.status} />
                        </div>
                      ) : (
                        <span className="text-[#66736E]">None</span>
                      )}
                    </div>

                    {table.activeReservation && (
                      <div className="pt-1.5 border-t border-[#DDE4DE] dark:border-[#2A403B] text-[11px] text-sky-800 dark:text-sky-300">
                        <span className="font-semibold">Reserved:</span>{' '}
                        {table.activeReservation.customerName} (
                        {table.activeReservation.guestCount}p) ·{' '}
                        {new Date(table.activeReservation.reservedFor).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 pt-3 border-t border-[#DDE4DE] dark:border-[#2A403B] grid grid-cols-2 gap-1.5">
                  {table.status === 'AVAILABLE' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSeatTarget(table)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0F4C45] hover:bg-[#0c3c36] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-2.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <UserCheck className="h-3.5 w-3.5" /> Seat Guests
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReserveDefaultTable(table.id);
                          setReserveModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] px-2.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" /> Reserve
                      </button>
                    </>
                  )}

                  {table.status === 'RESERVED' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSeatTarget(table)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0F4C45] hover:bg-[#0c3c36] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-2.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <UserCheck className="h-3.5 w-3.5" /> Seat Party
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkAvailable(table)}
                        disabled={busyId === `avail-${table.id}`}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-2.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        Release
                      </button>
                    </>
                  )}

                  {isOccupiedGroup && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setOrderDefaultTable(table.id);
                          setOrderModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] px-2.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> New Order
                      </button>
                      {activeOrder ? (
                        <button
                          type="button"
                          onClick={() => setPaymentTarget(activeOrder)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-2.5 py-2 text-xs font-semibold cursor-pointer"
                        >
                          <CreditCard className="h-3.5 w-3.5" /> Bill
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRequestCleaning(table)}
                          disabled={busyId === `clean-${table.id}`}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300 px-2.5 py-2 text-xs font-semibold cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" /> Clean
                        </button>
                      )}
                    </>
                  )}

                  {table.status === 'CLEANING_REQUIRED' && (
                    <button
                      type="button"
                      onClick={() => handleMarkAvailable(table)}
                      disabled={busyId === `avail-${table.id}`}
                      className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Available After Cleaning
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRequestWaiter(table)}
                    disabled={busyId === `waiter-${table.id}`}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] px-2 py-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <Bell className="h-3 w-3" /> Waiter
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTarget(table)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] px-2 py-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <History className="h-3 w-3" /> Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Active Orders & Upcoming Reservations Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-bold">Active Table Orders</h2>
            <span className="text-xs text-[#66736E]">
              {
                snapshot.orders.filter(
                  (o) => !['COMPLETED', 'CANCELLED'].includes(o.status),
                ).length
              }{' '}
              active
            </span>
          </div>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {snapshot.orders
              .filter((o) => !['COMPLETED', 'CANCELLED'].includes(o.status))
              .map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] p-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{order.orderNumber}</span>
                      <span className="text-[#66736E]">· {order.tableNumber}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-[#66736E] dark:text-[#AFBDB6]">
                      {order.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-display font-bold tabular-nums">
                      {formatCurrencyPaise(order.totalPaise, snapshot.restaurant.currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPaymentTarget(order)}
                      className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                    >
                      Pay
                    </button>
                  </div>
                </div>
              ))}
            {snapshot.orders.filter((o) => !['COMPLETED', 'CANCELLED'].includes(o.status))
              .length === 0 && (
              <p className="py-6 text-center text-xs text-[#66736E]">
                No active dine-in orders right now.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-bold">Upcoming Reservations</h2>
            <span className="text-xs text-[#66736E]">
              {snapshot.reservations.filter((r) => r.status === 'CONFIRMED').length} confirmed
            </span>
          </div>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {snapshot.reservations
              .filter((r) => r.status === 'CONFIRMED')
              .map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] p-3 text-xs"
                >
                  <div>
                    <div className="font-bold">
                      {res.customerName} ({res.guestCount} guests)
                    </div>
                    <div className="text-[#66736E] dark:text-[#AFBDB6]">
                      {res.tableNumber} · {new Date(res.reservedFor).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · {res.customerPhone}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {res.tableId && (
                      <button
                        type="button"
                        onClick={() => {
                          const tbl = snapshot.tables.find((t) => t.id === res.tableId);
                          if (tbl) setSeatTarget(tbl);
                        }}
                        className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      >
                        Seat
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await updateReservationStatusApi(restId, res.id, 'CANCELLED');
                        onRefresh();
                      }}
                      className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            {snapshot.reservations.filter((r) => r.status === 'CONFIRMED').length === 0 && (
              <p className="py-6 text-center text-xs text-[#66736E]">
                No upcoming reservations scheduled.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Table Detail Drawer/Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {detailTarget.tableNumber} Controls
              </h2>
              <TableStatusBadge status={detailTarget.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {(
                [
                  'AVAILABLE',
                  'OCCUPIED',
                  'RESERVED',
                  'ORDER_IN_PROGRESS',
                  'PAYMENT_PENDING',
                  'CLEANING_REQUIRED',
                ] as TableStatus[]
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={async () => {
                    await updateTableStatusApi(restId, detailTarget.id, { status: st });
                    setDetailTarget(null);
                    onRefresh();
                  }}
                  className={`rounded-lg border px-3 py-2 font-semibold text-left cursor-pointer ${
                    detailTarget.status === st
                      ? 'border-[#0F4C45] bg-[#0F4C45]/10 text-[#0F4C45] dark:border-[#83CBB8] dark:text-[#83CBB8]'
                      : 'border-[#DDE4DE] dark:border-[#2A403B]'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DDE4DE] dark:border-[#2A403B]">
              <button
                type="button"
                onClick={() => {
                  const t = detailTarget;
                  setDetailTarget(null);
                  setHistoryTarget(t);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 py-2 text-xs font-semibold cursor-pointer"
              >
                <History className="h-3.5 w-3.5" /> View Table History
              </button>
              <button
                type="button"
                onClick={() => handleRequestCleaning(detailTarget).then(() => setDetailTarget(null))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 px-3 py-2 text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" /> Request Cleaning
              </button>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="ml-auto rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {seatTarget && (
        <SeatTableModal
          restaurantId={restId}
          table={seatTarget}
          waiters={waiters}
          onClose={() => setSeatTarget(null)}
          onSuccess={onRefresh}
        />
      )}

      {reserveModalOpen && (
        <ReservationModal
          restaurantId={restId}
          tables={snapshot.tables}
          defaultTableId={reserveDefaultTable}
          onClose={() => setReserveModalOpen(false)}
          onSuccess={onRefresh}
        />
      )}

      {orderModalOpen && (
        <CreateOrderModal
          restaurantId={restId}
          currency={snapshot.restaurant.currency}
          taxRatePercent={snapshot.restaurant.taxRatePercent}
          tables={snapshot.tables}
          categories={snapshot.menuCategories}
          menuItems={snapshot.menuItems}
          defaultTableId={orderDefaultTable}
          onClose={() => setOrderModalOpen(false)}
          onSuccess={onRefresh}
        />
      )}

      {historyTarget && (
        <TableHistoryModal
          restaurantId={restId}
          table={historyTarget}
          currency={snapshot.restaurant.currency}
          onClose={() => setHistoryTarget(null)}
        />
      )}

      {paymentTarget && (
        <PaymentModal
          restaurantId={restId}
          order={paymentTarget}
          currency={snapshot.restaurant.currency}
          onClose={() => setPaymentTarget(null)}
          onSuccess={onRefresh}
        />
      )}
    </div>
  );
}
