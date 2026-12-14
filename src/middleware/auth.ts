import type { NextFunction, Request, Response } from 'express';
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { ensureDatabaseSeeded, isDevelopmentTestingMode } from '../db/seed.ts';
import { restaurantMembers, restaurants, roles, users } from '../db/schema.ts';
import {
  isValidPublicRestaurantId,
  normalizePublicRestaurantId,
  verifySessionToken,
} from '../utils/security.ts';
import type { AuthSessionUser, RoleCode } from '../types/saas.ts';

export interface AuthenticatedContext {
  userId: number;
  restaurantId: number;
  restaurantPublicId: string;
  restaurantName: string;
  role: RoleCode;
  staffCode: string;
  username: string | null;
  email: string;
  fullName: string;
  authMethod: 'session' | 'firebase';
}

export interface TenantAuthRequest extends Request {
  auth?: AuthenticatedContext;
}

export const SESSION_COOKIE_NAME = 'api_rest_session';

export function buildCookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    secure: true,
    sameSite: 'none' as const,
    partitioned: true,
    path: '/',
    maxAge: maxAgeMs,
  };
}

/**
 * Validates Origin/Host or X-Requested-With header on cookie-authenticated
 * state-changing requests to defend against CSRF.
 */
export function verifyCsrfForCookies(req: Request): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
  if (req.headers.authorization?.startsWith('Bearer ')) return true;

  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'XMLHttpRequest') return true;

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  return false;
}

export async function requireRestaurantAuth(
  req: TenantAuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await ensureDatabaseSeeded();

    const rawParam = req.params['restaurantId'] || '';
    const publicId = normalizePublicRestaurantId(rawParam);
    if (!isValidPublicRestaurantId(publicId)) {
      res.status(400).json({ error: 'Invalid restaurant identifier format.' });
      return;
    }

    const restRows = await db
      .select()
      .from(restaurants)
      .where(and(eq(restaurants.publicId, publicId), eq(restaurants.isActive, true)))
      .limit(1);

    const restaurant = restRows[0];
    if (!restaurant) {
      res.status(404).json({ error: 'Restaurant workspace not found.' });
      return;
    }

    // 1. Check Bearer Firebase ID Token
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const idToken = authHeader.slice('Bearer '.length).trim();
      if (!idToken) {
        res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
        return;
      }

      try {
        // Load Firebase Admin only for Google-token requests. Its optional JWKS/Jose
        // dependency chain is not needed for username/password session authentication.
        const { adminAuth } = await import('../lib/firebase-admin.ts');
        const decoded = await adminAuth.verifyIdToken(idToken);
        const email = decoded.email || `${decoded.uid}@firebase.local`;
        const fullName = decoded.name || email.split('@')[0] || 'Restaurant User';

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

        const user = upsertedUsers[0];

        // Look up membership strictly scoped to this restaurant
        let memberRows = await db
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

        // In dev testing mode for K7X9P2A only, allow Google Sign-In tester auto-enrollment as ADMIN
        if (
          memberRows.length === 0 &&
          isDevelopmentTestingMode() &&
          restaurant.publicId === 'K7X9P2A'
        ) {
          const adminRoleRows = await db
            .select()
            .from(roles)
            .where(eq(roles.code, 'ADMIN'))
            .limit(1);
          if (adminRoleRows[0]) {
            memberRows = await db
              .insert(restaurantMembers)
              .values({
                restaurantId: restaurant.id,
                userId: user.id,
                roleId: adminRoleRows[0].id,
                roleCode: 'ADMIN',
                staffCode: `GGL-${user.id}`,
                shift: 'Full Day',
                isActive: true,
              })
              .onConflictDoNothing()
              .returning();

            if (memberRows.length === 0) {
              memberRows = await db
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
            }
          }
        }

        const member = memberRows[0];
        if (!member) {
          res.status(403).json({
            error:
              'Forbidden: Your account does not belong to this restaurant workspace.',
          });
          return;
        }

        req.auth = {
          userId: user.id,
          restaurantId: restaurant.id,
          restaurantPublicId: restaurant.publicId,
          restaurantName: restaurant.name,
          role: member.roleCode as RoleCode,
          staffCode: member.staffCode,
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          authMethod: 'firebase',
        };
        next();
        return;
      } catch (err) {
        console.error('Firebase token verification failed:', err);
        res.status(401).json({ error: 'Session expired or invalid authentication token.' });
        return;
      }
    }

    // 2. Check signed HTTP-only session cookie
    const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (!cookieToken) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }

    if (!verifyCsrfForCookies(req)) {
      res.status(403).json({ error: 'CSRF check failed for request origin.' });
      return;
    }

    const parsed = verifySessionToken(cookieToken);
    if (!parsed) {
      res.clearCookie(SESSION_COOKIE_NAME, buildCookieOptions(0));
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }

    // Enforce tenant isolation: cookie restaurant MUST match URL restaurant
    if (parsed.rid !== restaurant.id || parsed.pub !== restaurant.publicId) {
      res.status(403).json({
        error:
          'Tenant isolation violation: Active session is not authorized for this restaurant.',
      });
      return;
    }

    const userAndMember = await db
      .select({
        userId: users.id,
        username: users.username,
        email: users.email,
        fullName: users.fullName,
        userActive: users.isActive,
        roleCode: restaurantMembers.roleCode,
        staffCode: restaurantMembers.staffCode,
        memberActive: restaurantMembers.isActive,
      })
      .from(restaurantMembers)
      .innerJoin(users, eq(restaurantMembers.userId, users.id))
      .where(
        and(
          eq(restaurantMembers.restaurantId, restaurant.id),
          eq(restaurantMembers.userId, parsed.sub),
        ),
      )
      .limit(1);

    const record = userAndMember[0];
    if (!record || !record.userActive || !record.memberActive) {
      res.clearCookie(SESSION_COOKIE_NAME, buildCookieOptions(0));
      res.status(401).json({ error: 'Account inactive or access revoked.' });
      return;
    }

    req.auth = {
      userId: record.userId,
      restaurantId: restaurant.id,
      restaurantPublicId: restaurant.publicId,
      restaurantName: restaurant.name,
      role: record.roleCode as RoleCode,
      staffCode: record.staffCode,
      username: record.username,
      email: record.email,
      fullName: record.fullName,
      authMethod: 'session',
    };
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ error: 'Unable to verify workspace authentication.' });
  }
}

export function requireRoles(allowedRoles: RoleCode[]) {
  return (req: TenantAuthRequest, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.auth.role)) {
      res.status(403).json({
        error: `Access denied for role ${req.auth.role}.`,
      });
      return;
    }
    next();
  };
}

export function toSessionUserDto(ctx: AuthenticatedContext): AuthSessionUser {
  return {
    id: ctx.userId,
    username: ctx.username,
    email: ctx.email,
    fullName: ctx.fullName,
    role: ctx.role,
    staffCode: ctx.staffCode,
    restaurantPublicId: ctx.restaurantPublicId,
    restaurantName: ctx.restaurantName,
    authMethod: ctx.authMethod,
    isTestingMode: isDevelopmentTestingMode(),
  };
}
