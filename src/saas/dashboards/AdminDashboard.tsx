import { FormEvent, useState } from 'react';
import {
  BarChart3,
  Bell,
  CalendarClock,
  ChefHat,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { ThemeMode } from '../../utils/theme';
import {
  formatCurrencyPaise,
  type DashboardSnapshot,
  type OrderRecord,
  type OrderStatus,
  type RoleCode,
} from '../../types/saas';
import {
  changeOwnPasswordApi,
  createMenuCategoryApi,
  createMenuItemApi,
  createStaffApi,
  markNotificationsReadApi,
  toggleMenuItemAvailabilityApi,
  updateOrderStatusApi,
  updateReservationStatusApi,
  updateSettingsApi,
  updateStaffApi,
} from '../apiClient';
import { OrderStatusBadge, TableStatusBadge } from '../components/StatusBadges';
import {
  CreateOrderModal,
  PaymentModal,
  ReservationModal,
} from '../components/WorkspaceModals';
import { ReceptionistDashboard } from './ReceptionistDashboard';
import { KitchenDashboard } from './KitchenDashboard';
import { WaiterDashboard } from './WaiterDashboard';
import { CleaningDashboard } from './CleaningDashboard';

export type AdminSectionId =
  | 'overview'
  | 'tables'
  | 'orders'
  | 'menu'
  | 'kitchen'
  | 'receptionist'
  | 'waiters'
  | 'cleaning'
  | 'staff'
  | 'reservations'
  | 'customers'
  | 'billing'
  | 'reports'
  | 'settings'
  | 'security';

const SIDEBAR_ITEMS: Array<{
  id: AdminSectionId | 'logout';
  label: string;
  Icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'tables', label: 'Tables', Icon: UtensilsCrossed },
  { id: 'orders', label: 'Orders', Icon: ClipboardList },
  { id: 'menu', label: 'Menu Management', Icon: Utensils },
  { id: 'kitchen', label: 'Kitchen', Icon: ChefHat },
  { id: 'receptionist', label: 'Receptionist', Icon: Bell },
  { id: 'waiters', label: 'Waiters', Icon: Users },
  { id: 'cleaning', label: 'Cleaning Staff', Icon: Sparkles },
  { id: 'staff', label: 'Staff Management', Icon: UserCog },
  { id: 'reservations', label: 'Reservations', Icon: CalendarClock },
  { id: 'customers', label: 'Customers', Icon: Users },
  { id: 'billing', label: 'Billing', Icon: CreditCard },
  { id: 'reports', label: 'Reports & Analytics', Icon: BarChart3 },
  { id: 'settings', label: 'Restaurant Settings', Icon: Settings },
  { id: 'security', label: 'Account & Security', Icon: ShieldCheck },
  { id: 'logout', label: 'Logout', Icon: LogOut },
];

export function AdminDashboard({
  snapshot,
  theme,
  onToggleTheme,
  realtimeConnected,
  onRefresh,
  onLogout,
  onOpenRoleRoute,
}: {
  snapshot: DashboardSnapshot;
  theme: ThemeMode;
  onToggleTheme: () => void;
  realtimeConnected: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  onOpenRoleRoute: (slug: 'admin' | 'receptionist' | 'kitchen' | 'waiter' | 'cleaning') => void;
}) {
  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState<OrderRecord | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Menu form state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [itemCatId, setItemCatId] = useState<string>(
    snapshot.menuCategories[0] ? String(snapshot.menuCategories[0].id) : '',
  );
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState('280');
  const [itemPrepMins, setItemPrepMins] = useState('15');
  const [itemVeg, setItemVeg] = useState(true);

  // Staff form state
  const [staffFullName, setStaffFullName] = useState('');
  const [staffUsername, setStaffUsername] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<RoleCode>('RECEPTIONIST');
  const [staffShift, setStaffShift] = useState('Day');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    name: snapshot.restaurant.name,
    cuisineType: snapshot.restaurant.cuisineType,
    address: snapshot.restaurant.address,
    city: snapshot.restaurant.city,
    phone: snapshot.restaurant.phone,
    email: snapshot.restaurant.email,
    taxRatePercent: snapshot.restaurant.taxRatePercent,
    serviceChargePercent: snapshot.restaurant.serviceChargePercent,
    openingHours: snapshot.restaurant.openingHours,
    soundNotificationsEnabled: snapshot.restaurant.soundNotificationsEnabled,
  });

  // Change password state
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  const restId = snapshot.restaurant.publicId;
  const currency = snapshot.restaurant.currency;

  const totalTables = snapshot.tables.length;
  const availableTables = snapshot.tables.filter((t) => t.status === 'AVAILABLE').length;
  const occupiedTables = snapshot.tables.filter((t) =>
    ['OCCUPIED', 'ORDER_IN_PROGRESS', 'PAYMENT_PENDING'].includes(t.status),
  ).length;
  const reservedTables = snapshot.tables.filter((t) => t.status === 'RESERVED').length;

  const activeOrdersCount = snapshot.orders.filter((o) =>
    ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'].includes(o.status),
  ).length;
  const pendingOrdersCount = snapshot.orders.filter((o) => o.status === 'PENDING').length;
  const completedOrdersCount = snapshot.orders.filter((o) => o.status === 'COMPLETED').length;

  const todayStr = new Date().toDateString();
  const todaysRevenuePaise = snapshot.payments
    .filter((p) => p.status === 'COMPLETED' && new Date(p.paidAt).toDateString() === todayStr)
    .reduce((sum, p) => sum + p.amountPaise, 0);

  const unreadCount = snapshot.notifications.filter((n) => !n.isRead).length;

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    await createMenuCategoryApi(restId, newCategoryName.trim());
    setNewCategoryName('');
    setFeedback('Menu category added.');
    onRefresh();
  };

  const handleAddMenuItem = async (e: FormEvent) => {
    e.preventDefault();
    await createMenuItemApi(restId, {
      categoryId: Number(itemCatId || snapshot.menuCategories[0]?.id),
      name: itemName.trim(),
      description: itemDesc.trim(),
      priceRupees: Number(itemPrice),
      prepTimeMinutes: Number(itemPrepMins),
      isVeg: itemVeg,
    });
    setItemName('');
    setItemDesc('');
    setFeedback('Menu dish added.');
    onRefresh();
  };

  const handleAddStaff = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await createStaffApi(restId, {
        username: staffUsername.trim(),
        password: staffPassword,
        fullName: staffFullName.trim(),
        email: staffEmail.trim(),
        phone: staffPhone.trim(),
        roleCode: staffRole,
        shift: staffShift,
      });
      setStaffFullName('');
      setStaffUsername('');
      setStaffPassword('');
      setStaffEmail('');
      setStaffPhone('');
      setFeedback(`Staff account "${staffUsername}" created for ${staffRole}.`);
      onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to create staff account.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    await updateSettingsApi(restId, settingsForm);
    setFeedback('Restaurant settings updated.');
    onRefresh();
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await changeOwnPasswordApi(restId, currPwd, newPwd);
      setCurrPwd('');
      setNewPwd('');
      setFeedback('Account password updated securely.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to change password.');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAF7F0] text-[#172322] dark:bg-[#0D1716] dark:text-[#F4F3EC]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 flex flex-col border-r border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-[#DDE4DE] dark:border-[#2A403B]">
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-[#66736E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0]/60 dark:bg-[#0D1716]/40">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
            Active Restaurant
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <span className="font-display text-sm font-bold truncate">
              {snapshot.restaurant.name}
            </span>
            <span className="font-mono text-[11px] font-bold rounded bg-[#0F4C45]/10 text-[#0F4C45] dark:bg-[#83CBB8]/15 dark:text-[#83CBB8] px-1.5 py-0.5">
              {restId}
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label="Admin Sidebar">
          {SIDEBAR_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  if (id === 'logout') {
                    onLogout();
                  } else {
                    setActiveSection(id);
                  }
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  id === 'logout'
                    ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 mt-2'
                    : isActive
                      ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] font-semibold shadow-xs'
                      : 'text-[#66736E] hover:bg-[#F1F4EF] hover:text-[#172322] dark:text-[#AFBDB6] dark:hover:bg-[#1B2D2A] dark:hover:text-[#F4F3EC]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF]/90 dark:bg-[#142220]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] p-2 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
                Owner / Admin Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Role Route Launcher */}
            <div className="hidden xl:flex items-center gap-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] p-1 text-[11px] font-semibold">
              {(
                [
                  { slug: 'receptionist', label: 'Reception' },
                  { slug: 'kitchen', label: 'KDS' },
                  { slug: 'waiter', label: 'Waiter' },
                  { slug: 'cleaning', label: 'Cleaning' },
                ] as const
              ).map((r) => (
                <button
                  key={r.slug}
                  type="button"
                  onClick={() => onOpenRoleRoute(r.slug)}
                  className="rounded-md px-2.5 py-1 text-[#66736E] hover:bg-[#FFFFFF] hover:text-[#0F4C45] dark:hover:bg-[#1B2D2A] dark:hover:text-[#83CBB8] cursor-pointer"
                >
                  {r.label}
                </button>
              ))}
            </div>

            <span
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#DDE4DE] dark:border-[#2A403B] px-2.5 py-1 text-[11px] font-medium"
              title="Real-time WebSocket synchronization"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  realtimeConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {realtimeConnected ? 'Live Sync' : 'Reconnecting'}
            </span>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#1B2D2A] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8893A] px-1 text-[10px] font-bold text-[#172322]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 shadow-xl z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                    <span className="font-display text-sm font-bold">Notifications</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await markNotificationsReadApi(restId);
                        onRefresh();
                      }}
                      className="text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8] cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-72 overflow-y-auto space-y-2">
                    {snapshot.notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#66736E]">
                        No notifications yet.
                      </p>
                    ) : (
                      snapshot.notifications.slice(0, 12).map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-xl p-2.5 text-xs border ${
                            n.isRead
                              ? 'border-[#DDE4DE]/60 dark:border-[#2A403B]/60 opacity-75'
                              : 'border-[#E8893A]/40 bg-[#E8893A]/5 dark:border-[#FFB45E]/30'
                          }`}
                        >
                          <div className="font-semibold">{n.title}</div>
                          <div className="text-[#66736E] dark:text-[#AFBDB6]">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#1B2D2A] text-xs font-bold cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {feedback && (
            <div className="flex items-center justify-between rounded-xl border border-[#0F4C45]/25 bg-[#0F4C45]/8 dark:border-[#83CBB8]/30 dark:bg-[#83CBB8]/10 px-4 py-2.5 text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8]">
              <span>{feedback}</span>
              <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight">
                    Operations Overview
                  </h1>
                  <p className="text-sm text-[#66736E] dark:text-[#AFBDB6]">
                    Real-time snapshot for {snapshot.restaurant.name} ({restId})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] px-4 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> New Order
                </button>
              </div>

              {/* 10 Overview KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Tables', value: totalTables },
                  { label: 'Available Tables', value: availableTables },
                  { label: 'Occupied Tables', value: occupiedTables },
                  { label: 'Reserved Tables', value: reservedTables },
                  { label: 'Active Orders', value: activeOrdersCount },
                  { label: 'Pending Orders', value: pendingOrdersCount },
                  { label: 'Completed Orders', value: completedOrdersCount },
                  {
                    label: "Today's Revenue",
                    value: formatCurrencyPaise(todaysRevenuePaise, currency),
                  },
                  { label: 'Total Staff', value: snapshot.staff.length },
                  { label: 'Customer Activity', value: snapshot.customers.length },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 shadow-xs"
                  >
                    <div className="text-xs font-medium text-[#66736E] dark:text-[#AFBDB6]">
                      {kpi.label}
                    </div>
                    <div className="mt-2 font-display text-2xl font-extrabold tabular-nums">
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Floor Status + Recent Orders */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-base font-bold">Live Table Floor</h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('tables')}
                      className="text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8] cursor-pointer"
                    >
                      Manage Floor →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {snapshot.tables.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] p-3 space-y-2"
                      >
                        <div className="font-display text-sm font-bold">{t.tableNumber}</div>
                        <TableStatusBadge status={t.status} />
                        <div className="text-[11px] text-[#66736E]">
                          {t.guestCount > 0 ? `${t.guestCount} guests` : `${t.capacity} seats`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-base font-bold">Recent Audit Stream</h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('security')}
                      className="text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8] cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {snapshot.auditLogs.slice(0, 8).map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-[#DDE4DE]/70 dark:border-[#2A403B]/70 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>{log.action}</span>
                          <span className="text-[10px] text-[#66736E]">{log.actorRole}</span>
                        </div>
                        <p className="mt-0.5 text-[#66736E] dark:text-[#AFBDB6]">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. TABLES & 6. RECEPTIONIST */}
          {(activeSection === 'tables' || activeSection === 'receptionist') && (
            <ReceptionistDashboard snapshot={snapshot} onRefresh={onRefresh} />
          )}

          {/* 3. ORDERS */}
          {activeSection === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold">Order Management</h1>
                  <p className="text-sm text-[#66736E] dark:text-[#AFBDB6]">
                    Centralized order lifecycle across Reception, Kitchen, Waiters &amp; Billing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E8893A] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] px-4 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Create Order
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'ALL',
                    'PENDING',
                    'ACCEPTED',
                    'PREPARING',
                    'READY',
                    'SERVED',
                    'COMPLETED',
                    'CANCELLED',
                  ] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      orderFilter === st
                        ? 'bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                        : 'bg-[#FFFFFF] dark:bg-[#142220] border border-[#DDE4DE] dark:border-[#2A403B]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {snapshot.orders
                  .filter((o) => orderFilter === 'ALL' || o.status === orderFilter)
                  .map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8]">
                            {order.tableNumber}
                          </span>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                          {order.items
                            .map((i) => `${i.quantity}× ${i.itemName}`)
                            .join(' · ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold tabular-nums mr-2">
                          {formatCurrencyPaise(order.totalPaise, currency)}
                        </span>
                        <select
                          value={order.status}
                          onChange={async (e) => {
                            await updateOrderStatusApi(
                              restId,
                              order.id,
                              e.target.value as OrderStatus,
                            );
                            onRefresh();
                          }}
                          className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-2.5 py-1.5 text-xs font-semibold"
                        >
                          {(
                            [
                              'PENDING',
                              'ACCEPTED',
                              'PREPARING',
                              'READY',
                              'SERVED',
                              'COMPLETED',
                              'CANCELLED',
                            ] as OrderStatus[]
                          ).map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        {!['COMPLETED', 'CANCELLED'].includes(order.status) && (
                          <button
                            type="button"
                            onClick={() => setPaymentOrder(order)}
                            className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Collect Payment
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                {snapshot.orders.length === 0 && (
                  <p className="py-10 text-center text-sm text-[#66736E]">
                    No orders placed yet. Create an order from a table or click Create Order.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 4. MENU MANAGEMENT */}
          {activeSection === 'menu' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold">Menu Management</h1>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 space-y-4">
                  <form
                    onSubmit={handleAddCategory}
                    className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 space-y-3"
                  >
                    <h2 className="font-display text-sm font-bold">Add Category</h2>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="e.g. Chef Specials"
                        className="flex-1 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-3.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </form>

                  <form
                    onSubmit={handleAddMenuItem}
                    className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 space-y-3"
                  >
                    <h2 className="font-display text-sm font-bold">Add Menu Dish</h2>
                    <select
                      value={itemCatId}
                      onChange={(e) => setItemCatId(e.target.value)}
                      className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                    >
                      {snapshot.menuCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="Dish name"
                      className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={itemDesc}
                      onChange={(e) => setItemDesc(e.target.value)}
                      placeholder="Short description"
                      className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        required
                        value={itemPrice}
                        onChange={(e) => setItemPrice(e.target.value)}
                        placeholder="Price (₹)"
                        className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                      />
                      <input
                        type="number"
                        min={1}
                        required
                        value={itemPrepMins}
                        onChange={(e) => setItemPrepMins(e.target.value)}
                        placeholder="Prep mins"
                        className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={itemVeg}
                        onChange={(e) => setItemVeg(e.target.checked)}
                      />
                      Vegetarian Dish
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-[#E8893A] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] py-2.5 text-xs font-bold cursor-pointer"
                    >
                      Save Dish to Menu
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                  {snapshot.menuItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-semibold text-[#66736E]">
                              {item.categoryName} · {item.isVeg ? 'Veg' : 'Non-Veg'}
                            </span>
                            <h3 className="font-display font-bold">{item.name}</h3>
                          </div>
                          <span className="font-display font-bold tabular-nums">
                            {formatCurrencyPaise(item.pricePaise, currency)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#DDE4DE]/70 dark:border-[#2A403B]/70 text-xs">
                        <span className="text-[#66736E]">{item.prepTimeMinutes}m prep</span>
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
                          className={`rounded-lg px-2.5 py-1 font-semibold cursor-pointer ${
                            item.isAvailable
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                          }`}
                        >
                          {item.isAvailable ? 'Available' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. KITCHEN */}
          {activeSection === 'kitchen' && (
            <KitchenDashboard snapshot={snapshot} onRefresh={onRefresh} />
          )}

          {/* 7. WAITERS */}
          {activeSection === 'waiters' && (
            <WaiterDashboard snapshot={snapshot} onRefresh={onRefresh} />
          )}

          {/* 8. CLEANING STAFF */}
          {activeSection === 'cleaning' && (
            <CleaningDashboard snapshot={snapshot} onRefresh={onRefresh} />
          )}

          {/* 9. STAFF MANAGEMENT */}
          {activeSection === 'staff' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold">Staff &amp; Role Management</h1>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleAddStaff}
                  className="lg:col-span-4 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 space-y-3 h-fit"
                >
                  <h2 className="font-display text-base font-bold">Add Staff Account</h2>
                  <input
                    type="text"
                    required
                    value={staffFullName}
                    onChange={(e) => setStaffFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={staffUsername}
                      onChange={(e) => setStaffUsername(e.target.value)}
                      placeholder="Username"
                      className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="Password (6+)"
                      className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    placeholder="Phone"
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={staffRole}
                      onChange={(e) => setStaffRole(e.target.value as RoleCode)}
                      className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-2.5 py-2 text-sm"
                    >
                      <option value="RECEPTIONIST">Receptionist</option>
                      <option value="KITCHEN">Kitchen Staff</option>
                      <option value="WAITER">Waiter</option>
                      <option value="CLEANING">Cleaning Staff</option>
                      <option value="ADMIN">Owner / Admin</option>
                    </select>
                    <input
                      type="text"
                      value={staffShift}
                      onChange={(e) => setStaffShift(e.target.value)}
                      placeholder="Shift (Day/Evening)"
                      className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Create Staff Member
                  </button>
                </form>

                <div className="lg:col-span-8 space-y-3">
                  {snapshot.staff.map((member) => (
                    <div
                      key={member.memberId}
                      className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold">{member.fullName}</span>
                          <span className="font-mono text-[11px] rounded bg-[#F1F4EF] dark:bg-[#1B2D2A] px-2 py-0.5">
                            {member.staffCode}
                          </span>
                          <span className="text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8]">
                            {member.roleCode}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#66736E] dark:text-[#AFBDB6]">
                          Username: {member.username || 'Password Auth'} · {member.email} · Shift:{' '}
                          {member.shift}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={member.roleCode}
                          onChange={async (e) => {
                            await updateStaffApi(restId, member.memberId, {
                              roleCode: e.target.value as RoleCode,
                            });
                            onRefresh();
                          }}
                          className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-2 py-1.5 text-xs"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="RECEPTIONIST">RECEPTIONIST</option>
                          <option value="KITCHEN">KITCHEN</option>
                          <option value="WAITER">WAITER</option>
                          <option value="CLEANING">CLEANING</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateStaffApi(restId, member.memberId, {
                              isActive: !member.isActive,
                            });
                            onRefresh();
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                            member.isActive
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                          }`}
                        >
                          {member.isActive ? 'Active' : 'Suspended'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 10. RESERVATIONS */}
          {activeSection === 'reservations' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold">Reservations</h1>
                <button
                  type="button"
                  onClick={() => setReserveModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E8893A] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] px-4 py-2 text-sm font-semibold cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> New Reservation
                </button>
              </div>
              <div className="space-y-3">
                {snapshot.reservations.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#66736E]">
                    No reservations recorded yet.
                  </p>
                ) : (
                  snapshot.reservations.map((res) => (
                    <div
                      key={res.id}
                      className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-display font-bold">
                          {res.customerName} · {res.guestCount} guests ({res.tableNumber})
                        </div>
                        <div className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                          {new Date(res.reservedFor).toLocaleString()} · {res.customerPhone}{' '}
                          {res.notes ? `· ${res.notes}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#F1F4EF] dark:bg-[#1B2D2A] px-2.5 py-1 text-xs font-bold">
                          {res.status}
                        </span>
                        {res.status === 'CONFIRMED' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await updateReservationStatusApi(restId, res.id, 'CANCELLED');
                              onRefresh();
                            }}
                            className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 py-1 text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 11. CUSTOMERS */}
          {activeSection === 'customers' && (
            <div className="space-y-5">
              <h1 className="font-display text-2xl font-bold">Customer Directory</h1>
              {snapshot.customers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DDE4DE] dark:border-[#2A403B] p-10 text-center text-sm text-[#66736E]">
                  Customer profiles populate automatically as guests dine or reserve tables.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {snapshot.customers.map((c, idx) => (
                    <div
                      key={`${c.phone}-${idx}`}
                      className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 space-y-2"
                    >
                      <div className="font-display font-bold">{c.name}</div>
                      <div className="text-xs text-[#66736E]">{c.phone}</div>
                      <div className="pt-2 border-t border-[#DDE4DE]/60 dark:border-[#2A403B]/60 flex justify-between text-xs">
                        <span>
                          {c.visits} orders · {c.reservationsCount} reservations
                        </span>
                        <span className="font-bold tabular-nums">
                          {formatCurrencyPaise(c.totalSpentPaise, currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 12. BILLING */}
          {activeSection === 'billing' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold">Billing &amp; Payments</h1>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 space-y-3">
                  <h2 className="font-display text-base font-bold flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-[#E8893A]" /> Pending Bills
                  </h2>
                  {snapshot.orders
                    .filter((o) => !['COMPLETED', 'CANCELLED'].includes(o.status))
                    .map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold">
                            {order.orderNumber} · {order.tableNumber}
                          </div>
                          <div className="text-[#66736E]">{order.status}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-display font-bold tabular-nums">
                            {formatCurrencyPaise(order.totalPaise, currency)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPaymentOrder(order)}
                            className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-3 py-1.5 font-semibold cursor-pointer"
                          >
                            Collect
                          </button>
                        </div>
                      </div>
                    ))}
                  {snapshot.orders.filter(
                    (o) => !['COMPLETED', 'CANCELLED'].includes(o.status),
                  ).length === 0 && (
                    <p className="py-6 text-center text-xs text-[#66736E]">
                      No pending bills at the moment.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 space-y-3">
                  <h2 className="font-display text-base font-bold">Completed Payments</h2>
                  {snapshot.payments.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#66736E]">
                      No completed payments yet.
                    </p>
                  ) : (
                    snapshot.payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold">
                            {p.orderNumber} ({p.tableNumber})
                          </div>
                          <div className="text-[#66736E]">
                            {p.method} · {new Date(p.paidAt).toLocaleString()}
                          </div>
                        </div>
                        <span className="font-display font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                          {formatCurrencyPaise(p.amountPaise, currency)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 13. REPORTS & ANALYTICS */}
          {activeSection === 'reports' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold">Reports &amp; Analytics</h1>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5">
                  <div className="text-xs text-[#66736E]">Total Gross Revenue</div>
                  <div className="mt-2 font-display text-2xl font-extrabold tabular-nums">
                    {formatCurrencyPaise(
                      snapshot.payments.reduce((s, p) => s + p.amountPaise, 0),
                      currency,
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5">
                  <div className="text-xs text-[#66736E]">Average Ticket Value</div>
                  <div className="mt-2 font-display text-2xl font-extrabold tabular-nums">
                    {snapshot.payments.length > 0
                      ? formatCurrencyPaise(
                          Math.round(
                            snapshot.payments.reduce((s, p) => s + p.amountPaise, 0) /
                              snapshot.payments.length,
                          ),
                          currency,
                        )
                      : formatCurrencyPaise(0, currency)}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5">
                  <div className="text-xs text-[#66736E]">Total Service Requests</div>
                  <div className="mt-2 font-display text-2xl font-extrabold tabular-nums">
                    {snapshot.serviceRequests.length}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 space-y-3">
                <h2 className="font-display text-base font-bold">Revenue by Payment Method</h2>
                {(['UPI', 'CARD', 'CASH', 'SPLIT'] as const).map((method) => {
                  const total = snapshot.payments
                    .filter((p) => p.method === method)
                    .reduce((s, p) => s + p.amountPaise, 0);
                  return (
                    <div key={method} className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{method}</span>
                      <span className="tabular-nums font-bold">
                        {formatCurrencyPaise(total, currency)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 14. RESTAURANT SETTINGS */}
          {activeSection === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-2xl rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 space-y-4"
            >
              <h1 className="font-display text-2xl font-bold">Restaurant Settings</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Restaurant Name</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.name}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, name: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Cuisine Type</label>
                  <input
                    type="text"
                    value={settingsForm.cuisineType}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, cuisineType: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    type="text"
                    value={settingsForm.city}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, city: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Opening Hours</label>
                  <input
                    type="text"
                    value={settingsForm.openingHours}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, openingHours: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">GST / Tax Rate (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={settingsForm.taxRatePercent}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        taxRatePercent: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Service Charge (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={settingsForm.serviceChargePercent}
                    onChange={(e) =>
                      setSettingsForm((s) => ({
                        ...s,
                        serviceChargePercent: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsForm.soundNotificationsEnabled}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      soundNotificationsEnabled: e.target.checked,
                    }))
                  }
                />
                <span>Enable audio alert chimes for new orders &amp; service calls</span>
              </label>

              <button
                type="submit"
                className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Save Settings
              </button>
            </form>
          )}

          {/* 15. ACCOUNT & SECURITY */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold">Account &amp; Security</h1>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#0F4C45] dark:text-[#83CBB8]" />
                    <h2 className="font-display text-base font-bold">Session &amp; Tenant Guard</h2>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div>
                      <span className="text-[#66736E]">Signed in as:</span>{' '}
                      <span className="font-bold">{snapshot.user.fullName}</span> (
                      {snapshot.user.role})
                    </div>
                    <div>
                      <span className="text-[#66736E]">Public Restaurant ID:</span>{' '}
                      <span className="font-mono font-bold">{restId}</span>
                    </div>
                    <div>
                      <span className="text-[#66736E]">Database Isolation:</span>{' '}
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        PostgreSQL Row Level Security + Tenant Context Active
                      </span>
                    </div>
                  </div>

                  {snapshot.user.authMethod === 'session' && (
                    <form
                      onSubmit={handleChangePassword}
                      className="pt-3 border-t border-[#DDE4DE] dark:border-[#2A403B] space-y-2.5"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#66736E]">
                        Update Password
                      </h3>
                      <input
                        type="password"
                        required
                        value={currPwd}
                        onChange={(e) => setCurrPwd(e.target.value)}
                        placeholder="Current password"
                        className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        placeholder="New password (min 6 characters)"
                        className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-4 py-2 text-xs font-semibold cursor-pointer"
                      >
                        Change Password
                      </button>
                    </form>
                  )}
                </div>

                <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-5 space-y-3">
                  <h2 className="font-display text-base font-bold">Security Audit Logs</h2>
                  <div className="max-h-80 overflow-y-auto space-y-2">
                    {snapshot.auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] p-2.5 text-xs"
                      >
                        <div className="flex justify-between font-semibold">
                          <span>{log.action}</span>
                          <span className="text-[10px] text-[#66736E]">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-[#66736E] dark:text-[#AFBDB6]">
                          {log.actorName} ({log.actorRole}) · {log.details}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {orderModalOpen && (
        <CreateOrderModal
          restaurantId={restId}
          currency={currency}
          taxRatePercent={snapshot.restaurant.taxRatePercent}
          tables={snapshot.tables}
          categories={snapshot.menuCategories}
          menuItems={snapshot.menuItems}
          onClose={() => setOrderModalOpen(false)}
          onSuccess={onRefresh}
        />
      )}

      {reserveModalOpen && (
        <ReservationModal
          restaurantId={restId}
          tables={snapshot.tables}
          onClose={() => setReserveModalOpen(false)}
          onSuccess={onRefresh}
        />
      )}

      {paymentOrder && (
        <PaymentModal
          restaurantId={restId}
          order={paymentOrder}
          currency={currency}
          onClose={() => setPaymentOrder(null)}
          onSuccess={onRefresh}
        />
      )}
    </div>
  );
}
