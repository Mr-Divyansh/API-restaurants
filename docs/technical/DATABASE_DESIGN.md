# Database Design — Initial Domain Model

**Status:** Conceptual only. No database engine, schema or migrations have been selected or implemented.

## Core entities to evaluate

### Platform and tenancy
- `tenants` / `restaurants`
- `tenant_settings`
- `domains` (if custom domains are supported)
- `subscription_plans`
- `tenant_subscriptions`
- `trial_periods`

### Identity and authorization
- `users`
- `tenant_memberships`
- `roles`
- `permissions`
- `role_permissions`
- `sessions` or provider-managed identity records

### Restaurant setup
- `restaurant_tables`
- `table_qr_codes`
- `menu_categories`
- `menu_items`
- `menu_item_variants`
- `modifier_groups`
- `modifier_options`

### Ordering and kitchen
- `orders`
- `order_items`
- `order_item_modifiers`
- `order_status_events`
- `kitchen_tickets`
- `service_requests`

### Billing and payment
- `invoices`
- `invoice_items`
- `payments`
- `payment_events`
- `tax_rules`
- `discounts`

### Inventory
- `inventory_items`
- `inventory_movements`
- `stock_alert_rules`
- `suppliers` (if approved)

### Operations and reporting
- `reservations`
- `offers`
- `audit_logs`
- `notifications`

## Important data rules

1. Tenant-owned records must include or inherit a verified tenant relationship.
2. Define foreign keys and deletion behavior deliberately.
3. Use decimal-safe representations for money; do not use floating-point arithmetic for financial totals.
4. Store timestamps consistently and display them in the restaurant's configured timezone.
5. Record who performed sensitive changes.
6. Preserve order and payment history according to retention policy.
7. Use idempotency protection for order/payment creation where appropriate.
8. Do not store raw card data.
9. Decide whether menu item names/prices are snapshotted into order items so historical orders remain accurate after menu edits.
10. Define inventory movement as an append-only or auditable ledger where practical.

## Decisions needed before schema implementation

- Tenant isolation model.
- User membership model.
- Soft delete vs hard delete rules.
- Currency and tax representation.
- Order lifecycle.
- Payment lifecycle.
- Inventory deduction timing.
- Data retention and export requirements.
- Reservation model.
