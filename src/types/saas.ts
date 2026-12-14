export type RoleCode = 'ADMIN' | 'RECEPTIONIST' | 'KITCHEN' | 'WAITER' | 'CLEANING';

export type TableStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'RESERVED'
  | 'ORDER_IN_PROGRESS'
  | 'PAYMENT_PENDING'
  | 'CLEANING_REQUIRED';

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'COMPLETED'
  | 'CANCELLED';

export type OrderPriority = 'NORMAL' | 'HIGH' | 'URGENT';

export type ServiceRequestType = 'WAITER' | 'CLEANING';
export type ServiceRequestStatus = 'REQUESTED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED';

export type PaymentMethod = 'CASH' | 'CARD' | 'UPI' | 'SPLIT';

export type DashboardSlug = 'admin' | 'receptionist' | 'kitchen' | 'waiter' | 'cleaning';

export interface RestaurantInfo {
  publicId: string;
  name: string;
  slug: string;
  cuisineType: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  currency: string;
  taxRatePercent: number;
  serviceChargePercent: number;
  openingHours: string;
  soundNotificationsEnabled: boolean;
}

export interface AuthSessionUser {
  id: number;
  username: string | null;
  email: string;
  fullName: string;
  role: RoleCode;
  staffCode: string;
  restaurantPublicId: string;
  restaurantName: string;
  authMethod: 'session' | 'firebase';
  isTestingMode: boolean;
}

export interface TableRecord {
  id: number;
  tableNumber: string;
  tableOrder: number;
  capacity: number;
  section: string;
  status: TableStatus;
  guestCount: number;
  customerName: string | null;
  customerPhone: string | null;
  assignedWaiterId: number | null;
  assignedWaiterName?: string | null;
  occupiedAt: string | null;
  updatedAt: string;
  activeOrderStatus?: OrderStatus | null;
  activeOrderNumber?: string | null;
  activeReservation?: {
    id: number;
    customerName: string;
    customerPhone: string;
    guestCount: number;
    reservedFor: string;
  } | null;
}

export interface MenuCategoryRecord {
  id: number;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItemRecord {
  id: number;
  categoryId: number;
  categoryName?: string;
  name: string;
  description: string;
  pricePaise: number;
  prepTimeMinutes: number;
  isVeg: boolean;
  isAvailable: boolean;
}

export interface OrderItemRecord {
  id: number;
  orderId: number;
  menuItemId: number | null;
  itemName: string;
  quantity: number;
  unitPricePaise: number;
  specialInstructions: string;
  status: OrderStatus;
  updatedAt: string;
}

export interface OrderRecord {
  id: number;
  tableId: number | null;
  tableNumber: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  subtotalPaise: number;
  taxPaise: number;
  discountPaise: number;
  totalPaise: number;
  status: OrderStatus;
  priority: OrderPriority;
  notes: string;
  acceptedAt: string | null;
  readyAt: string | null;
  servedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemRecord[];
}

export interface ReservationRecord {
  id: number;
  tableId: number | null;
  tableNumber: string;
  customerName: string;
  customerPhone: string;
  guestCount: number;
  reservedFor: string;
  status: 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED';
  notes: string;
  createdAt: string;
}

export interface ServiceRequestRecord {
  id: number;
  tableId: number;
  tableNumber: string;
  requestType: ServiceRequestType;
  status: ServiceRequestStatus;
  priority: OrderPriority;
  message: string;
  requestedByRole: string;
  assignedToUserId: number | null;
  assignedToName: string | null;
  acceptedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: number;
  targetRole: string;
  type: string;
  title: string;
  message: string;
  tableId: number | null;
  orderId: number | null;
  isRead: boolean;
  createdAt: string;
}

export interface StaffMemberRecord {
  memberId: number;
  userId: number;
  username: string | null;
  email: string;
  fullName: string;
  phone: string;
  roleCode: RoleCode;
  staffCode: string;
  shift: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface PaymentRecord {
  id: number;
  orderId: number;
  orderNumber: string;
  tableId: number | null;
  tableNumber: string;
  amountPaise: number;
  method: PaymentMethod;
  status: 'PENDING' | 'COMPLETED' | 'REFUNDED';
  paidAt: string;
}

export interface AuditLogRecord {
  id: number;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

export interface CustomerSummaryRecord {
  name: string;
  phone: string;
  visits: number;
  reservationsCount: number;
  totalSpentPaise: number;
  lastSeenAt: string;
}

export interface DashboardSnapshot {
  restaurant: RestaurantInfo;
  user: AuthSessionUser;
  tables: TableRecord[];
  orders: OrderRecord[];
  menuCategories: MenuCategoryRecord[];
  menuItems: MenuItemRecord[];
  reservations: ReservationRecord[];
  serviceRequests: ServiceRequestRecord[];
  notifications: NotificationRecord[];
  staff: StaffMemberRecord[];
  payments: PaymentRecord[];
  customers: CustomerSummaryRecord[];
  auditLogs: AuditLogRecord[];
}

export function roleToDashboardSlug(role: RoleCode): DashboardSlug {
  switch (role) {
    case 'ADMIN':
      return 'admin';
    case 'RECEPTIONIST':
      return 'receptionist';
    case 'KITCHEN':
      return 'kitchen';
    case 'WAITER':
      return 'waiter';
    case 'CLEANING':
      return 'cleaning';
  }
}

export function canAccessDashboard(role: RoleCode, dashboard: DashboardSlug): boolean {
  if (role === 'ADMIN') return true;
  return roleToDashboardSlug(role) === dashboard;
}

export function formatCurrencyPaise(paise: number, currency = 'INR'): string {
  const amount = paise / 100;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `₹${amount.toFixed(0)}`;
  }
}
