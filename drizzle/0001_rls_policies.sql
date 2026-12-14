-- Row Level Security (RLS) migration for tenant-owned operational tables
-- Ensures database-level isolation scoped to app.current_restaurant_id

DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'tables', 'menu_categories', 'menu_items', 'orders', 'order_items',
    'reservations', 'service_requests', 'notifications', 'payments', 'audit_logs'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I USING (restaurant_id = NULLIF(current_setting(''app.current_restaurant_id'', true), '''')::integer) WITH CHECK (restaurant_id = NULLIF(current_setting(''app.current_restaurant_id'', true), '''')::integer)',
      tbl
    );
  END LOOP;
END $$;
