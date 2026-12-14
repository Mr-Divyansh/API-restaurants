import type { IncomingMessage, Server as HttpServer } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import { adminAuth } from '../lib/firebase-admin.ts';
import { verifySessionToken, normalizePublicRestaurantId } from '../utils/security.ts';
import { db } from '../db/index.ts';
import { restaurantMembers, restaurants, users } from '../db/schema.ts';
import { and, eq } from 'drizzle-orm';
import type { RoleCode } from '../types/saas.ts';

interface ConnectedClient {
  ws: WebSocket;
  restaurantPublicId: string;
  restaurantId: number;
  userId: number;
  role: RoleCode;
}

class RestaurantRealtimeHub {
  private wss: WebSocketServer | null = null;
  private rooms = new Map<string, Set<ConnectedClient>>();

  attach(server: HttpServer): void {
    if (this.wss) return;
    this.wss = new WebSocketServer({ noServer: true });

    server.on('upgrade', async (req: IncomingMessage, socket, head) => {
      try {
        const url = new URL(req.url || '/', 'http://localhost');
        if (url.pathname !== '/ws') {
          return;
        }

        const restaurantPublicId = normalizePublicRestaurantId(
          url.searchParams.get('restaurantId') || '',
        );
        if (!restaurantPublicId) {
          socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
          socket.destroy();
          return;
        }

        const authResult = await this.authenticateUpgrade(req, url, restaurantPublicId);
        if (!authResult) {
          socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
          socket.destroy();
          return;
        }

        this.wss!.handleUpgrade(req, socket, head, (ws) => {
          const client: ConnectedClient = {
            ws,
            restaurantPublicId: authResult.restaurantPublicId,
            restaurantId: authResult.restaurantId,
            userId: authResult.userId,
            role: authResult.role,
          };

          let room = this.rooms.get(client.restaurantPublicId);
          if (!room) {
            room = new Set();
            this.rooms.set(client.restaurantPublicId, room);
          }
          room.add(client);

          ws.send(
            JSON.stringify({
              type: 'ws:connected',
              restaurantId: client.restaurantPublicId,
              role: client.role,
              timestamp: new Date().toISOString(),
            }),
          );

          ws.on('close', () => {
            const existingRoom = this.rooms.get(client.restaurantPublicId);
            if (existingRoom) {
              existingRoom.delete(client);
              if (existingRoom.size === 0) {
                this.rooms.delete(client.restaurantPublicId);
              }
            }
          });

          ws.on('error', () => {
            ws.close();
          });
        });
      } catch {
        socket.destroy();
      }
    });
  }

  private async authenticateUpgrade(
    req: IncomingMessage,
    url: URL,
    restaurantPublicId: string,
  ): Promise<{ restaurantPublicId: string; restaurantId: number; userId: number; role: RoleCode } | null> {
    // 1. Try signed HTTP-only session cookie
    const cookieHeader = req.headers.cookie || '';
    const cookies = Object.fromEntries(
      cookieHeader
        .split(';')
        .map((c) => c.trim())
        .filter(Boolean)
        .map((c) => {
          const idx = c.indexOf('=');
          return idx === -1
            ? [c, '']
            : [decodeURIComponent(c.slice(0, idx)), decodeURIComponent(c.slice(idx + 1))];
        }),
    );

    const sessionCookie = cookies['api_rest_session'];
    if (sessionCookie) {
      const parsed = verifySessionToken(sessionCookie);
      if (parsed && parsed.pub === restaurantPublicId) {
        return {
          restaurantPublicId,
          restaurantId: parsed.rid,
          userId: parsed.sub,
          role: parsed.role as RoleCode,
        };
      }
    }

    // 2. Fallback: Firebase ID token passed via query param for bearer-only clients
    const token = url.searchParams.get('token');
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        const restRows = await db
          .select()
          .from(restaurants)
          .where(eq(restaurants.publicId, restaurantPublicId))
          .limit(1);
        const restaurant = restRows[0];
        if (!restaurant) return null;

        const userRows = await db
          .select()
          .from(users)
          .where(eq(users.uid, decoded.uid))
          .limit(1);
        const user = userRows[0];
        if (!user) return null;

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
        if (!member) return null;

        return {
          restaurantPublicId,
          restaurantId: restaurant.id,
          userId: user.id,
          role: member.roleCode as RoleCode,
        };
      } catch {
        return null;
      }
    }

    return null;
  }

  broadcastToRestaurant(
    restaurantPublicId: string,
    eventType: string,
    payload: Record<string, unknown>,
    allowedRoles?: RoleCode[],
  ): void {
    const room = this.rooms.get(restaurantPublicId);
    if (!room || room.size === 0) return;

    const message = JSON.stringify({
      type: eventType,
      restaurantId: restaurantPublicId,
      payload,
      timestamp: new Date().toISOString(),
    });

    for (const client of room) {
      if (client.ws.readyState !== WebSocket.OPEN) continue;
      if (allowedRoles && !allowedRoles.includes(client.role)) continue;
      client.ws.send(message);
    }
  }
}

export const wsHub = new RestaurantRealtimeHub();
