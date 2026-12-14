import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  formatCurrencyPaise,
  type MenuCategoryRecord,
  type MenuItemRecord,
  type OrderPriority,
  type OrderRecord,
  type PaymentMethod,
  type StaffMemberRecord,
  type TableRecord,
} from '../../types/saas';
import {
  createOrderApi,
  createReservationApi,
  fetchTableHistoryApi,
  payOrderApi,
  seatTableApi,
} from '../apiClient';

export function SeatTableModal({
  restaurantId,
  table,
  waiters,
  onClose,
  onSuccess,
}: {
  restaurantId: string;
  table: TableRecord;
  waiters: StaffMemberRecord[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [guestCount, setGuestCount] = useState(
    table.activeReservation?.guestCount || Math.min(2, table.capacity),
  );
  const [customerName, setCustomerName] = useState(
    table.activeReservation?.customerName || '',
  );
  const [customerPhone, setCustomerPhone] = useState(
    table.activeReservation?.customerPhone || '',
  );
  const [assignedWaiterId, setAssignedWaiterId] = useState<string>(
    table.assignedWaiterId ? String(table.assignedWaiterId) : '',
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await seatTableApi(restaurantId, table.id, {
        guestCount,
        customerName: customerName.trim() || 'Walk-in Guest',
        customerPhone: customerPhone.trim(),
        assignedWaiterId: assignedWaiterId ? Number(assignedWaiterId) : null,
        reservationId: table.activeReservation?.id,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to seat customers.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            Seat Guests · {table.tableNumber}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#66736E] hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6] mb-1.5">
              Number of Guests (Capacity: {table.capacity})
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                className="h-9 w-9 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] flex items-center justify-center cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-display text-lg font-bold tabular-nums w-8 text-center">
                {guestCount}
              </span>
              <button
                type="button"
                onClick={() => setGuestCount((c) => Math.min(20, c + 1))}
                className="h-9 w-9 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] flex items-center justify-center cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Guest Name</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in Guest"
                className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone (Optional)</label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Assign Waiter</label>
            <select
              value={assignedWaiterId}
              onChange={(e) => setAssignedWaiterId(e.target.value)}
              className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
            >
              <option value="">Unassigned (Any Waiter)</option>
              {waiters.map((w) => (
                <option key={w.userId} value={w.userId}>
                  {w.fullName} ({w.staffCode})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F4C45] hover:bg-[#0c3c36] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Confirm Seating
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ReservationModal({
  restaurantId,
  tables,
  defaultTableId,
  onClose,
  onSuccess,
}: {
  restaurantId: string;
  tables: TableRecord[];
  defaultTableId?: number | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const defaultTime = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16);
  const [tableId, setTableId] = useState<string>(
    defaultTableId ? String(defaultTableId) : '',
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [guestCount, setGuestCount] = useState(4);
  const [reservedFor, setReservedFor] = useState(defaultTime);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createReservationApi(restaurantId, {
        tableId: tableId ? Number(tableId) : null,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        guestCount,
        reservedFor: new Date(reservedFor).toISOString(),
        notes: notes.trim(),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">New Table Reservation</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#66736E] hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Customer Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Table</label>
              <select
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
                className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
              >
                <option value="">Assign later</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.tableNumber} ({t.capacity} seats · {t.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Guest Count</label>
              <input
                type="number"
                min={1}
                max={20}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Reservation Date &amp; Time</label>
            <input
              type="datetime-local"
              required
              value={reservedFor}
              onChange={(e) => setReservedFor(e.target.value)}
              className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Special Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Birthday table, window seat, dietary preference..."
              className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Reservation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateOrderModal({
  restaurantId,
  currency,
  taxRatePercent,
  tables,
  categories,
  menuItems,
  defaultTableId,
  onClose,
  onSuccess,
}: {
  restaurantId: string;
  currency: string;
  taxRatePercent: number;
  tables: TableRecord[];
  categories: MenuCategoryRecord[];
  menuItems: MenuItemRecord[];
  defaultTableId?: number | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [tableId, setTableId] = useState<string>(
    defaultTableId ? String(defaultTableId) : tables[0] ? String(tables[0].id) : '',
  );
  const [selectedCategory, setSelectedCategory] = useState<number | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<
    Record<number, { item: MenuItemRecord; quantity: number; instructions: string }>
  >({});
  const [priority, setPriority] = useState<OrderPriority>('NORMAL');
  const [notes, setNotes] = useState('');
  const [discountRupees, setDiscountRupees] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `ord-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const selectedTable = tables.find((t) => String(t.id) === tableId);

  const filteredMenu = menuItems.filter((item) => {
    if (!item.isAvailable) return false;
    if (selectedCategory !== 'ALL' && item.categoryId !== selectedCategory) return false;
    if (
      search.trim() &&
      !item.name.toLowerCase().includes(search.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const cartItems = Object.values(cart);
  const subtotalPaise = cartItems.reduce(
    (sum, c) => sum + c.item.pricePaise * c.quantity,
    0,
  );
  const discountPaise = Math.min(subtotalPaise, Math.max(0, Math.round(discountRupees * 100)));
  const taxPaise = Math.round(((subtotalPaise - discountPaise) * taxRatePercent) / 100);
  const totalPaise = subtotalPaise - discountPaise + taxPaise;

  const updateCartQty = (item: MenuItemRecord, delta: number) => {
    setCart((prev) => {
      const existing = prev[item.id];
      const nextQty = (existing?.quantity || 0) + delta;
      if (nextQty <= 0) {
        const clone = { ...prev };
        delete clone[item.id];
        return clone;
      }
      return {
        ...prev,
        [item.id]: {
          item,
          quantity: nextQty,
          instructions: existing?.instructions || '',
        },
      };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setError('Add at least one dish to create an order.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createOrderApi(restaurantId, {
        tableId: tableId ? Number(tableId) : null,
        idempotencyKey,
        customerName: selectedTable?.customerName || '',
        customerPhone: selectedTable?.customerPhone || '',
        priority,
        discountPaise,
        notes: notes.trim(),
        items: cartItems.map((c) => ({
          menuItemId: c.item.id,
          quantity: c.quantity,
          specialInstructions: c.instructions.trim(),
        })),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#DDE4DE] dark:border-[#2A403B] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0F4C45] dark:text-[#83CBB8]" />
            <h2 className="font-display text-lg font-bold">Create New Kitchen Order</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#66736E] hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Menu Browser */}
          <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[#DDE4DE] dark:border-[#2A403B] overflow-hidden">
            <div className="p-4 space-y-3 border-b border-[#DDE4DE] dark:border-[#2A403B]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#66736E]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search menu items..."
                  className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    selectedCategory === 'ALL'
                      ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                      : 'bg-[#F1F4EF] dark:bg-[#1B2D2A] text-[#66736E] dark:text-[#AFBDB6]'
                  }`}
                >
                  All Items
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                        : 'bg-[#F1F4EF] dark:bg-[#1B2D2A] text-[#66736E] dark:text-[#AFBDB6]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[38vh] lg:max-h-none">
              {filteredMenu.map((item) => {
                const inCart = cart[item.id]?.quantity || 0;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 transition-colors ${
                      inCart > 0
                        ? 'border-[#0F4C45] bg-[#0F4C45]/5 dark:border-[#83CBB8] dark:bg-[#83CBB8]/10'
                        : 'border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/60 dark:bg-[#0D1716]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`h-2.5 w-2.5 rounded-xs border ${
                              item.isVeg
                                ? 'border-emerald-600 bg-emerald-500'
                                : 'border-rose-600 bg-rose-500'
                            }`}
                            title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                          />
                          <span className="font-semibold text-sm">{item.name}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#66736E] dark:text-[#AFBDB6] line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-display text-sm font-bold tabular-nums">
                        {formatCurrencyPaise(item.pricePaise, currency)}
                      </span>
                      {inCart === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateCartQty(item, 1)}
                          className="rounded-lg bg-[#0F4C45] hover:bg-[#0c3c36] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-3 py-1 text-xs font-semibold cursor-pointer"
                        >
                          + Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item, -1)}
                            className="h-7 w-7 rounded-md border border-[#DDE4DE] dark:border-[#2A403B] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold tabular-nums">
                            {inCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item, 1)}
                            className="h-7 w-7 rounded-md bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Order Ticket */}
          <div className="lg:col-span-5 flex flex-col overflow-hidden bg-[#FAF7F0]/50 dark:bg-[#0D1716]/40">
            <div className="p-4 space-y-3 border-b border-[#DDE4DE] dark:border-[#2A403B]">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#66736E] mb-1">
                    Table
                  </label>
                  <select
                    value={tableId}
                    onChange={(e) => setTableId(e.target.value)}
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="">Takeaway</option>
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.tableNumber} ({t.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#66736E] mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as OrderPriority)}
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High Priority</option>
                    <option value="URGENT">Urgent Rush</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[28vh] lg:max-h-none">
              {cartItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#66736E] dark:text-[#AFBDB6]">
                  Select dishes from the menu to build this kitchen ticket.
                </div>
              ) : (
                cartItems.map((c) => (
                  <div
                    key={c.item.id}
                    className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>
                        {c.quantity}× {c.item.name}
                      </span>
                      <span className="tabular-nums">
                        {formatCurrencyPaise(c.item.pricePaise * c.quantity, currency)}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={c.instructions}
                      onChange={(e) =>
                        setCart((prev) => ({
                          ...prev,
                          [c.item.id]: { ...prev[c.item.id], instructions: e.target.value },
                        }))
                      }
                      placeholder="Special instructions (e.g. less spicy, no onion)"
                      className="w-full rounded-md border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-2 py-1 text-[11px]"
                    />
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-[#DDE4DE] dark:border-[#2A403B] p-4 space-y-2.5 bg-[#FFFFFF] dark:bg-[#142220]">
              {error && (
                <div className="rounded-lg bg-rose-50 dark:bg-rose-950/50 p-2 text-xs text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Order note..."
                  className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={discountRupees || ''}
                  onChange={(e) => setDiscountRupees(Number(e.target.value) || 0)}
                  placeholder="Discount (₹)"
                  className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-2.5 py-1.5 text-xs"
                />
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#66736E] dark:text-[#AFBDB6]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatCurrencyPaise(subtotalPaise, currency)}</span>
                </div>
                <div className="flex justify-between text-[#66736E] dark:text-[#AFBDB6]">
                  <span>Tax ({taxRatePercent}%)</span>
                  <span className="tabular-nums">{formatCurrencyPaise(taxPaise, currency)}</span>
                </div>
                <div className="flex justify-between font-display text-sm font-bold pt-1 border-t border-[#DDE4DE] dark:border-[#2A403B]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatCurrencyPaise(totalPaise, currency)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || cartItems.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] disabled:opacity-60 text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] px-4 py-2.5 text-sm font-semibold cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                Send Order to Kitchen
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TableHistoryModal({
  restaurantId,
  table,
  currency,
  onClose,
}: {
  restaurantId: string;
  table: TableRecord;
  currency: string;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchTableHistoryApi>> | null>(
    null,
  );

  useEffect(() => {
    fetchTableHistoryApi(restaurantId, table.id)
      .then(setData)
      .finally(() => setLoading(false));
  }, [restaurantId, table.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#DDE4DE] dark:border-[#2A403B] px-5 py-4">
          <h2 className="font-display text-lg font-bold">
            {table.tableNumber} · Activity &amp; History
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#66736E] hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#66736E]">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading history...
            </div>
          ) : !data ? (
            <p className="text-sm text-[#66736E]">No history available.</p>
          ) : (
            <>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#66736E] mb-2">
                  Orders ({data.orders.length})
                </h3>
                {data.orders.length === 0 ? (
                  <p className="text-xs text-[#66736E]">No orders recorded for this table yet.</p>
                ) : (
                  <div className="space-y-2">
                    {data.orders.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold">{o.orderNumber}</span> ·{' '}
                          <span className="text-[#66736E]">{o.status}</span>
                        </div>
                        <span className="font-semibold tabular-nums">
                          {formatCurrencyPaise(o.totalPaise, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#66736E] mb-2">
                  Reservations ({data.reservations.length})
                </h3>
                {data.reservations.length === 0 ? (
                  <p className="text-xs text-[#66736E]">No reservations recorded.</p>
                ) : (
                  <div className="space-y-2">
                    {data.reservations.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 py-2 text-xs"
                      >
                        <span>
                          {r.customerName} ({r.guestCount} guests)
                        </span>
                        <span className="text-[#66736E]">{r.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#66736E] mb-2">
                  Service &amp; Cleaning Logs ({data.serviceRequests.length})
                </h3>
                {data.serviceRequests.length === 0 ? (
                  <p className="text-xs text-[#66736E]">No service requests logged.</p>
                ) : (
                  <div className="space-y-2">
                    {data.serviceRequests.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 py-2 text-xs"
                      >
                        <span>
                          {s.requestType}: {s.message}
                        </span>
                        <span className="text-[#66736E]">{s.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function PaymentModal({
  restaurantId,
  order,
  currency,
  onClose,
  onSuccess,
}: {
  restaurantId: string;
  order: OrderRecord;
  currency: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [markCleaning, setMarkCleaning] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await payOrderApi(restaurantId, order.id, method, markCleaning);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process payment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            Collect Payment · {order.orderNumber}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#66736E] hover:bg-[#F1F4EF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-[#FAF7F0] dark:bg-[#0D1716] border border-[#DDE4DE] dark:border-[#2A403B] p-4 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#66736E]">Table</span>
            <span className="font-semibold">{order.tableNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#66736E]">Subtotal</span>
            <span className="tabular-nums">
              {formatCurrencyPaise(order.subtotalPaise, currency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#66736E]">Taxes</span>
            <span className="tabular-nums">{formatCurrencyPaise(order.taxPaise, currency)}</span>
          </div>
          {order.discountPaise > 0 && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <span>Discount</span>
              <span className="tabular-nums">
                -{formatCurrencyPaise(order.discountPaise, currency)}
              </span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-[#DDE4DE] dark:border-[#2A403B] font-display text-base font-bold">
            <span>Amount Due</span>
            <span className="tabular-nums">{formatCurrencyPaise(order.totalPaise, currency)}</span>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handlePay} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-2">Payment Method</label>
            <div className="grid grid-cols-4 gap-2">
              {(['UPI', 'CARD', 'CASH', 'SPLIT'] as PaymentMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                    method === m
                      ? 'border-[#0F4C45] bg-[#0F4C45] text-[#FAF7F0] dark:border-[#83CBB8] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                      : 'border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {order.tableId && (
            <label className="flex items-center gap-2 text-xs text-[#66736E] dark:text-[#AFBDB6] cursor-pointer">
              <input
                type="checkbox"
                checked={markCleaning}
                onChange={(e) => setMarkCleaning(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <span>Mark table as CLEANING REQUIRED &amp; notify cleaning staff</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Complete Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
