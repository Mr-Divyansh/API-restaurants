import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Request, Response } from 'express';
import { app, serverReady } from '../server.ts';

// Vercel's catch-all function forwards every /api/* request to the existing
// Express routes. The app is initialized once per warm serverless instance.
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  try {
    await serverReady;
    app(req as Request, res as Response);
  } catch (error) {
    console.error('API initialization failed:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API initialization failed.' }));
    }
  }
}
