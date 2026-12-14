# System Architecture — Initial Proposal

**Status:** Conceptual; no stack or architecture has been approved.

## 1. Product surfaces

The platform is expected to contain:
- Public marketing website.
- Restaurant customer ordering experience.
- Chef dashboard.
- Owner dashboard.
- Restaurant management panel.
- Platform Super Admin panel.
- Backend API and data services.

These may share a codebase or be separated into applications after technical evaluation.

## 2. Multi-tenancy requirement

Every restaurant is a tenant. Tenant-owned records must be scoped to the correct tenant.

Potential tenant-owned entities:
- Restaurant profile and settings.
- Users and memberships.
- Tables and QR references.
- Menu categories and items.
- Orders and order items.
- Payments and invoices.
- Inventory and stock movements.
- Offers and reservations.
- Reports and operational events.

The implementation must prevent cross-tenant data access at the API and database layers. Hiding another tenant's data only in the frontend is not sufficient.

## 3. Conceptual components

- Identity and access management.
- Tenant/restaurant configuration.
- Menu service.
- Table and QR service.
- Order management.
- Kitchen workflow.
- POS and billing.
- Payment integration.
- Inventory.
- Notifications.
- Reporting.
- Subscription and platform administration.
- Audit logging.

These are logical boundaries, not a final microservices decision. A modular monolith may be simpler for an initial release; evaluate based on team capability and operational cost.

## 4. Suggested high-level request flow

Customer browser / staff interface  
→ HTTPS application/API  
→ Authentication and authorization  
→ Tenant context resolution  
→ Business rules  
→ Database and supported integrations

Never trust a tenant ID supplied by the browser without validating the user's membership and access.

## 5. Architecture decisions not made

- Frontend framework.
- Backend language/framework.
- Database engine.
- ORM/data access approach.
- Authentication provider.
- Hosting provider.
- File/image storage.
- Realtime transport.
- Queue/background job system.
- Logging and monitoring.
- Payment provider.
- Email/SMS/WhatsApp provider.

## 6. Architecture principles

- Secure by default.
- Tenant isolation by design.
- Simple deployable architecture for the initial team.
- Clear module boundaries.
- Explicit order state transitions.
- Auditable financial and inventory actions.
- Backups and recovery designed before production.
- Avoid premature microservices.
