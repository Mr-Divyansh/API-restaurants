import { getOptionalFirebaseIdToken } from '../lib/firebase';
import type {
  AuthSessionUser,
  DashboardSnapshot,
  OrderPriority,
  OrderStatus,
  PaymentMethod,
  RoleCode,
  ServiceRequestStatus,
  ServiceRequestType,
  TableStatus,
} from '../types/saas';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export interface RestaurantPublicMeta {
  publicId: string;
  name: string;
  cuisineType: string;
  city: string;
  openingHours: string;
  testingMode: boolean;
}

let sessionExpiredHandler: (() => void) | null = null;

export function setOnSessionExpiredHandler(fn: (() => void) | null): void {
  sessionExpiredHandler = fn;
}

async function requestJson<T>(
  url: string,
  init: RequestInit = {},
  options: { skipSessionExpiredHook?: boolean } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');

  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Attach Firebase ID token if a Google session is active and no explicit auth header was provided
  if (!headers.has('Authorization')) {
    try {
      const idToken = await getOptionalFirebaseIdToken();
      if (idToken) {
        headers.set('Authorization', `Bearer ${idToken}`);
      }
    } catch {
      // Fall back to HTTP-only session cookie
    }
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    if (res.status === 401 && !options.skipSessionExpiredHook && sessionExpiredHandler) {
      sessionExpiredHandler();
    }
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export function fetchRestaurantMeta(restaurantId: string) {
  return requestJson<RestaurantPublicMeta>(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/meta`,
    { method: 'GET' },
    { skipSessionExpiredHook: true },
  );
}

export function loginWithCredentials(params: {
  restaurantId: string;
  username: string;
  password: string;
  rememberMe: boolean;
}) {
  return requestJson<{ user: AuthSessionUser }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    { skipSessionExpiredHook: true },
  );
}

export function logoutSession() {
  return requestJson<{ ok: boolean }>(
    '/api/auth/logout',
    { method: 'POST' },
    { skipSessionExpiredHook: true },
  );
}

export function requestPasswordReset(params: {
  restaurantId: string;
  identifier: string;
}) {
  return requestJson<{ message: string }>(
    '/api/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    { skipSessionExpiredHook: true },
  );
}

export function provisionRestaurantTenant(params: {
  name: string;
  cuisineType: string;
  city: string;
}) {
  return requestJson<{ publicId: string; name: string }>(
    '/api/restaurants/provision',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    { skipSessionExpiredHook: true },
  );
}

export function fetchDashboardSnapshot(
  restaurantId: string,
  skipSessionExpiredHook = false,
) {
  return requestJson<DashboardSnapshot>(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/snapshot`,
    { method: 'GET' },
    { skipSessionExpiredHook },
  );
}

export function seatTableApi(
  restaurantId: string,
  tableId: number,
  body: {
    guestCount: number;
    customerName?: string;
    customerPhone?: string;
    assignedWaiterId?: number | null;
    reservationId?: number;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/tables/${tableId}/seat`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function updateTableStatusApi(
  restaurantId: string,
  tableId: number,
  body: {
    status: TableStatus;
    assignedWaiterId?: number | null;
    customerName?: string | null;
    customerPhone?: string | null;
    guestCount?: number;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/tables/${tableId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    },
  );
}

export function fetchTableHistoryApi(restaurantId: string, tableId: number) {
  return requestJson<{
    tableNumber: string;
    orders: Array<{
      id: number;
      orderNumber: string;
      status: string;
      totalPaise: number;
      createdAt: string;
    }>;
    reservations: Array<{
      id: number;
      customerName: string;
      guestCount: number;
      status: string;
      reservedFor: string;
    }>;
    serviceRequests: Array<{
      id: number;
      requestType: string;
      status: string;
      message: string;
      createdAt: string;
    }>;
  }>(`/api/restaurants/${encodeURIComponent(restaurantId)}/tables/${tableId}/history`);
}

export function createOrderApi(
  restaurantId: string,
  body: {
    tableId: number | null;
    idempotencyKey: string;
    customerName?: string;
    customerPhone?: string;
    priority?: OrderPriority;
    discountPaise?: number;
    notes?: string;
    items: Array<{
      menuItemId: number;
      quantity: number;
      specialInstructions?: string;
    }>;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/orders`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function updateOrderStatusApi(
  restaurantId: string,
  orderId: number,
  status: OrderStatus,
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/orders/${orderId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
  );
}

export function updateOrderItemStatusApi(
  restaurantId: string,
  orderId: number,
  itemId: number,
  status: OrderStatus,
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/orders/${orderId}/items/${itemId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
  );
}

export function createReservationApi(
  restaurantId: string,
  body: {
    tableId: number | null;
    customerName: string;
    customerPhone: string;
    guestCount: number;
    reservedFor: string;
    notes?: string;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/reservations`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function updateReservationStatusApi(
  restaurantId: string,
  reservationId: number,
  status: 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED',
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/reservations/${reservationId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
  );
}

export function createServiceRequestApi(
  restaurantId: string,
  body: {
    tableId: number;
    requestType: ServiceRequestType;
    priority?: OrderPriority;
    message?: string;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/service-requests`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function updateServiceRequestStatusApi(
  restaurantId: string,
  requestId: number,
  status: ServiceRequestStatus,
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/service-requests/${requestId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
  );
}

export function payOrderApi(
  restaurantId: string,
  orderId: number,
  method: PaymentMethod,
  markTableCleaningRequired = true,
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/orders/${orderId}/pay`,
    {
      method: 'POST',
      body: JSON.stringify({ method, markTableCleaningRequired }),
    },
  );
}

export function createMenuCategoryApi(restaurantId: string, name: string) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/menu/categories`,
    {
      method: 'POST',
      body: JSON.stringify({ name }),
    },
  );
}

export function createMenuItemApi(
  restaurantId: string,
  body: {
    categoryId: number;
    name: string;
    description: string;
    priceRupees: number;
    prepTimeMinutes: number;
    isVeg: boolean;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/menu/items`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function toggleMenuItemAvailabilityApi(
  restaurantId: string,
  itemId: number,
  isAvailable: boolean,
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/menu/items/${itemId}/availability`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isAvailable }),
    },
  );
}

export function createStaffApi(
  restaurantId: string,
  body: {
    username: string;
    password: string;
    fullName: string;
    email: string;
    phone: string;
    roleCode: RoleCode;
    shift: string;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/staff`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}

export function updateStaffApi(
  restaurantId: string,
  memberId: number,
  body: {
    roleCode?: RoleCode;
    shift?: string;
    isActive?: boolean;
    newPassword?: string;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/staff/${memberId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    },
  );
}

export function updateSettingsApi(
  restaurantId: string,
  body: {
    name?: string;
    cuisineType?: string;
    address?: string;
    city?: string;
    phone?: string;
    email?: string;
    taxRatePercent?: number;
    serviceChargePercent?: number;
    openingHours?: string;
    soundNotificationsEnabled?: boolean;
  },
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/settings`,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    },
  );
}

export function changeOwnPasswordApi(
  restaurantId: string,
  currentPassword: string,
  newPassword: string,
) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/account/change-password`,
    {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    },
  );
}

export function markNotificationsReadApi(restaurantId: string) {
  return requestJson(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/notifications/read`,
    { method: 'POST' },
  );
}
