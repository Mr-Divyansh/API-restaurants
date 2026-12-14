import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';
import { and, eq } from 'drizzle-orm';
import { db, withTenantContext } from './src/db/index.ts';
import {
  auditLogs,
  notifications,
  restaurantMembers,
  restaurants,
  users,
} from './src/db/schema.ts';
import {
  ensureDatabaseSeeded,
  isDevelopmentTestingMode,
  provisionNewRestaurantTenant,
} from './src/db/seed.ts';
import {
  createMenuCategory,
  createMenuItem,
  createOrder,
  createReservation,
  createServiceRequest,
  createStaffMember,
  getDashboardSnapshot,
  getTableHistory,
  markNotificationsRead,
  recordOrderPayment,
  seatTable,
  toggleMenuItemAvailability,
  updateOrderItemStatus,
  updateOrderStatus,
  updateReservationStatus,
  updateRestaurantSettings,
  updateServiceRequestStatus,
  updateStaffMember,
  updateTableStatus,
} from './src/db/queries.ts';
import {
  buildCookieOptions,
  requireRestaurantAuth,
  requireRoles,
  SESSION_COOKIE_NAME,
  type TenantAuthRequest,
  toSessionUserDto,
  verifyCsrfForCookies,
} from './src/middleware/auth.ts';
import { wsHub } from './src/realtime/wsHub.ts';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  generatePublicRestaurantId,
  hashPassword,
  isValidPublicRestaurantId,
  normalizePublicRestaurantId,
  recordFailedLoginAttempt,
  sanitizeText,
  signSessionToken,
  verifyPassword,
} from './src/utils/security.ts';
import type {
  OrderPriority,
  OrderStatus,
  PaymentMethod,
  RoleCode,
  ServiceRequestStatus,
  ServiceRequestType,
  TableStatus,
} from './src/types/saas.ts';

const PORT = Number(process.env['PORT'] || 3000);
const HOST = process.env['HOST'] || '0.0.0.0';

export const app = express();

async function startServer() {
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Health endpoint (no eager DB probe)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: isDevelopmentTestingMode() ? 'development' : 'production' });
  });

  // Public restaurant branding lookup (returns NO sensitive or internal sequential IDs)
  app.get('/api/restaurants/:restaurantId/meta', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const publicId = normalizePublicRestaurantId(req.params['restaurantId'] || '');
      if (!isValidPublicRestaurantId(publicId)) {
        res.status(400).json({ error: 'Invalid restaurant identifier format.' });
        return;
      }

      const rows = await db
        .select({
          publicId: restaurants.publicId,
          name: restaurants.name,
          cuisineType: restaurants.cuisineType,
          city: restaurants.city,
          openingHours: restaurants.openingHours,
          isActive: restaurants.isActive,
        })
        .from(restaurants)
        .where(eq(restaurants.publicId, publicId))
        .limit(1);

      const rest = rows[0];
      if (!rest || !rest.isActive) {
        res.status(404).json({ error: 'Restaurant workspace not found.' });
        return;
      }

      res.json({
        publicId: rest.publicId,
        name: rest.name,
        cuisineType: rest.cuisineType,
        city: rest.city,
        openingHours: rest.openingHours,
        testingMode: isDevelopmentTestingMode() && rest.publicId === 'K7X9P2A',
      });
    } catch (err) {
      console.error('Failed to fetch restaurant metadata:', err);
      res.status(500).json({ error: 'Unable to load restaurant workspace.' });
    }
  });

  // Provision a brand-new isolated restaurant tenant (Firebase authenticated)
  app.post('/api/restaurants/provision', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Sign in with Google to create a new restaurant workspace.' });
        return;
      }

      const idToken = authHeader.slice('Bearer '.length).trim();
      const { adminAuth } = await import('./src/lib/firebase-admin.ts');
      const decoded = await adminAuth.verifyIdToken(idToken);
      const email = decoded.email || `${decoded.uid}@firebase.local`;
      const fullName = decoded.name || email.split('@')[0] || 'Owner';

      const upsertedUsers = await db
        .insert(users)
        .values({
          uid: decoded.uid,
          email,
          fullName,
          isActive: true,
          lastLoginAt: new Date(),
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: { email, fullName, lastLoginAt: new Date(), updatedAt: new Date() },
        })
        .returning();

      const name = sanitizeText(req.body?.name, 80);
      const cuisineType = sanitizeText(req.body?.cuisineType, 60) || 'Multi-Cuisine';
      const city = sanitizeText(req.body?.city, 60) || 'India';
      if (name.length < 2) {
        res.status(400).json({ error: 'Restaurant name must be at least 2 characters.' });
        return;
      }

      let publicId = generatePublicRestaurantId(7);
      for (let attempt = 0; attempt < 5; attempt++) {
        const dup = await db
          .select({ id: restaurants.id })
          .from(restaurants)
          .where(eq(restaurants.publicId, publicId))
          .limit(1);
        if (!dup[0]) break;
        publicId = generatePublicRestaurantId(7);
      }

      const created = await provisionNewRestaurantTenant({
        publicId,
        name,
        cuisineType,
        city,
        ownerUserId: upsertedUsers[0].id,
        ownerName: fullName,
      });

      res.status(201).json({
        publicId: created.publicId,
        name: created.name,
      });
    } catch (err) {
      console.error('Failed to provision restaurant tenant:', err);
      res.status(500).json({ error: 'Unable to create restaurant workspace.' });
    }
  });

  // Server-side staff login with rate limiting, bcrypt verification & HTTP-only signed cookie
  app.post('/api/auth/login', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      if (!verifyCsrfForCookies(req)) {
        res.status(403).json({ error: 'Invalid request origin.' });
        return;
      }

      const publicId = normalizePublicRestaurantId(
        sanitizeText(req.body?.restaurantId, 20),
      );
      const username = sanitizeText(req.body?.username, 60);
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const rememberMe = Boolean(req.body?.rememberMe);

      if (!isValidPublicRestaurantId(publicId) || !username || !password) {
        res.status(400).json({
          error: 'Restaurant ID, username, and password are required.',
        });
        return;
      }

      const rateKey = `${req.ip || 'unknown'}:${publicId}:${username.toLowerCase()}`;
      const limitCheck = checkLoginRateLimit(rateKey);
      if (!limitCheck.allowed) {
        res.setHeader('Retry-After', String(limitCheck.retryAfterSeconds));
        res.status(429).json({
          error: `Too many failed login attempts. Try again in ${limitCheck.retryAfterSeconds} seconds.`,
        });
        return;
      }

      const restRows = await db
        .select()
        .from(restaurants)
        .where(and(eq(restaurants.publicId, publicId), eq(restaurants.isActive, true)))
        .limit(1);
      const restaurant = restRows[0];
      if (!restaurant) {
        recordFailedLoginAttempt(rateKey);
        res.status(401).json({ error: 'Invalid restaurant ID, username, or password.' });
        return;
      }

      const userRows = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);
      const user = userRows[0];

      if (!user || !user.isActive) {
        recordFailedLoginAttempt(rateKey);
        res.status(401).json({ error: 'Invalid restaurant ID, username, or password.' });
        return;
      }

      // Block dev testing accounts when running in production
      if (user.isTestingAccount && !isDevelopmentTestingMode()) {
        recordFailedLoginAttempt(rateKey);
        res.status(403).json({
          error: 'Development testing credentials are disabled in production mode.',
        });
        return;
      }

      const validPassword = await verifyPassword(password, user.passwordHash);
      if (!validPassword) {
        recordFailedLoginAttempt(rateKey);
        await withTenantContext(restaurant.id, async (tx) => {
          await tx.insert(auditLogs).values({
            restaurantId: restaurant.id,
            userId: user.id,
            actorName: username,
            actorRole: 'UNKNOWN',
            action: 'LOGIN_FAILED',
            entityType: 'auth',
            entityId: username,
            details: 'Invalid password attempt.',
          });
        });
        res.status(401).json({ error: 'Invalid restaurant ID, username, or password.' });
        return;
      }

      const memberRows = await db
        .select()
        .from(restaurantMembers)
        .where(
          and(
            eq(restaurantMembers.restaurantId, restaurant.id),
            eq(restaurantMembers.userId, user.id),
            eq(restaurantMembers.isActive, true),
          ),
        )
        .limit(1);
      const member = memberRows[0];

      if (!member) {
        recordFailedLoginAttempt(rateKey);
        res.status(403).json({
          error: 'This account does not have access to the selected restaurant.',
        });
        return;
      }

      clearLoginRateLimit(rateKey);

      await db
        .update(users)
        .set({ lastLoginAt: new Date(), updatedAt: new Date() })
        .where(eq(users.id, user.id));

      const ttlMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000;
      const token = signSessionToken(
        {
          sub: user.id,
          rid: restaurant.id,
          pub: restaurant.publicId,
          role: member.roleCode,
        },
        ttlMs,
      );

      res.cookie(SESSION_COOKIE_NAME, token, buildCookieOptions(ttlMs));

      await withTenantContext(restaurant.id, async (tx) => {
        await tx.insert(auditLogs).values({
          restaurantId: restaurant.id,
          userId: user.id,
          actorName: user.fullName,
          actorRole: member.roleCode,
          action: 'LOGIN_SUCCESS',
          entityType: 'auth',
          entityId: user.username || String(user.id),
          details: `Signed in via staff credentials (${rememberMe ? 'Remembered' : 'Standard session'}).`,
        });
      });

      const authContext = {
        userId: user.id,
        restaurantId: restaurant.id,
        restaurantPublicId: restaurant.publicId,
        restaurantName: restaurant.name,
        role: member.roleCode as RoleCode,
        staffCode: member.staffCode,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        authMethod: 'session' as const,
      };
      const snapshot = await getDashboardSnapshot(authContext);

      res.json({
        user: toSessionUserDto(authContext),
        snapshot,
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Unable to complete sign-in. Please try again.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    if (!verifyCsrfForCookies(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    res.clearCookie(SESSION_COOKIE_NAME, buildCookieOptions(0));
    res.json({ ok: true });
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const publicId = normalizePublicRestaurantId(
        sanitizeText(req.body?.restaurantId, 20),
      );
      const identifier = sanitizeText(req.body?.identifier, 120);
      if (!isValidPublicRestaurantId(publicId) || !identifier) {
        res.status(400).json({ error: 'Restaurant ID and username or email are required.' });
        return;
      }

      const restRows = await db
        .select()
        .from(restaurants)
        .where(eq(restaurants.publicId, publicId))
        .limit(1);

      if (restRows[0]) {
        await withTenantContext(restRows[0].id, async (tx) => {
          await tx.insert(notifications).values({
            restaurantId: restRows[0].id,
            targetRole: 'ADMIN',
            type: 'PASSWORD_RESET_REQUEST',
            title: 'Staff Password Reset Requested',
            message: `Password reset requested for "${identifier}". Review in Staff Management.`,
          });
          await tx.insert(auditLogs).values({
            restaurantId: restRows[0].id,
            actorName: identifier,
            actorRole: 'USER',
            action: 'PASSWORD_RESET_REQUESTED',
            entityType: 'auth',
            entityId: identifier,
            details: 'Password reset request logged for restaurant administrator review.',
          });
        });
      }

      res.json({
        message:
          'If this account belongs to the restaurant, an administrator has been notified to reset your credentials.',
      });
    } catch (err) {
      console.error('Forgot password error:', err);
      res.status(500).json({ error: 'Unable to submit reset request.' });
    }
  });

  // Change own password (authenticated)
  app.post(
    '/api/restaurants/:restaurantId/account/change-password',
    requireRestaurantAuth,
    async (req: TenantAuthRequest, res) => {
      try {
        const auth = req.auth!;
        if (auth.authMethod === 'firebase') {
          res.status(400).json({
            error: 'Google-authenticated accounts manage passwords via Google Account settings.',
          });
          return;
        }
        const currentPassword =
          typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
        const newPassword =
          typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
        if (newPassword.length < 6) {
          res.status(400).json({ error: 'New password must be at least 6 characters.' });
          return;
        }

        const userRows = await db
          .select()
          .from(users)
          .where(eq(users.id, auth.userId))
          .limit(1);
        const user = userRows[0];
        if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
          res.status(401).json({ error: 'Current password is incorrect.' });
          return;
        }

        const newHash = await hashPassword(newPassword);
        await db
          .update(users)
          .set({ passwordHash: newHash, isTestingAccount: false, updatedAt: new Date() })
          .where(eq(users.id, auth.userId));

        res.json({ ok: true });
      } catch (err) {
        console.error('Password update failed:', err);
        res.status(500).json({ error: 'Failed to update password.' });
      }
    },
  );

  // Full role-scoped workspace snapshot
  app.get(
    '/api/restaurants/:restaurantId/snapshot',
    requireRestaurantAuth,
    async (req: TenantAuthRequest, res) => {
      try {
        const snapshot = await getDashboardSnapshot(req.auth!);
        res.json(snapshot);
      } catch (err) {
        console.error('Snapshot fetch failed:', err);
        res.status(500).json({ error: 'Unable to load workspace data.' });
      }
    },
  );

  // Tables: seat customers
  app.post(
    '/api/restaurants/:restaurantId/tables/:tableId/seat',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST']),
    async (req: TenantAuthRequest, res) => {
      try {
        const tableId = Number(req.params['tableId']);
        const guestCount = Number(req.body?.guestCount || 2);
        const customerName = sanitizeText(req.body?.customerName, 80);
        const customerPhone = sanitizeText(req.body?.customerPhone, 30);
        const assignedWaiterId = req.body?.assignedWaiterId
          ? Number(req.body.assignedWaiterId)
          : null;
        const reservationId = req.body?.reservationId
          ? Number(req.body.reservationId)
          : undefined;

        const updated = await seatTable(req.auth!, tableId, {
          guestCount,
          customerName,
          customerPhone,
          assignedWaiterId,
          reservationId,
        });

        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'table:updated', {
          tableId,
          status: updated.status,
        });
        res.json({ table: updated });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to seat table.',
        });
      }
    },
  );

  // Tables: update status
  app.patch(
    '/api/restaurants/:restaurantId/tables/:tableId/status',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST', 'WAITER', 'CLEANING']),
    async (req: TenantAuthRequest, res) => {
      try {
        const auth = req.auth!;
        const tableId = Number(req.params['tableId']);
        const status = sanitizeText(req.body?.status, 32) as TableStatus;
        const validStatuses: TableStatus[] = [
          'AVAILABLE',
          'OCCUPIED',
          'RESERVED',
          'ORDER_IN_PROGRESS',
          'PAYMENT_PENDING',
          'CLEANING_REQUIRED',
        ];
        if (!validStatuses.includes(status)) {
          res.status(400).json({ error: 'Invalid table status.' });
          return;
        }

        if (auth.role === 'CLEANING' && status !== 'AVAILABLE') {
          res.status(403).json({
            error: 'Cleaning staff can only mark cleaned tables as AVAILABLE.',
          });
          return;
        }
        if (
          auth.role === 'WAITER' &&
          !['PAYMENT_PENDING', 'CLEANING_REQUIRED'].includes(status)
        ) {
          res.status(403).json({
            error: 'Waiters can only update tables to PAYMENT_PENDING or CLEANING_REQUIRED.',
          });
          return;
        }

        const updated = await updateTableStatus(auth, tableId, {
          status,
          assignedWaiterId:
            req.body?.assignedWaiterId !== undefined
              ? req.body.assignedWaiterId
                ? Number(req.body.assignedWaiterId)
                : null
              : undefined,
          customerName:
            req.body?.customerName !== undefined
              ? sanitizeText(req.body.customerName, 80)
              : undefined,
          customerPhone:
            req.body?.customerPhone !== undefined
              ? sanitizeText(req.body.customerPhone, 30)
              : undefined,
          guestCount:
            req.body?.guestCount !== undefined ? Number(req.body.guestCount) : undefined,
        });

        wsHub.broadcastToRestaurant(auth.restaurantPublicId, 'table:updated', {
          tableId,
          status: updated.status,
        });
        res.json({ table: updated });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update table status.',
        });
      }
    },
  );

  // Table history
  app.get(
    '/api/restaurants/:restaurantId/tables/:tableId/history',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST']),
    async (req: TenantAuthRequest, res) => {
      try {
        const tableId = Number(req.params['tableId']);
        const history = await getTableHistory(req.auth!, tableId);
        res.json(history);
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to fetch table history.',
        });
      }
    },
  );

  // Orders: create
  app.post(
    '/api/restaurants/:restaurantId/orders',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST', 'WAITER']),
    async (req: TenantAuthRequest, res) => {
      try {
        const tableId = req.body?.tableId ? Number(req.body.tableId) : null;
        const items = Array.isArray(req.body?.items) ? req.body.items : [];
        if (items.length === 0) {
          res.status(400).json({ error: 'Select at least one menu item for the order.' });
          return;
        }

        const result = await createOrder(req.auth!, {
          tableId,
          idempotencyKey: sanitizeText(req.body?.idempotencyKey, 80) || undefined,
          customerName: sanitizeText(req.body?.customerName, 80),
          customerPhone: sanitizeText(req.body?.customerPhone, 30),
          priority: (sanitizeText(req.body?.priority, 20) || 'NORMAL') as OrderPriority,
          discountPaise: Number(req.body?.discountPaise || 0),
          notes: sanitizeText(req.body?.notes, 240),
          items: items.map((item: { menuItemId: unknown; quantity: unknown; specialInstructions?: unknown }) => ({
            menuItemId: Number(item.menuItemId),
            quantity: Number(item.quantity || 1),
            specialInstructions: sanitizeText(item.specialInstructions, 160),
          })),
        });

        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'order:created', {
          orderId: result.order.id,
          orderNumber: result.order.orderNumber,
          duplicate: result.duplicate,
        });
        res.status(result.duplicate ? 200 : 201).json(result);
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to create order.',
        });
      }
    },
  );

  // Orders: update status
  app.patch(
    '/api/restaurants/:restaurantId/orders/:orderId/status',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST', 'KITCHEN', 'WAITER']),
    async (req: TenantAuthRequest, res) => {
      try {
        const auth = req.auth!;
        const orderId = Number(req.params['orderId']);
        const status = sanitizeText(req.body?.status, 24) as OrderStatus;
        const allowed: OrderStatus[] = [
          'PENDING',
          'ACCEPTED',
          'PREPARING',
          'READY',
          'SERVED',
          'COMPLETED',
          'CANCELLED',
        ];
        if (!allowed.includes(status)) {
          res.status(400).json({ error: 'Invalid order status.' });
          return;
        }

        if (
          auth.role === 'KITCHEN' &&
          !['ACCEPTED', 'PREPARING', 'READY', 'COMPLETED'].includes(status)
        ) {
          res.status(403).json({ error: 'Kitchen staff cannot set this order status.' });
          return;
        }
        if (auth.role === 'WAITER' && !['SERVED', 'COMPLETED'].includes(status)) {
          res.status(403).json({ error: 'Waiters can only mark orders SERVED or COMPLETED.' });
          return;
        }

        const updated = await updateOrderStatus(auth, orderId, status);
        wsHub.broadcastToRestaurant(auth.restaurantPublicId, 'order:updated', {
          orderId,
          status: updated.status,
        });
        res.json({ order: updated });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update order status.',
        });
      }
    },
  );

  // Order item status (Kitchen individual item tracking)
  app.patch(
    '/api/restaurants/:restaurantId/orders/:orderId/items/:itemId/status',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'KITCHEN']),
    async (req: TenantAuthRequest, res) => {
      try {
        const orderId = Number(req.params['orderId']);
        const itemId = Number(req.params['itemId']);
        const status = sanitizeText(req.body?.status, 24) as OrderStatus;
        const result = await updateOrderItemStatus(req.auth!, orderId, itemId, status);
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'order:updated', {
          orderId,
          itemId,
          status,
        });
        res.json(result);
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update item status.',
        });
      }
    },
  );

  // Reservations
  app.post(
    '/api/restaurants/:restaurantId/reservations',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST']),
    async (req: TenantAuthRequest, res) => {
      try {
        const customerName = sanitizeText(req.body?.customerName, 80);
        const customerPhone = sanitizeText(req.body?.customerPhone, 30);
        const guestCount = Number(req.body?.guestCount || 2);
        const reservedFor = sanitizeText(req.body?.reservedFor, 40);
        if (!customerName || !customerPhone || !reservedFor) {
          res.status(400).json({ error: 'Guest name, phone, and reservation time are required.' });
          return;
        }

        const created = await createReservation(req.auth!, {
          tableId: req.body?.tableId ? Number(req.body.tableId) : null,
          customerName,
          customerPhone,
          guestCount,
          reservedFor,
          notes: sanitizeText(req.body?.notes, 200),
        });

        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'reservation:created', {
          reservationId: created.id,
        });
        res.status(201).json({ reservation: created });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to create reservation.',
        });
      }
    },
  );

  app.patch(
    '/api/restaurants/:restaurantId/reservations/:reservationId/status',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST']),
    async (req: TenantAuthRequest, res) => {
      try {
        const reservationId = Number(req.params['reservationId']);
        const status = sanitizeText(req.body?.status, 20) as
          | 'CONFIRMED'
          | 'SEATED'
          | 'COMPLETED'
          | 'CANCELLED';
        const updated = await updateReservationStatus(req.auth!, reservationId, status);
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'table:updated', {
          reservationId,
          status,
        });
        res.json({ reservation: updated });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update reservation.',
        });
      }
    },
  );

  // Service Requests (Waiter calls & Cleaning requests)
  app.post(
    '/api/restaurants/:restaurantId/service-requests',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST', 'WAITER']),
    async (req: TenantAuthRequest, res) => {
      try {
        const tableId = Number(req.body?.tableId);
        const requestType = sanitizeText(req.body?.requestType, 20) as ServiceRequestType;
        if (!tableId || !['WAITER', 'CLEANING'].includes(requestType)) {
          res.status(400).json({ error: 'Valid tableId and requestType are required.' });
          return;
        }

        const created = await createServiceRequest(req.auth!, {
          tableId,
          requestType,
          priority: (sanitizeText(req.body?.priority, 20) || 'NORMAL') as OrderPriority,
          message: sanitizeText(req.body?.message, 200),
        });

        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'service_request:created', {
          requestId: created.id,
          requestType,
        });
        res.status(201).json({ serviceRequest: created });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to create service request.',
        });
      }
    },
  );

  app.patch(
    '/api/restaurants/:restaurantId/service-requests/:requestId/status',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST', 'WAITER', 'CLEANING']),
    async (req: TenantAuthRequest, res) => {
      try {
        const requestId = Number(req.params['requestId']);
        const status = sanitizeText(req.body?.status, 20) as ServiceRequestStatus;
        if (!['REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(status)) {
          res.status(400).json({ error: 'Invalid service request status.' });
          return;
        }

        const updated = await updateServiceRequestStatus(req.auth!, requestId, status);
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'service_request:updated', {
          requestId,
          status: updated.status,
          requestType: updated.requestType,
        });
        res.json({ serviceRequest: updated });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update service request.',
        });
      }
    },
  );

  // Billing & Payment (Admin + Receptionist only — Cleaning & Kitchen excluded!)
  app.post(
    '/api/restaurants/:restaurantId/orders/:orderId/pay',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'RECEPTIONIST']),
    async (req: TenantAuthRequest, res) => {
      try {
        const orderId = Number(req.params['orderId']);
        const method = (sanitizeText(req.body?.method, 20) || 'UPI') as PaymentMethod;
        const markCleaning = req.body?.markTableCleaningRequired !== false;
        const payment = await recordOrderPayment(req.auth!, orderId, method, markCleaning);

        wsHub.broadcastToRestaurant(
          req.auth!.restaurantPublicId,
          'payment:completed',
          { orderId, paymentId: payment.id },
          ['ADMIN', 'RECEPTIONIST', 'WAITER'],
        );
        if (markCleaning) {
          wsHub.broadcastToRestaurant(
            req.auth!.restaurantPublicId,
            'service_request:created',
            { requestType: 'CLEANING' },
            ['ADMIN', 'RECEPTIONIST', 'CLEANING'],
          );
        }
        res.json({ payment });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to process payment.',
        });
      }
    },
  );

  // Menu Management
  app.post(
    '/api/restaurants/:restaurantId/menu/categories',
    requireRestaurantAuth,
    requireRoles(['ADMIN']),
    async (req: TenantAuthRequest, res) => {
      try {
        const name = sanitizeText(req.body?.name, 60);
        if (!name) {
          res.status(400).json({ error: 'Category name is required.' });
          return;
        }
        const category = await createMenuCategory(req.auth!, name);
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'menu:updated', {
          categoryId: category.id,
        });
        res.status(201).json({ category });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to create menu category.',
        });
      }
    },
  );

  app.post(
    '/api/restaurants/:restaurantId/menu/items',
    requireRestaurantAuth,
    requireRoles(['ADMIN']),
    async (req: TenantAuthRequest, res) => {
      try {
        const categoryId = Number(req.body?.categoryId);
        const name = sanitizeText(req.body?.name, 80);
        const description = sanitizeText(req.body?.description, 200);
        const pricePaise = Math.round(Number(req.body?.priceRupees || 0) * 100);
        const prepTimeMinutes = Number(req.body?.prepTimeMinutes || 15);
        const isVeg = req.body?.isVeg !== false;

        if (!categoryId || !name || pricePaise <= 0) {
          res.status(400).json({ error: 'Category, item name, and valid price are required.' });
          return;
        }

        const item = await createMenuItem(req.auth!, {
          categoryId,
          name,
          description,
          pricePaise,
          prepTimeMinutes,
          isVeg,
        });
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'menu:updated', {
          itemId: item.id,
        });
        res.status(201).json({ item });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to create menu item.',
        });
      }
    },
  );

  app.patch(
    '/api/restaurants/:restaurantId/menu/items/:itemId/availability',
    requireRestaurantAuth,
    requireRoles(['ADMIN', 'KITCHEN']),
    async (req: TenantAuthRequest, res) => {
      try {
        const itemId = Number(req.params['itemId']);
        const isAvailable = Boolean(req.body?.isAvailable);
        const item = await toggleMenuItemAvailability(req.auth!, itemId, isAvailable);
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'menu:updated', {
          itemId,
          isAvailable,
        });
        res.json({ item });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update item availability.',
        });
      }
    },
  );

  // Staff Management (Admin only)
  app.post(
    '/api/restaurants/:restaurantId/staff',
    requireRestaurantAuth,
    requireRoles(['ADMIN']),
    async (req: TenantAuthRequest, res) => {
      try {
        const username = sanitizeText(req.body?.username, 50);
        const password = typeof req.body?.password === 'string' ? req.body.password : '';
        const fullName = sanitizeText(req.body?.fullName, 80);
        const email = sanitizeText(req.body?.email, 120);
        const phone = sanitizeText(req.body?.phone, 30);
        const roleCode = sanitizeText(req.body?.roleCode, 20) as RoleCode;
        const shift = sanitizeText(req.body?.shift, 30) || 'Day';

        if (
          !username ||
          password.length < 6 ||
          !fullName ||
          !email ||
          !['ADMIN', 'RECEPTIONIST', 'KITCHEN', 'WAITER', 'CLEANING'].includes(roleCode)
        ) {
          res.status(400).json({
            error: 'Valid username, 6+ char password, full name, email, and role are required.',
          });
          return;
        }

        const created = await createStaffMember(req.auth!, {
          username,
          password,
          fullName,
          email,
          phone,
          roleCode,
          shift,
        });
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'staff:updated', {
          memberId: created.id,
        });
        res.status(201).json({ member: created });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to create staff account.',
        });
      }
    },
  );

  app.patch(
    '/api/restaurants/:restaurantId/staff/:memberId',
    requireRestaurantAuth,
    requireRoles(['ADMIN']),
    async (req: TenantAuthRequest, res) => {
      try {
        const memberId = Number(req.params['memberId']);
        const roleCode = req.body?.roleCode
          ? (sanitizeText(req.body.roleCode, 20) as RoleCode)
          : undefined;
        const shift = req.body?.shift ? sanitizeText(req.body.shift, 30) : undefined;
        const isActive =
          req.body?.isActive !== undefined ? Boolean(req.body.isActive) : undefined;
        const newPassword =
          typeof req.body?.newPassword === 'string' && req.body.newPassword.length > 0
            ? req.body.newPassword
            : undefined;

        const updated = await updateStaffMember(req.auth!, memberId, {
          roleCode,
          shift,
          isActive,
          newPassword,
        });
        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'staff:updated', {
          memberId,
        });
        res.json({ member: updated });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update staff account.',
        });
      }
    },
  );

  // Restaurant Settings (Admin only)
  app.patch(
    '/api/restaurants/:restaurantId/settings',
    requireRestaurantAuth,
    requireRoles(['ADMIN']),
    async (req: TenantAuthRequest, res) => {
      try {
        const updated = await updateRestaurantSettings(req.auth!, {
          name: req.body?.name ? sanitizeText(req.body.name, 80) : undefined,
          cuisineType: req.body?.cuisineType
            ? sanitizeText(req.body.cuisineType, 60)
            : undefined,
          address: req.body?.address !== undefined ? sanitizeText(req.body.address, 160) : undefined,
          city: req.body?.city !== undefined ? sanitizeText(req.body.city, 60) : undefined,
          phone: req.body?.phone !== undefined ? sanitizeText(req.body.phone, 30) : undefined,
          email: req.body?.email !== undefined ? sanitizeText(req.body.email, 120) : undefined,
          taxRatePercent:
            req.body?.taxRatePercent !== undefined
              ? Math.max(0, Math.min(30, Number(req.body.taxRatePercent)))
              : undefined,
          serviceChargePercent:
            req.body?.serviceChargePercent !== undefined
              ? Math.max(0, Math.min(25, Number(req.body.serviceChargePercent)))
              : undefined,
          openingHours:
            req.body?.openingHours !== undefined
              ? sanitizeText(req.body.openingHours, 80)
              : undefined,
          soundNotificationsEnabled:
            req.body?.soundNotificationsEnabled !== undefined
              ? Boolean(req.body.soundNotificationsEnabled)
              : undefined,
        });

        wsHub.broadcastToRestaurant(req.auth!.restaurantPublicId, 'settings:updated', {});
        res.json({ restaurant: updated });
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update restaurant settings.',
        });
      }
    },
  );

  // Mark notifications as read
  app.post(
    '/api/restaurants/:restaurantId/notifications/read',
    requireRestaurantAuth,
    async (req: TenantAuthRequest, res) => {
      try {
        const result = await markNotificationsRead(req.auth!);
        res.json(result);
      } catch (err) {
        res.status(500).json({ error: 'Unable to mark notifications as read.' });
      }
    },
  );

  const server = http.createServer(app);
  if (process.env['VERCEL'] !== '1') wsHub.attach(server);

  const isProd = process.env['VERCEL'] === '1' || process.env['NODE_ENV'] === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/') || req.originalUrl.startsWith('/ws')) {
        return next();
      }
      try {
        const htmlPath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(htmlPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.originalUrl.startsWith('/api/') || req.originalUrl.startsWith('/ws')) {
        return next();
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  // Vercel invokes the Express app as a serverless function; only local Node runs listen().
  if (process.env['VERCEL'] !== '1') {
    server.listen(PORT, HOST, () => {
      console.log(`API Restaurant server running at http://${HOST}:${PORT}`);
    });
  }
}

export const serverReady = startServer();
