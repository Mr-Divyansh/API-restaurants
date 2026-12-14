import { and, desc, eq, inArray } from 'drizzle-orm';
import { db, withTenantContext } from './index.ts';
import {
  auditLogs,
  menuCategories,
  menuItems,
  notifications,
  orderItems,
  orders,
  payments,
  reservations,
  restaurantMembers,
  restaurants,
  roles,
  serviceRequests,
  tables,
  users,
} from './schema.ts';
import type { AuthenticatedContext } from '../middleware/auth.ts';
import { toSessionUserDto } from '../middleware/auth.ts';
import { hashPassword } from '../utils/security.ts';
import type {
  CustomerSummaryRecord,
  DashboardSnapshot,
  OrderPriority,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  RoleCode,
  ServiceRequestStatus,
  ServiceRequestType,
  TableRecord,
  TableStatus,
} from '../types/saas.ts';

function sanitizeDbError(err: unknown, context: string): Error {
  console.error(`[DB] ${context}:`, err);
  return new Error('Database operation failed. Please try again.', { cause: err });
}

export function sortTablesForOperations(rows: TableRecord[]): TableRecord[] {
  const rank = (status: TableStatus): number => {
    switch (status) {
      case 'OCCUPIED':
      case 'ORDER_IN_PROGRESS':
      case 'PAYMENT_PENDING':
        return 1;
      case 'RESERVED':
        return 2;
      case 'CLEANING_REQUIRED':
        return 3;
      case 'AVAILABLE':
      default:
        return 4;
    }
  };
  return [...rows].sort((a, b) => {
    const rDiff = rank(a.status) - rank(b.status);
    if (rDiff !== 0) return rDiff;
    return a.tableOrder - b.tableOrder;
  });
}

export async function getDashboardSnapshot(
  auth: AuthenticatedContext,
): Promise<DashboardSnapshot> {
  try {
    const restRows = await db
      .select()
      .from(restaurants)
      .where(eq(restaurants.id, auth.restaurantId))
      .limit(1);
    const rest = restRows[0];
    if (!rest) {
      throw new Error('Restaurant not found');
    }

    const staffRows = await db
      .select({
        memberId: restaurantMembers.id,
        userId: users.id,
        username: users.username,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        roleCode: restaurantMembers.roleCode,
        staffCode: restaurantMembers.staffCode,
        shift: restaurantMembers.shift,
        isActive: restaurantMembers.isActive,
        lastLoginAt: users.lastLoginAt,
        createdAt: restaurantMembers.createdAt,
      })
      .from(restaurantMembers)
      .innerJoin(users, eq(restaurantMembers.userId, users.id))
      .where(eq(restaurantMembers.restaurantId, auth.restaurantId))
      .orderBy(restaurantMembers.id);

    const staffNameMap = new Map(staffRows.map((s) => [s.userId, s.fullName]));

    const [
      tableRows,
      categoryRows,
      itemRows,
      orderRows,
      orderItemRows,
      reservationRows,
      requestRows,
      notifRows,
      paymentRows,
      logRows,
    ] = await Promise.all([
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(tables)
          .where(eq(tables.restaurantId, auth.restaurantId))
          .orderBy(tables.tableOrder),
      ),
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(menuCategories)
          .where(eq(menuCategories.restaurantId, auth.restaurantId))
          .orderBy(menuCategories.sortOrder),
      ),
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(menuItems)
          .where(eq(menuItems.restaurantId, auth.restaurantId))
          .orderBy(menuItems.id),
      ),
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(orders)
          .where(eq(orders.restaurantId, auth.restaurantId))
          .orderBy(desc(orders.createdAt)),
      ),
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(orderItems)
          .where(eq(orderItems.restaurantId, auth.restaurantId))
          .orderBy(orderItems.id),
      ),
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(reservations)
          .where(eq(reservations.restaurantId, auth.restaurantId))
          .orderBy(desc(reservations.reservedFor)),
      ),
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(serviceRequests)
          .where(eq(serviceRequests.restaurantId, auth.restaurantId))
          .orderBy(desc(serviceRequests.createdAt)),
      ),
      withTenantContext(auth.restaurantId, (tx) =>
        tx
          .select()
          .from(notifications)
          .where(eq(notifications.restaurantId, auth.restaurantId))
          .orderBy(desc(notifications.createdAt))
          .limit(60),
      ),
      auth.role === 'ADMIN' || auth.role === 'RECEPTIONIST'
        ? withTenantContext(auth.restaurantId, (tx) =>
            tx
              .select()
              .from(payments)
              .where(eq(payments.restaurantId, auth.restaurantId))
              .orderBy(desc(payments.paidAt)),
          )
        : Promise.resolve([]),
      auth.role === 'ADMIN'
        ? withTenantContext(auth.restaurantId, (tx) =>
            tx
              .select()
              .from(auditLogs)
              .where(eq(auditLogs.restaurantId, auth.restaurantId))
              .orderBy(desc(auditLogs.createdAt))
              .limit(80),
          )
        : Promise.resolve([]),
    ]);

    const tableNumberMap = new Map(
      tableRows.map((t) => [t.id, t.tableNumber]),
    );
    const catNameMap = new Map(
      categoryRows.map((c) => [c.id, c.name]),
    );

    const itemsByOrder = new Map<number, typeof orderItemRows>();
    for (const oi of orderItemRows) {
      const list = itemsByOrder.get(oi.orderId) || [];
      list.push(oi);
      itemsByOrder.set(oi.orderId, list);
    }

    const mappedOrders: OrderRecord[] =
      auth.role === 'CLEANING'
        ? []
        : orderRows.map((o) => ({
            id: o.id,
            tableId: o.tableId,
            tableNumber: o.tableId ? tableNumberMap.get(o.tableId) || 'Takeaway' : 'Takeaway',
            orderNumber: o.orderNumber,
            customerName: auth.role === 'KITCHEN' ? '' : o.customerName,
            customerPhone: auth.role === 'KITCHEN' ? '' : o.customerPhone,
            subtotalPaise: auth.role === 'KITCHEN' ? 0 : o.subtotalPaise,
            taxPaise: auth.role === 'KITCHEN' ? 0 : o.taxPaise,
            discountPaise: auth.role === 'KITCHEN' ? 0 : o.discountPaise,
            totalPaise: auth.role === 'KITCHEN' ? 0 : o.totalPaise,
            status: o.status as OrderStatus,
            priority: o.priority as OrderPriority,
            notes: o.notes,
            acceptedAt: o.acceptedAt ? o.acceptedAt.toISOString() : null,
            readyAt: o.readyAt ? o.readyAt.toISOString() : null,
            servedAt: o.servedAt ? o.servedAt.toISOString() : null,
            completedAt: o.completedAt ? o.completedAt.toISOString() : null,
            createdAt: o.createdAt.toISOString(),
            updatedAt: o.updatedAt.toISOString(),
            items: (itemsByOrder.get(o.id) || []).map((item) => ({
              id: item.id,
              orderId: item.orderId,
              menuItemId: item.menuItemId,
              itemName: item.itemName,
              quantity: item.quantity,
              unitPricePaise: auth.role === 'KITCHEN' ? 0 : item.unitPricePaise,
              specialInstructions: item.specialInstructions,
              status: item.status as OrderStatus,
              updatedAt: item.updatedAt.toISOString(),
            })),
          }));

    const activeOrderByTable = new Map<number, OrderRecord>();
    for (const o of mappedOrders) {
      if (
        o.tableId &&
        !['COMPLETED', 'CANCELLED'].includes(o.status) &&
        !activeOrderByTable.has(o.tableId)
      ) {
        activeOrderByTable.set(o.tableId, o);
      }
    }

    const activeResByTable = new Map<number, (typeof reservationRows)[0]>();
    for (const r of reservationRows) {
      if (r.tableId && r.status === 'CONFIRMED' && !activeResByTable.has(r.tableId)) {
        activeResByTable.set(r.tableId, r);
      }
    }

    const mappedTables: TableRecord[] = sortTablesForOperations(
      tableRows.map((t) => {
        const activeOrd = activeOrderByTable.get(t.id);
        const activeRes = activeResByTable.get(t.id);
        return {
          id: t.id,
          tableNumber: t.tableNumber,
          tableOrder: t.tableOrder,
          capacity: t.capacity,
          section: t.section,
          status: t.status as TableStatus,
          guestCount: t.guestCount,
          customerName: auth.role === 'CLEANING' ? null : t.customerName,
          customerPhone: auth.role === 'CLEANING' ? null : t.customerPhone,
          assignedWaiterId: t.assignedWaiterId,
          assignedWaiterName: t.assignedWaiterId
            ? staffNameMap.get(t.assignedWaiterId) || null
            : null,
          occupiedAt: t.occupiedAt ? t.occupiedAt.toISOString() : null,
          updatedAt: t.updatedAt.toISOString(),
          activeOrderStatus: activeOrd ? activeOrd.status : null,
          activeOrderNumber: activeOrd ? activeOrd.orderNumber : null,
          activeReservation:
            activeRes && auth.role !== 'CLEANING'
              ? {
                  id: activeRes.id,
                  customerName: activeRes.customerName,
                  customerPhone: activeRes.customerPhone,
                  guestCount: activeRes.guestCount,
                  reservedFor: activeRes.reservedFor.toISOString(),
                }
              : null,
        };
      }),
    );

    const mappedRequests = requestRows
      .filter((sr) => {
        if (auth.role === 'CLEANING') return sr.requestType === 'CLEANING';
        if (auth.role === 'WAITER') return sr.requestType === 'WAITER';
        if (auth.role === 'KITCHEN') return false;
        return true;
      })
      .map((sr) => ({
        id: sr.id,
        tableId: sr.tableId,
        tableNumber: tableNumberMap.get(sr.tableId) || 'Table',
        requestType: sr.requestType as ServiceRequestType,
        status: sr.status as ServiceRequestStatus,
        priority: sr.priority as OrderPriority,
        message: sr.message,
        requestedByRole: sr.requestedByRole,
        assignedToUserId: sr.assignedToUserId,
        assignedToName: sr.assignedToUserId
          ? staffNameMap.get(sr.assignedToUserId) || null
          : null,
        acceptedAt: sr.acceptedAt ? sr.acceptedAt.toISOString() : null,
        completedAt: sr.completedAt ? sr.completedAt.toISOString() : null,
        createdAt: sr.createdAt.toISOString(),
        updatedAt: sr.updatedAt.toISOString(),
      }));

    const mappedNotifs = notifRows
      .filter((n) => {
        if (auth.role === 'ADMIN') return true;
        if (auth.role === 'CLEANING') {
          return n.targetRole === 'CLEANING' && n.type !== 'PAYMENT_COMPLETED';
        }
        return n.targetRole === auth.role || n.targetRole === 'ALL';
      })
      .map((n) => ({
        id: n.id,
        targetRole: n.targetRole,
        type: n.type,
        title: n.title,
        message: n.message,
        tableId: n.tableId,
        orderId: n.orderId,
        isRead: n.isRead,
        createdAt: n.createdAt.toISOString(),
      }));

    const orderNumMap = new Map(
      orderRows.map((o) => [o.id, o.orderNumber]),
    );

    // Aggregate customer activity from orders and reservations (restricted from Cleaning/Kitchen)
    const customersMap = new Map<string, CustomerSummaryRecord>();
    if (auth.role === 'ADMIN' || auth.role === 'RECEPTIONIST') {
      for (const o of orderRows) {
        if (!o.customerName && !o.customerPhone) continue;
        const key = `${o.customerPhone || o.customerName}`.toLowerCase();
        const existing = customersMap.get(key) || {
          name: o.customerName || 'Guest',
          phone: o.customerPhone || '—',
          visits: 0,
          reservationsCount: 0,
          totalSpentPaise: 0,
          lastSeenAt: o.createdAt.toISOString(),
        };
        existing.visits += 1;
        if (o.status === 'COMPLETED') {
          existing.totalSpentPaise += o.totalPaise;
        }
        if (o.createdAt.toISOString() > existing.lastSeenAt) {
          existing.lastSeenAt = o.createdAt.toISOString();
        }
        customersMap.set(key, existing);
      }
      for (const r of reservationRows) {
        const key = `${r.customerPhone || r.customerName}`.toLowerCase();
        const existing = customersMap.get(key) || {
          name: r.customerName,
          phone: r.customerPhone,
          visits: 0,
          reservationsCount: 0,
          totalSpentPaise: 0,
          lastSeenAt: r.createdAt.toISOString(),
        };
        existing.reservationsCount += 1;
        customersMap.set(key, existing);
      }
    }

    return {
      restaurant: {
        publicId: rest.publicId,
        name: rest.name,
        slug: rest.slug,
        cuisineType: rest.cuisineType,
        address: rest.address,
        city: rest.city,
        phone: rest.phone,
        email: rest.email,
        currency: rest.currency,
        taxRatePercent: rest.taxRatePercent,
        serviceChargePercent: rest.serviceChargePercent,
        openingHours: rest.openingHours,
        soundNotificationsEnabled: rest.soundNotificationsEnabled,
      },
      user: toSessionUserDto(auth),
      tables: mappedTables,
      orders: mappedOrders,
      menuCategories:
        auth.role === 'CLEANING'
          ? []
          : categoryRows.map((c) => ({
              id: c.id,
              name: c.name,
              sortOrder: c.sortOrder,
              isActive: c.isActive,
            })),
      menuItems:
        auth.role === 'CLEANING'
          ? []
          : itemRows.map((m) => ({
              id: m.id,
              categoryId: m.categoryId,
              categoryName: catNameMap.get(m.categoryId) || 'Menu',
              name: m.name,
              description: m.description,
              pricePaise: m.pricePaise,
              prepTimeMinutes: m.prepTimeMinutes,
              isVeg: m.isVeg,
              isAvailable: m.isAvailable,
            })),
      reservations:
        auth.role === 'ADMIN' || auth.role === 'RECEPTIONIST'
          ? reservationRows.map((r) => ({
              id: r.id,
              tableId: r.tableId,
              tableNumber: r.tableId ? tableNumberMap.get(r.tableId) || 'Unassigned' : 'Unassigned',
              customerName: r.customerName,
              customerPhone: r.customerPhone,
              guestCount: r.guestCount,
              reservedFor: r.reservedFor.toISOString(),
              status: r.status as 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED',
              notes: r.notes,
              createdAt: r.createdAt.toISOString(),
            }))
          : [],
      serviceRequests: mappedRequests,
      notifications: mappedNotifs,
      staff:
        auth.role === 'ADMIN' || auth.role === 'RECEPTIONIST'
          ? staffRows.map((s) => ({
              memberId: s.memberId,
              userId: s.userId,
              username: s.username,
              email: s.email,
              fullName: s.fullName,
              phone: s.phone,
              roleCode: s.roleCode as RoleCode,
              staffCode: s.staffCode,
              shift: s.shift,
              isActive: s.isActive,
              lastLoginAt: s.lastLoginAt ? s.lastLoginAt.toISOString() : null,
              createdAt: s.createdAt.toISOString(),
            }))
          : [],
      payments: paymentRows.map((p) => ({
        id: p.id,
        orderId: p.orderId,
        orderNumber: orderNumMap.get(p.orderId) || `ORD-${p.orderId}`,
        tableId: p.tableId,
        tableNumber: p.tableId ? tableNumberMap.get(p.tableId) || 'Takeaway' : 'Takeaway',
        amountPaise: p.amountPaise,
        method: p.method as PaymentMethod,
        status: p.status as 'PENDING' | 'COMPLETED' | 'REFUNDED',
        paidAt: p.paidAt.toISOString(),
      })),
      customers: Array.from(customersMap.values()),
      auditLogs: logRows.map((l) => ({
        id: l.id,
        actorName: l.actorName,
        actorRole: l.actorRole,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        details: l.details,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  } catch (err) {
    throw sanitizeDbError(err, 'getDashboardSnapshot');
  }
}

export async function seatTable(
  auth: AuthenticatedContext,
  tableId: number,
  params: {
    guestCount: number;
    customerName?: string;
    customerPhone?: string;
    assignedWaiterId?: number | null;
    reservationId?: number;
  },
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const existing = await tx
        .select()
        .from(tables)
        .where(and(eq(tables.id, tableId), eq(tables.restaurantId, auth.restaurantId)))
        .limit(1);
      if (!existing[0]) throw new Error('Table not found');

      const updated = await tx
        .update(tables)
        .set({
          status: 'OCCUPIED',
          guestCount: Math.max(1, params.guestCount),
          customerName: params.customerName || 'Walk-in Guest',
          customerPhone: params.customerPhone || '',
          assignedWaiterId: params.assignedWaiterId ?? existing[0].assignedWaiterId,
          occupiedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(eq(tables.id, tableId), eq(tables.restaurantId, auth.restaurantId)))
        .returning();

      if (params.reservationId) {
        await tx
          .update(reservations)
          .set({ status: 'SEATED' })
          .where(
            and(
              eq(reservations.id, params.reservationId),
              eq(reservations.restaurantId, auth.restaurantId),
            ),
          );
      }

      await tx.insert(notifications).values({
        restaurantId: auth.restaurantId,
        targetRole: 'WAITER',
        type: 'TABLE_OCCUPIED',
        title: `${existing[0].tableNumber} Occupied`,
        message: `${Math.max(1, params.guestCount)} guests seated (${params.customerName || 'Walk-in'}).`,
        tableId,
      });

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'TABLE_SEATED',
        entityType: 'table',
        entityId: existing[0].tableNumber,
        details: `Seated ${params.guestCount} guests at ${existing[0].tableNumber}.`,
      });

      return updated[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'seatTable');
  }
}

export async function updateTableStatus(
  auth: AuthenticatedContext,
  tableId: number,
  params: {
    status: TableStatus;
    assignedWaiterId?: number | null;
    customerName?: string | null;
    customerPhone?: string | null;
    guestCount?: number;
  },
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const existing = await tx
        .select()
        .from(tables)
        .where(and(eq(tables.id, tableId), eq(tables.restaurantId, auth.restaurantId)))
        .limit(1);
      if (!existing[0]) throw new Error('Table not found');

      const resetGuestFields = params.status === 'AVAILABLE';
      const updated = await tx
        .update(tables)
        .set({
          status: params.status,
          guestCount: resetGuestFields
            ? 0
            : params.guestCount ?? existing[0].guestCount,
          customerName: resetGuestFields
            ? null
            : params.customerName !== undefined
              ? params.customerName
              : existing[0].customerName,
          customerPhone: resetGuestFields
            ? null
            : params.customerPhone !== undefined
              ? params.customerPhone
              : existing[0].customerPhone,
          assignedWaiterId:
            params.assignedWaiterId !== undefined
              ? params.assignedWaiterId
              : existing[0].assignedWaiterId,
          occupiedAt: resetGuestFields
            ? null
            : existing[0].occupiedAt ?? (params.status === 'OCCUPIED' ? new Date() : null),
          updatedAt: new Date(),
        })
        .where(and(eq(tables.id, tableId), eq(tables.restaurantId, auth.restaurantId)))
        .returning();

      if (params.status === 'CLEANING_REQUIRED') {
        await tx.insert(serviceRequests).values({
          restaurantId: auth.restaurantId,
          tableId,
          requestType: 'CLEANING',
          status: 'REQUESTED',
          priority: 'HIGH',
          message: `Cleaning requested for ${existing[0].tableNumber}`,
          requestedByRole: auth.role,
        });
        await tx.insert(notifications).values({
          restaurantId: auth.restaurantId,
          targetRole: 'CLEANING',
          type: 'CLEANING_REQUESTED',
          title: `Cleaning Requested: ${existing[0].tableNumber}`,
          message: `${existing[0].tableNumber} requires sanitization and reset.`,
          tableId,
        });
      }

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'TABLE_STATUS_CHANGED',
        entityType: 'table',
        entityId: existing[0].tableNumber,
        details: `${existing[0].tableNumber} changed from ${existing[0].status} to ${params.status}.`,
      });

      return updated[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'updateTableStatus');
  }
}

export async function getTableHistory(auth: AuthenticatedContext, tableId: number) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const tbl = await tx
        .select()
        .from(tables)
        .where(and(eq(tables.id, tableId), eq(tables.restaurantId, auth.restaurantId)))
        .limit(1);
      if (!tbl[0]) throw new Error('Table not found');

      const [tableOrders, tableReservations, tableRequests] = await Promise.all([
        tx
          .select()
          .from(orders)
          .where(and(eq(orders.restaurantId, auth.restaurantId), eq(orders.tableId, tableId)))
          .orderBy(desc(orders.createdAt))
          .limit(15),
        tx
          .select()
          .from(reservations)
          .where(
            and(
              eq(reservations.restaurantId, auth.restaurantId),
              eq(reservations.tableId, tableId),
            ),
          )
          .orderBy(desc(reservations.reservedFor))
          .limit(15),
        tx
          .select()
          .from(serviceRequests)
          .where(
            and(
              eq(serviceRequests.restaurantId, auth.restaurantId),
              eq(serviceRequests.tableId, tableId),
            ),
          )
          .orderBy(desc(serviceRequests.createdAt))
          .limit(15),
      ]);

      return {
        tableNumber: tbl[0].tableNumber,
        orders: tableOrders,
        reservations: tableReservations,
        serviceRequests: tableRequests,
      };
    });
  } catch (err) {
    throw sanitizeDbError(err, 'getTableHistory');
  }
}

export async function createOrder(
  auth: AuthenticatedContext,
  params: {
    tableId: number | null;
    idempotencyKey?: string;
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
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      // Idempotency guard against accidental duplicate order creation
      if (params.idempotencyKey) {
        const dup = await tx
          .select()
          .from(orders)
          .where(
            and(
              eq(orders.restaurantId, auth.restaurantId),
              eq(orders.idempotencyKey, params.idempotencyKey),
            ),
          )
          .limit(1);
        if (dup[0]) {
          return { order: dup[0], duplicate: true };
        }
      }

      const restRows = await tx
        .select()
        .from(restaurants)
        .where(eq(restaurants.id, auth.restaurantId))
        .limit(1);
      const rest = restRows[0];

      const menuIds = Array.from(new Set(params.items.map((i) => i.menuItemId)));
      const catalogItems = await tx
        .select()
        .from(menuItems)
        .where(
          and(
            eq(menuItems.restaurantId, auth.restaurantId),
            inArray(menuItems.id, menuIds),
          ),
        );
      const catalogMap = new Map(catalogItems.map((m) => [m.id, m]));

      let subtotalPaise = 0;
      const lineItems: Array<{
        menuItemId: number;
        itemName: string;
        quantity: number;
        unitPricePaise: number;
        specialInstructions: string;
      }> = [];

      for (const reqItem of params.items) {
        const found = catalogMap.get(reqItem.menuItemId);
        if (!found) {
          throw new Error('Selected menu item not found in this restaurant');
        }
        const qty = Math.max(1, Math.min(50, Math.floor(reqItem.quantity)));
        subtotalPaise += found.pricePaise * qty;
        lineItems.push({
          menuItemId: found.id,
          itemName: found.name,
          quantity: qty,
          unitPricePaise: found.pricePaise,
          specialInstructions: reqItem.specialInstructions || '',
        });
      }

      const discountPaise = Math.max(
        0,
        Math.min(subtotalPaise, Math.floor(params.discountPaise || 0)),
      );
      const taxablePaise = subtotalPaise - discountPaise;
      const taxPaise = Math.round((taxablePaise * (rest?.taxRatePercent ?? 5)) / 100);
      const totalPaise = taxablePaise + taxPaise;

      const existingCount = await tx
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.restaurantId, auth.restaurantId));
      const orderNumber = `ORD-${1001 + existingCount.length}`;

      let tableNumber = 'Takeaway';
      if (params.tableId) {
        const tbl = await tx
          .select()
          .from(tables)
          .where(
            and(
              eq(tables.id, params.tableId),
              eq(tables.restaurantId, auth.restaurantId),
            ),
          )
          .limit(1);
        if (!tbl[0]) throw new Error('Target table not found');
        tableNumber = tbl[0].tableNumber;

        await tx
          .update(tables)
          .set({
            status: 'ORDER_IN_PROGRESS',
            occupiedAt: tbl[0].occupiedAt ?? new Date(),
            guestCount: tbl[0].guestCount > 0 ? tbl[0].guestCount : 1,
            customerName: params.customerName || tbl[0].customerName || 'Guest',
            customerPhone: params.customerPhone || tbl[0].customerPhone,
            updatedAt: new Date(),
          })
          .where(and(eq(tables.id, params.tableId), eq(tables.restaurantId, auth.restaurantId)));
      }

      const insertedOrder = await tx
        .insert(orders)
        .values({
          restaurantId: auth.restaurantId,
          tableId: params.tableId,
          orderNumber,
          idempotencyKey: params.idempotencyKey || null,
          customerName: params.customerName || '',
          customerPhone: params.customerPhone || '',
          subtotalPaise,
          taxPaise,
          discountPaise,
          totalPaise,
          status: 'PENDING',
          priority: params.priority || 'NORMAL',
          notes: params.notes || '',
          createdByUserId: auth.userId,
        })
        .returning();

      const createdOrder = insertedOrder[0];

      await tx.insert(orderItems).values(
        lineItems.map((li) => ({
          restaurantId: auth.restaurantId,
          orderId: createdOrder.id,
          menuItemId: li.menuItemId,
          itemName: li.itemName,
          quantity: li.quantity,
          unitPricePaise: li.unitPricePaise,
          specialInstructions: li.specialInstructions,
          status: 'PENDING',
        })),
      );

      await tx.insert(notifications).values({
        restaurantId: auth.restaurantId,
        targetRole: 'KITCHEN',
        type: 'NEW_ORDER',
        title: `New Order ${orderNumber}`,
        message: `${tableNumber} · ${lineItems.reduce((a, b) => a + b.quantity, 0)} items sent to kitchen.`,
        tableId: params.tableId,
        orderId: createdOrder.id,
      });

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'ORDER_CREATED',
        entityType: 'order',
        entityId: orderNumber,
        details: `Created ${orderNumber} for ${tableNumber} (${lineItems.length} line items).`,
      });

      return { order: createdOrder, duplicate: false };
    });
  } catch (err) {
    throw sanitizeDbError(err, 'createOrder');
  }
}

export async function updateOrderStatus(
  auth: AuthenticatedContext,
  orderId: number,
  nextStatus: OrderStatus,
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const existingRows = await tx
        .select()
        .from(orders)
        .where(and(eq(orders.id, orderId), eq(orders.restaurantId, auth.restaurantId)))
        .limit(1);
      const existing = existingRows[0];
      if (!existing) throw new Error('Order not found');

      const now = new Date();
      const updated = await tx
        .update(orders)
        .set({
          status: nextStatus,
          acceptedAt: nextStatus === 'ACCEPTED' ? existing.acceptedAt ?? now : existing.acceptedAt,
          readyAt: nextStatus === 'READY' ? existing.readyAt ?? now : existing.readyAt,
          servedAt: nextStatus === 'SERVED' ? existing.servedAt ?? now : existing.servedAt,
          completedAt:
            nextStatus === 'COMPLETED' ? existing.completedAt ?? now : existing.completedAt,
          updatedAt: now,
        })
        .where(and(eq(orders.id, orderId), eq(orders.restaurantId, auth.restaurantId)))
        .returning();

      // Keep line items in sync for kitchen bulk transitions
      if (['ACCEPTED', 'PREPARING', 'READY', 'SERVED'].includes(nextStatus)) {
        await tx
          .update(orderItems)
          .set({ status: nextStatus, updatedAt: now })
          .where(
            and(
              eq(orderItems.orderId, orderId),
              eq(orderItems.restaurantId, auth.restaurantId),
            ),
          );
      }

      let tableNumber = 'Takeaway';
      if (existing.tableId) {
        const tblRows = await tx
          .select()
          .from(tables)
          .where(
            and(
              eq(tables.id, existing.tableId),
              eq(tables.restaurantId, auth.restaurantId),
            ),
          )
          .limit(1);
        if (tblRows[0]) {
          tableNumber = tblRows[0].tableNumber;
          if (nextStatus === 'SERVED') {
            await tx
              .update(tables)
              .set({ status: 'PAYMENT_PENDING', updatedAt: now })
              .where(
                and(
                  eq(tables.id, existing.tableId),
                  eq(tables.restaurantId, auth.restaurantId),
                ),
              );
          } else if (['ACCEPTED', 'PREPARING', 'READY'].includes(nextStatus)) {
            await tx
              .update(tables)
              .set({ status: 'ORDER_IN_PROGRESS', updatedAt: now })
              .where(
                and(
                  eq(tables.id, existing.tableId),
                  eq(tables.restaurantId, auth.restaurantId),
                ),
              );
          }
        }
      }

      if (nextStatus === 'ACCEPTED') {
        await tx.insert(notifications).values({
          restaurantId: auth.restaurantId,
          targetRole: 'RECEPTIONIST',
          type: 'ORDER_ACCEPTED',
          title: `Kitchen Accepted ${existing.orderNumber}`,
          message: `${tableNumber} order accepted by kitchen.`,
          tableId: existing.tableId,
          orderId,
        });
      } else if (nextStatus === 'READY') {
        await tx.insert(notifications).values([
          {
            restaurantId: auth.restaurantId,
            targetRole: 'WAITER',
            type: 'FOOD_READY',
            title: `Food Ready: ${existing.orderNumber}`,
            message: `${tableNumber} dishes are plated and ready for pickup.`,
            tableId: existing.tableId,
            orderId,
          },
          {
            restaurantId: auth.restaurantId,
            targetRole: 'RECEPTIONIST',
            type: 'FOOD_READY',
            title: `Order Ready: ${existing.orderNumber}`,
            message: `${tableNumber} order is ready for service.`,
            tableId: existing.tableId,
            orderId,
          },
        ]);
      }

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'ORDER_STATUS_UPDATED',
        entityType: 'order',
        entityId: existing.orderNumber,
        details: `${existing.orderNumber} updated from ${existing.status} to ${nextStatus}.`,
      });

      return updated[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'updateOrderStatus');
  }
}

export async function updateOrderItemStatus(
  auth: AuthenticatedContext,
  orderId: number,
  itemId: number,
  nextStatus: OrderStatus,
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const now = new Date();
      await tx
        .update(orderItems)
        .set({ status: nextStatus, updatedAt: now })
        .where(
          and(
            eq(orderItems.id, itemId),
            eq(orderItems.orderId, orderId),
            eq(orderItems.restaurantId, auth.restaurantId),
          ),
        );

      const allItems = await tx
        .select()
        .from(orderItems)
        .where(
          and(
            eq(orderItems.orderId, orderId),
            eq(orderItems.restaurantId, auth.restaurantId),
          ),
        );

      if (allItems.length > 0) {
        const allReady = allItems.every((i) => i.status === 'READY' || i.status === 'SERVED');
        const anyPreparing = allItems.some((i) => i.status === 'PREPARING');
        const derivedStatus: OrderStatus | null = allReady
          ? 'READY'
          : anyPreparing
            ? 'PREPARING'
            : null;
        if (derivedStatus) {
          await tx
            .update(orders)
            .set({
              status: derivedStatus,
              readyAt: derivedStatus === 'READY' ? now : undefined,
              updatedAt: now,
            })
            .where(and(eq(orders.id, orderId), eq(orders.restaurantId, auth.restaurantId)));
        }
      }
      return { ok: true };
    });
  } catch (err) {
    throw sanitizeDbError(err, 'updateOrderItemStatus');
  }
}

export async function createReservation(
  auth: AuthenticatedContext,
  params: {
    tableId: number | null;
    customerName: string;
    customerPhone: string;
    guestCount: number;
    reservedFor: string;
    notes?: string;
  },
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      let tableNumber = 'Unassigned';
      if (params.tableId) {
        const tbl = await tx
          .select()
          .from(tables)
          .where(
            and(
              eq(tables.id, params.tableId),
              eq(tables.restaurantId, auth.restaurantId),
            ),
          )
          .limit(1);
        if (!tbl[0]) throw new Error('Table not found');
        tableNumber = tbl[0].tableNumber;
        if (tbl[0].status === 'AVAILABLE') {
          await tx
            .update(tables)
            .set({ status: 'RESERVED', updatedAt: new Date() })
            .where(and(eq(tables.id, params.tableId), eq(tables.restaurantId, auth.restaurantId)));
        }
      }

      const inserted = await tx
        .insert(reservations)
        .values({
          restaurantId: auth.restaurantId,
          tableId: params.tableId,
          customerName: params.customerName,
          customerPhone: params.customerPhone,
          guestCount: Math.max(1, params.guestCount),
          reservedFor: new Date(params.reservedFor),
          status: 'CONFIRMED',
          notes: params.notes || '',
        })
        .returning();

      await tx.insert(notifications).values({
        restaurantId: auth.restaurantId,
        targetRole: 'RECEPTIONIST',
        type: 'RESERVATION_CREATED',
        title: `New Reservation: ${params.customerName}`,
        message: `${tableNumber} · ${params.guestCount} guests.`,
        tableId: params.tableId,
      });

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'RESERVATION_CREATED',
        entityType: 'reservation',
        entityId: String(inserted[0].id),
        details: `Reserved ${tableNumber} for ${params.customerName} (${params.guestCount} guests).`,
      });

      return inserted[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'createReservation');
  }
}

export async function updateReservationStatus(
  auth: AuthenticatedContext,
  reservationId: number,
  status: 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED',
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const existing = await tx
        .select()
        .from(reservations)
        .where(
          and(
            eq(reservations.id, reservationId),
            eq(reservations.restaurantId, auth.restaurantId),
          ),
        )
        .limit(1);
      if (!existing[0]) throw new Error('Reservation not found');

      const updated = await tx
        .update(reservations)
        .set({ status })
        .where(
          and(
            eq(reservations.id, reservationId),
            eq(reservations.restaurantId, auth.restaurantId),
          ),
        )
        .returning();

      if (status === 'CANCELLED' && existing[0].tableId) {
        const tbl = await tx
          .select()
          .from(tables)
          .where(
            and(
              eq(tables.id, existing[0].tableId),
              eq(tables.restaurantId, auth.restaurantId),
            ),
          )
          .limit(1);
        if (tbl[0] && tbl[0].status === 'RESERVED') {
          await tx
            .update(tables)
            .set({ status: 'AVAILABLE', updatedAt: new Date() })
            .where(
              and(
                eq(tables.id, existing[0].tableId),
                eq(tables.restaurantId, auth.restaurantId),
              ),
            );
        }
      }

      return updated[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'updateReservationStatus');
  }
}

export async function createServiceRequest(
  auth: AuthenticatedContext,
  params: {
    tableId: number;
    requestType: ServiceRequestType;
    priority?: OrderPriority;
    message?: string;
  },
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const tbl = await tx
        .select()
        .from(tables)
        .where(
          and(eq(tables.id, params.tableId), eq(tables.restaurantId, auth.restaurantId)),
        )
        .limit(1);
      if (!tbl[0]) throw new Error('Table not found');

      const inserted = await tx
        .insert(serviceRequests)
        .values({
          restaurantId: auth.restaurantId,
          tableId: params.tableId,
          requestType: params.requestType,
          status: 'REQUESTED',
          priority: params.priority || 'NORMAL',
          message:
            params.message ||
            (params.requestType === 'CLEANING'
              ? `Cleaning requested for ${tbl[0].tableNumber}`
              : `Guest assistance requested at ${tbl[0].tableNumber}`),
          requestedByRole: auth.role,
        })
        .returning();

      if (params.requestType === 'CLEANING') {
        await tx
          .update(tables)
          .set({ status: 'CLEANING_REQUIRED', updatedAt: new Date() })
          .where(
            and(
              eq(tables.id, params.tableId),
              eq(tables.restaurantId, auth.restaurantId),
            ),
          );
      }

      await tx.insert(notifications).values({
        restaurantId: auth.restaurantId,
        targetRole: params.requestType === 'CLEANING' ? 'CLEANING' : 'WAITER',
        type:
          params.requestType === 'CLEANING' ? 'CLEANING_REQUESTED' : 'WAITER_REQUESTED',
        title:
          params.requestType === 'CLEANING'
            ? `Cleaning Requested: ${tbl[0].tableNumber}`
            : `Waiter Requested: ${tbl[0].tableNumber}`,
        message: inserted[0].message,
        tableId: params.tableId,
      });

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: `${params.requestType}_REQUEST_CREATED`,
        entityType: 'service_request',
        entityId: String(inserted[0].id),
        details: `${params.requestType} request raised for ${tbl[0].tableNumber}.`,
      });

      return inserted[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'createServiceRequest');
  }
}

export async function updateServiceRequestStatus(
  auth: AuthenticatedContext,
  requestId: number,
  nextStatus: ServiceRequestStatus,
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const existingRows = await tx
        .select()
        .from(serviceRequests)
        .where(
          and(
            eq(serviceRequests.id, requestId),
            eq(serviceRequests.restaurantId, auth.restaurantId),
          ),
        )
        .limit(1);
      const existing = existingRows[0];
      if (!existing) throw new Error('Service request not found');

      if (auth.role === 'CLEANING' && existing.requestType !== 'CLEANING') {
        throw new Error('Unauthorized request type for cleaning staff');
      }
      if (auth.role === 'WAITER' && existing.requestType !== 'WAITER') {
        throw new Error('Unauthorized request type for waiter');
      }

      const now = new Date();
      const updated = await tx
        .update(serviceRequests)
        .set({
          status: nextStatus,
          assignedToUserId:
            existing.assignedToUserId ?? (nextStatus !== 'REQUESTED' ? auth.userId : null),
          acceptedAt: nextStatus === 'ACCEPTED' ? existing.acceptedAt ?? now : existing.acceptedAt,
          completedAt: nextStatus === 'COMPLETED' ? now : existing.completedAt,
          updatedAt: now,
        })
        .where(
          and(
            eq(serviceRequests.id, requestId),
            eq(serviceRequests.restaurantId, auth.restaurantId),
          ),
        )
        .returning();

      const tbl = await tx
        .select()
        .from(tables)
        .where(
          and(
            eq(tables.id, existing.tableId),
            eq(tables.restaurantId, auth.restaurantId),
          ),
        )
        .limit(1);

      // Cleaning completion marks table AVAILABLE when authorized cleaning workflow completes
      if (existing.requestType === 'CLEANING' && nextStatus === 'COMPLETED') {
        await tx
          .update(tables)
          .set({
            status: 'AVAILABLE',
            guestCount: 0,
            customerName: null,
            customerPhone: null,
            occupiedAt: null,
            updatedAt: now,
          })
          .where(
            and(
              eq(tables.id, existing.tableId),
              eq(tables.restaurantId, auth.restaurantId),
            ),
          );

        await tx.insert(notifications).values({
          restaurantId: auth.restaurantId,
          targetRole: 'RECEPTIONIST',
          type: 'CLEANING_COMPLETED',
          title: `${tbl[0]?.tableNumber || 'Table'} Ready`,
          message: `Cleaning completed by ${auth.fullName}. Table is now AVAILABLE.`,
          tableId: existing.tableId,
        });
      }

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: `${existing.requestType}_REQUEST_${nextStatus}`,
        entityType: 'service_request',
        entityId: String(requestId),
        details: `${existing.requestType} request for ${tbl[0]?.tableNumber || existing.tableId} moved to ${nextStatus}.`,
      });

      return updated[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'updateServiceRequestStatus');
  }
}

export async function recordOrderPayment(
  auth: AuthenticatedContext,
  orderId: number,
  method: PaymentMethod,
  markTableCleaningRequired = true,
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const orderRows = await tx
        .select()
        .from(orders)
        .where(and(eq(orders.id, orderId), eq(orders.restaurantId, auth.restaurantId)))
        .limit(1);
      const order = orderRows[0];
      if (!order) throw new Error('Order not found');

      const now = new Date();
      const payment = await tx
        .insert(payments)
        .values({
          restaurantId: auth.restaurantId,
          orderId,
          tableId: order.tableId,
          amountPaise: order.totalPaise,
          method,
          status: 'COMPLETED',
          processedByUserId: auth.userId,
          paidAt: now,
        })
        .returning();

      await tx
        .update(orders)
        .set({
          status: 'COMPLETED',
          completedAt: now,
          updatedAt: now,
        })
        .where(and(eq(orders.id, orderId), eq(orders.restaurantId, auth.restaurantId)));

      if (order.tableId) {
        const nextTableStatus: TableStatus = markTableCleaningRequired
          ? 'CLEANING_REQUIRED'
          : 'AVAILABLE';
        await tx
          .update(tables)
          .set({
            status: nextTableStatus,
            guestCount: markTableCleaningRequired ? undefined : 0,
            customerName: markTableCleaningRequired ? undefined : null,
            customerPhone: markTableCleaningRequired ? undefined : null,
            occupiedAt: markTableCleaningRequired ? undefined : null,
            updatedAt: now,
          })
          .where(
            and(
              eq(tables.id, order.tableId),
              eq(tables.restaurantId, auth.restaurantId),
            ),
          );

        if (markTableCleaningRequired) {
          await tx.insert(serviceRequests).values({
            restaurantId: auth.restaurantId,
            tableId: order.tableId,
            requestType: 'CLEANING',
            status: 'REQUESTED',
            priority: 'HIGH',
            message: `Post-checkout cleaning for ${order.orderNumber}`,
            requestedByRole: auth.role,
          });
          await tx.insert(notifications).values({
            restaurantId: auth.restaurantId,
            targetRole: 'CLEANING',
            type: 'CLEANING_REQUESTED',
            title: `Post-Checkout Cleaning`,
            message: `Table cleared after ${order.orderNumber}. Ready for cleaning.`,
            tableId: order.tableId,
          });
        }
      }

      await tx.insert(notifications).values({
        restaurantId: auth.restaurantId,
        targetRole: 'ADMIN',
        type: 'PAYMENT_COMPLETED',
        title: `Payment Received: ${order.orderNumber}`,
        message: `Paid via ${method}.`,
        tableId: order.tableId,
        orderId,
      });

      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'PAYMENT_COMPLETED',
        entityType: 'payment',
        entityId: order.orderNumber,
        details: `Processed ${method} payment for ${order.orderNumber}.`,
      });

      return payment[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'recordOrderPayment');
  }
}

export async function createMenuCategory(
  auth: AuthenticatedContext,
  name: string,
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const existing = await tx
        .select()
        .from(menuCategories)
        .where(eq(menuCategories.restaurantId, auth.restaurantId));
      const inserted = await tx
        .insert(menuCategories)
        .values({
          restaurantId: auth.restaurantId,
          name,
          sortOrder: existing.length + 1,
          isActive: true,
        })
        .returning();
      return inserted[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'createMenuCategory');
  }
}

export async function createMenuItem(
  auth: AuthenticatedContext,
  params: {
    categoryId: number;
    name: string;
    description: string;
    pricePaise: number;
    prepTimeMinutes: number;
    isVeg: boolean;
  },
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const inserted = await tx
        .insert(menuItems)
        .values({
          restaurantId: auth.restaurantId,
          categoryId: params.categoryId,
          name: params.name,
          description: params.description,
          pricePaise: Math.max(100, params.pricePaise),
          prepTimeMinutes: Math.max(1, params.prepTimeMinutes),
          isVeg: params.isVeg,
          isAvailable: true,
        })
        .returning();
      return inserted[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'createMenuItem');
  }
}

export async function toggleMenuItemAvailability(
  auth: AuthenticatedContext,
  itemId: number,
  isAvailable: boolean,
) {
  try {
    return await withTenantContext(auth.restaurantId, async (tx) => {
      const updated = await tx
        .update(menuItems)
        .set({ isAvailable })
        .where(
          and(
            eq(menuItems.id, itemId),
            eq(menuItems.restaurantId, auth.restaurantId),
          ),
        )
        .returning();
      return updated[0];
    });
  } catch (err) {
    throw sanitizeDbError(err, 'toggleMenuItemAvailability');
  }
}

export async function createStaffMember(
  auth: AuthenticatedContext,
  params: {
    username: string;
    password: string;
    fullName: string;
    email: string;
    phone: string;
    roleCode: RoleCode;
    shift: string;
  },
) {
  try {
    const roleRows = await db
      .select()
      .from(roles)
      .where(eq(roles.code, params.roleCode))
      .limit(1);
    if (!roleRows[0]) throw new Error('Invalid role specified');

    const passwordHash = await hashPassword(params.password);

    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.username, params.username))
      .limit(1);
    if (existingUser[0]) {
      throw new Error('Username already exists. Please choose another username.');
    }

    const insertedUser = await db
      .insert(users)
      .values({
        username: params.username,
        email: params.email,
        fullName: params.fullName,
        phone: params.phone,
        passwordHash,
        isActive: true,
      })
      .returning();

    const existingStaff = await db
      .select()
      .from(restaurantMembers)
      .where(eq(restaurantMembers.restaurantId, auth.restaurantId));

    const prefixMap: Record<RoleCode, string> = {
      ADMIN: 'OWN',
      RECEPTIONIST: 'RCP',
      KITCHEN: 'KDS',
      WAITER: 'WTR',
      CLEANING: 'CLN',
    };
    const staffCode = `${prefixMap[params.roleCode]}-${String(existingStaff.length + 1).padStart(2, '0')}`;

    const insertedMember = await db
      .insert(restaurantMembers)
      .values({
        restaurantId: auth.restaurantId,
        userId: insertedUser[0].id,
        roleId: roleRows[0].id,
        roleCode: params.roleCode,
        staffCode,
        shift: params.shift || 'Day',
        isActive: true,
      })
      .returning();

    await withTenantContext(auth.restaurantId, async (tx) => {
      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'STAFF_CREATED',
        entityType: 'staff',
        entityId: staffCode,
        details: `Created ${params.roleCode} staff account (${params.username}).`,
      });
    });

    return insertedMember[0];
  } catch (err) {
    if (err instanceof Error && err.message.includes('Username already exists')) {
      throw err;
    }
    throw sanitizeDbError(err, 'createStaffMember');
  }
}

export async function updateStaffMember(
  auth: AuthenticatedContext,
  memberId: number,
  params: {
    roleCode?: RoleCode;
    shift?: string;
    isActive?: boolean;
    newPassword?: string;
  },
) {
  try {
    const memberRows = await db
      .select()
      .from(restaurantMembers)
      .where(
        and(
          eq(restaurantMembers.id, memberId),
          eq(restaurantMembers.restaurantId, auth.restaurantId),
        ),
      )
      .limit(1);
    const member = memberRows[0];
    if (!member) throw new Error('Staff member not found in this restaurant');

    let roleId = member.roleId;
    if (params.roleCode) {
      const rRows = await db
        .select()
        .from(roles)
        .where(eq(roles.code, params.roleCode))
        .limit(1);
      if (rRows[0]) roleId = rRows[0].id;
    }

    const updated = await db
      .update(restaurantMembers)
      .set({
        roleId,
        roleCode: params.roleCode ?? member.roleCode,
        shift: params.shift ?? member.shift,
        isActive: params.isActive ?? member.isActive,
      })
      .where(
        and(
          eq(restaurantMembers.id, memberId),
          eq(restaurantMembers.restaurantId, auth.restaurantId),
        ),
      )
      .returning();

    if (params.newPassword && params.newPassword.length >= 6) {
      const passwordHash = await hashPassword(params.newPassword);
      await db
        .update(users)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(users.id, member.userId));
    }

    return updated[0];
  } catch (err) {
    throw sanitizeDbError(err, 'updateStaffMember');
  }
}

export async function updateRestaurantSettings(
  auth: AuthenticatedContext,
  params: {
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
  try {
    const updated = await db
      .update(restaurants)
      .set({
        name: params.name,
        cuisineType: params.cuisineType,
        address: params.address,
        city: params.city,
        phone: params.phone,
        email: params.email,
        taxRatePercent: params.taxRatePercent,
        serviceChargePercent: params.serviceChargePercent,
        openingHours: params.openingHours,
        soundNotificationsEnabled: params.soundNotificationsEnabled,
        updatedAt: new Date(),
      })
      .where(eq(restaurants.id, auth.restaurantId))
      .returning();

    await withTenantContext(auth.restaurantId, async (tx) => {
      await tx.insert(auditLogs).values({
        restaurantId: auth.restaurantId,
        userId: auth.userId,
        actorName: auth.fullName,
        actorRole: auth.role,
        action: 'SETTINGS_UPDATED',
        entityType: 'restaurant',
        entityId: auth.restaurantPublicId,
        details: 'Updated restaurant settings and operational configuration.',
      });
    });

    return updated[0];
  } catch (err) {
    throw sanitizeDbError(err, 'updateRestaurantSettings');
  }
}

export async function markNotificationsRead(auth: AuthenticatedContext) {
  try {
    await withTenantContext(auth.restaurantId, async (tx) => {
      await tx
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.restaurantId, auth.restaurantId));
    });
    return { ok: true };
  } catch (err) {
    throw sanitizeDbError(err, 'markNotificationsRead');
  }
}
