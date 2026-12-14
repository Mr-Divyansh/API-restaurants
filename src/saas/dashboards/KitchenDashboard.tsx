import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Utensils,
} from 'lucide-react';
import type { DashboardSnapshot, OrderRecord, OrderStatus } from '../../types/saas';
import {
  toggleMenuItemAvailabilityApi,
  updateOrderItemStatusApi,
  updateOrderStatusApi,
} from '../apiClient';
import {
  OrderStatusBadge,
  PriorityBadge,
  elapsedMinutes,
  formatElapsed,
} from '../components/StatusBadges';

export function KitchenDashboard({
  snapshot,
  onRefresh,
}: {
  snapshot: DashboardSnapshot;
  onRefresh: () => void;
}) {
  const [tab, setTab] = useState<'ACTIVE' | 'COMPLETED' | 'MENU'>('ACTIVE');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [, setTick] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const restId = snapshot.restaurant.publicId;

  // Sort active orders by arrival time (oldest first FIFO)
  const activeOrders = [...snapshot.orders]
    .filter((o) => ['PENDING', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const completedOrders = [...snapshot.orders]
    .filter((o) => ['SERVED', 'COMPLETED'].includes(o.status))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const avgPrepMins = (() => {
    const readyList = snapshot.orders.filter((o) => o.readyAt);
    if (readyList.length === 0) return 0;
    const total = readyList.reduce((acc, o) => {
      const diff = new Date(o.readyAt!).getTime() - new Date(o.createdAt).getTime();
      return acc + Math.max(1, Math.round(diff / 60000));
    }, 0);
    return Math.round(total / readyList.length);
  })();

  const handleOrderTransition = async (order: OrderRecord, nextStatus: OrderStatus) => {
    setBusyKey(`ord-${order.id}`);
    try {
      await updateOrderStatusApi(restId, order.id, nextStatus);
      onRefresh();
    } finally {
      setBusyKey(null);
    }
  };

  const handleItemCycle = async (
    orderId: number,
    itemId: number,
    currentStatus: OrderStatus,
  ) => {
    const next: OrderStatus =
      currentStatus === 'PENDING' || currentStatus === 'ACCEPTED'
        ? 'PREPARING'
        : currentStatus === 'PREPARING'
          ? 'READY'
          : 'PREPARING';
    setBusyKey(`item-${itemId}`);
    try {
      await updateOrderItemStatusApi(restId, orderId, itemId, next);
      onRefresh();
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KDS Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <ChefHat className="h-6 w-6 text-[#0F4C45] dark:text-[#83CBB8]" />
            Kitchen Display System (KDS)
          </h1>
          <p className="text-sm text-[#66736E] dark:text-[#AFBDB6]">
            {activeOrders.length} active tickets · Avg prep time:{' '}
            <span className="font-semibold text-[#172322] dark:text-[#F4F3EC]">
              {avgPrepMins > 0 ? `${avgPrepMins} min` : '—'}
            </span>
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-1">
          <button
            type="button"
            onClick={() => setTab('ACTIVE')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'ACTIVE'
                ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                : 'text-[#66736E] dark:text-[#AFBDB6]'
            }`}
          >
            Pending &amp; Active ({activeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('COMPLETED')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'COMPLETED'
                ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                : 'text-[#66736E] dark:text-[#AFBDB6]'
            }`}
          >
            Completed ({completedOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('MENU')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'MENU'
                ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                : 'text-[#66736E] dark:text-[#AFBDB6]'
            }`}
          >
            Dish Availability
          </button>
        </div>
      </div>

      {/* Active KDS Tickets */}
      {tab === 'ACTIVE' && (
        <>
          {activeOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF]/60 dark:bg-[#142220]/60 p-14 text-center">
              <Utensils className="mx-auto h-10 w-10 text-[#66736E]/50" />
              <h2 className="mt-3 font-display text-lg font-bold">Kitchen Queue Clear</h2>
              <p className="mt-1 text-sm text-[#66736E] dark:text-[#AFBDB6]">
                New orders from Reception and Waiters will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {activeOrders.map((order) => {
                const mins = elapsedMinutes(order.createdAt);
                const isDelayed = mins >= 15 && order.status !== 'READY';

                return (
                  <div
                    key={order.id}
                    className={`flex flex-col justify-between rounded-2xl border-2 bg-[#FFFFFF] dark:bg-[#142220] p-5 shadow-sm ${
                      isDelayed
                        ? 'border-rose-400 dark:border-rose-700'
                        : order.status === 'READY'
                          ? 'border-emerald-400 dark:border-emerald-700'
                          : 'border-[#DDE4DE] dark:border-[#2A403B]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-xl font-extrabold tracking-tight">
                              {order.orderNumber}
                            </span>
                            <PriorityBadge priority={order.priority} />
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-[#0F4C45] dark:text-[#83CBB8]">
                            {order.tableNumber}
                          </div>
                        </div>

                        <div className="text-right space-y-1">
                          <OrderStatusBadge status={order.status} />
                          <div
                            className={`flex items-center justify-end gap-1 text-xs font-bold tabular-nums ${
                              isDelayed
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-[#66736E] dark:text-[#AFBDB6]'
                            }`}
                          >
                            {isDelayed ? (
                              <AlertTriangle className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            <span>{formatElapsed(order.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      {order.notes && (
                        <div className="mt-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3 py-2 text-xs font-medium text-amber-900 dark:text-amber-200">
                          Ticket Note: {order.notes}
                        </div>
                      )}

                      {/* Ordered Food Items */}
                      <div className="mt-4 space-y-2">
                        {order.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            disabled={busyKey === `item-${item.id}`}
                            onClick={() =>
                              handleItemCycle(order.id, item.id, item.status)
                            }
                            className={`w-full text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                              item.status === 'READY'
                                ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                                : item.status === 'PREPARING'
                                  ? 'border-[#E8893A]/50 bg-[#E8893A]/10 dark:border-[#FFB45E]/40 dark:bg-[#FFB45E]/10'
                                  : 'border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-base font-bold">
                                {item.quantity}× {item.itemName}
                              </span>
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
                                {item.status}
                              </span>
                            </div>
                            {item.specialInstructions && (
                              <div className="mt-1 text-xs font-semibold text-[#C26114] dark:text-[#FFB45E]">
                                Note: {item.specialInstructions}
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Kitchen Workflow Controls */}
                    <div className="mt-5 pt-3 border-t border-[#DDE4DE] dark:border-[#2A403B] flex flex-wrap gap-2">
                      {order.status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={busyKey === `ord-${order.id}`}
                          onClick={() => handleOrderTransition(order, 'ACCEPTED')}
                          className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white py-3 text-sm font-bold cursor-pointer"
                        >
                          Accept Order
                        </button>
                      )}
                      {order.status === 'ACCEPTED' && (
                        <button
                          type="button"
                          disabled={busyKey === `ord-${order.id}`}
                          onClick={() => handleOrderTransition(order, 'PREPARING')}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] py-3 text-sm font-bold cursor-pointer"
                        >
                          <Flame className="h-4 w-4" /> Start Preparation
                        </button>
                      )}
                      {order.status === 'PREPARING' && (
                        <button
                          type="button"
                          disabled={busyKey === `ord-${order.id}`}
                          onClick={() => handleOrderTransition(order, 'READY')}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-sm font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Mark Order Ready
                        </button>
                      )}
                      {order.status === 'READY' && (
                        <button
                          type="button"
                          disabled={busyKey === `ord-${order.id}`}
                          onClick={() => handleOrderTransition(order, 'COMPLETED')}
                          className="w-full rounded-xl bg-[#0F4C45] hover:bg-[#0c3c36] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] py-3 text-sm font-bold cursor-pointer"
                        >
                          Confirm Handoff &amp; Complete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Completed Orders */}
      {tab === 'COMPLETED' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {completedOrders.length === 0 ? (
            <p className="col-span-full py-10 text-center text-sm text-[#66736E]">
              No completed orders yet.
            </p>
          ) : (
            completedOrders.map((o) => (
              <div
                key={o.id}
                className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold">
                    {o.orderNumber} · {o.tableNumber}
                  </span>
                  <OrderStatusBadge status={o.status} />
                </div>
                <p className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                  {o.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
                </p>
                <div className="text-[11px] text-[#66736E]">
                  Created {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Dish Availability Toggle */}
      {tab === 'MENU' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {snapshot.menuItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4"
            >
              <div>
                <div className="font-semibold text-sm">{item.name}</div>
                <div className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                  {item.categoryName} · {item.prepTimeMinutes}m prep
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await toggleMenuItemAvailabilityApi(
                    restId,
                    item.id,
                    !item.isAvailable,
                  );
                  onRefresh();
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  item.isAvailable
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300'
                }`}
              >
                {item.isAvailable ? 'In Stock' : '86 / Out'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
