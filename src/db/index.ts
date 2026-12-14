import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const databaseUrl = process.env['DATABASE_URL'];
    const useSsl = Boolean(databaseUrl) || process.env['SQL_SSL'] === 'true';

    global._postgresPool = new Pool({
      // DATABASE_URL is the preferred Supabase connection method.
      // Keep the individual SQL_* variables as a backwards-compatible fallback.
      ...(databaseUrl
        ? { connectionString: databaseUrl }
        : {
            host: process.env['SQL_HOST'],
            port: Number(process.env['SQL_PORT'] || 5432),
            user: process.env['SQL_USER'],
            password: process.env['SQL_PASSWORD'],
            database: process.env['SQL_DB_NAME'],
          }),
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
      max: 10,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });

export type DbOrTx = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Sets transaction-local PostgreSQL tenant context (`app.current_restaurant_id`)
 * so PostgreSQL Row Level Security policies isolate queries at the database layer.
 */
export async function withTenantContext<T>(
  restaurantId: number,
  fn: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT set_config('app.current_restaurant_id', ${String(restaurantId)}, true)`,
    );
    return fn(tx);
  });
}
