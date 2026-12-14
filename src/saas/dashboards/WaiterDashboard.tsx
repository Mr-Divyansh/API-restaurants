import { useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  HandHelping,
  Plus,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type { DashboardSnapshot, ServiceRequestStatus } from '../../types/saas';
import {
  createServiceRequestApi,
  updateOrderStatusApi,
  updateServiceRequestStatusApi,
  updateTableStatusApi,
} from '../apiClient';
import {
  OrderStatusBadge,
  PriorityBadge,
  RequestStatusBadge,
  TableStatusBadge,
  formatElapsed,
} from '../components/StatusBadges';
import { CreateOrderModal } from '../components/WorkspaceModals';

export function WaiterDashboard({
  snapshot,
  onRefresh,
}: {
  snapshot: DashboardSnapshot;
  onRefresh: () => void;
}) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderTableId, setOrderTableId] = useState<number | null>(null);

  const restId = snapshot.restaurant.publicId;

  const waiterRequests = snapshot.serviceRequests.filter(
    (sr) => sr.requestType === 'WAITER' && sr.status !== 'COMPLETED',
  );
  const readyOrders = snapshot.orders.filter((o) => o.status === 'READY');
  const activeOrders = snapshot.orders.filter((o) =>
    ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'].includes(o.status),
  );
  const occupiedTables = snapshot.tables.filter((t) => t.status !== 'AVAILABLE');

  const handleRequestStep = async (id: number, next: ServiceRequestStatus) => {
    setBusyKey(`req-${id}`);
    try {
      await updateServiceRequestStatusApi(restId, id, next);
      onRefresh();
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmDelivery = async (orderId: number) => {
    setBusyKey(`ord-${orderId}`);
    try {
      await updateOrderStatusApi(restId, orderId, 'SERVED');
      onRefresh();
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mobile-first Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Waiter Service Console
          </h1>
          <p className="text-sm text-[#66736E] dark:text-[#AFBDB6]">
            {readyOrders.length} food ready · {waiterRequests.length} active calls ·{' '}
            {occupiedTables.length} active tables
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOrderTableId(null);
            setOrderModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] px-4 py-3 text-sm font-bold cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Take Table Order
        </button>
      </div>

      {/* Priority Alert: Food Ready for Pickup */}
      {readyOrders.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <UtensilsCrossed className="h-4 w-4" /> Ready for Table Delivery ({readyOrders.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {readyOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border-2 border-emerald-400 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-extrabold">
                      {order.tableNumber} · {order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-1.5 text-sm font-medium">
                    {order.items.map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyKey === `ord-${order.id}`}
                  onClick={() => handleConfirmDelivery(order.id)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-sm font-bold cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" /> Confirm Delivered to Table
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Guest & Reception Waiter Calls */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6] flex items-center gap-2">
          <BellRing className="h-4 w-4 text-[#E8893A]" /> Waiter Calls &amp; Requests (
          {waiterRequests.length})
        </h2>
        {waiterRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDE4DE] dark:border-[#2A403B] p-6 text-center text-sm text-[#66736E]">
            No pending waiter calls right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {waiterRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold">
                        {req.tableNumber}
                      </span>
                      <PriorityBadge priority={req.priority} />
                    </div>
                    <p className="mt-0.5 text-sm text-[#66736E] dark:text-[#AFBDB6]">
                      {req.message}
                    </p>
                    <p className="mt-1 text-[11px] text-[#66736E]">
                      Requested {formatElapsed(req.createdAt)} ago
                    </p>
                  </div>
                  <RequestStatusBadge status={req.status} type="WAITER" />
                </div>

                <div className="flex gap-2">
                  {req.status === 'REQUESTED' && (
                    <button
                      type="button"
                      disabled={busyKey === `req-${req.id}`}
                      onClick={() => handleRequestStep(req.id, 'ACCEPTED')}
                      className="flex-1 rounded-xl bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] py-2.5 text-xs font-bold cursor-pointer"
                    >
                      Accept Call
                    </button>
                  )}
                  {req.status === 'ACCEPTED' && (
                    <button
                      type="button"
                      disabled={busyKey === `req-${req.id}`}
                      onClick={() => handleRequestStep(req.id, 'IN_PROGRESS')}
                      className="flex-1 rounded-xl bg-[#E8893A] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] py-2.5 text-xs font-bold cursor-pointer"
                    >
                      Visiting Table
                    </button>
                  )}
                  {(req.status === 'ACCEPTED' || req.status === 'IN_PROGRESS') && (
                    <button
                      type="button"
                      disabled={busyKey === `req-${req.id}`}
                      onClick={() => handleRequestStep(req.id, 'COMPLETED')}
                      className="flex-1 rounded-xl bg-emerald-600 text-white py-2.5 text-xs font-bold cursor-pointer"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Floor Tables */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
          Floor Tables ({snapshot.tables.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {snapshot.tables.map((table) => {
            const ord = activeOrders.find((o) => o.tableId === table.id);
            return (
              <div
                key={table.id}
                className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold">{table.tableNumber}</span>
                  <TableStatusBadge status={table.status} />
                </div>
                <div className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                  {table.guestCount > 0 ? `${table.guestCount} guests` : 'No guests'}
                  {ord ? ` · ${ord.orderNumber} (${ord.status})` : ''}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderTableId(table.id);
                      setOrderModalOpen(true);
                    }}
                    className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] py-2 text-xs font-semibold cursor-pointer"
                  >
                    + Order
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await createServiceRequestApi(restId, {
                        tableId: table.id,
                        requestType: 'CLEANING',
                        priority: 'NORMAL',
                        message: `Waiter requested cleaning for ${table.tableNumber}`,
                      });
                      onRefresh();
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" /> Clean
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await createServiceRequestApi(restId, {
                        tableId: table.id,
                        requestType: 'WAITER',
                        priority: 'HIGH',
                        message: `Assistance requested at ${table.tableNumber}`,
                      });
                      onRefresh();
                    }}
                    className="col-span-2 inline-flex items-center justify-center gap-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] py-1.5 text-[11px] font-medium cursor-pointer"
                  >
                    <HandHelping className="h-3 w-3" /> Request Assistance / Check Bill
                    {table.status === 'ORDER_IN_PROGRESS' && (
                      <span
                        onClick={async (e) => {
                          e.stopPropagation();
                          await updateTableStatusApi(restId, table.id, {
                            status: 'PAYMENT_PENDING',
                          });
                          onRefresh();
                        }}
                        className="ml-1 underline"
                      >
                        (Mark Payment Pending)
                      </span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {orderModalOpen && (
        <CreateOrderModal
          restaurantId={restId}
          currency={snapshot.restaurant.currency}
          taxRatePercent={snapshot.restaurant.taxRatePercent}
          tables={snapshot.tables}
          categories={snapshot.menuCategories}
          menuItems={snapshot.menuItems}
          defaultTableId={orderTableId}
          onClose={() => setOrderModalOpen(false)}
          onSuccess={onRefresh}
        />
      )}
    </div>
  );
}
