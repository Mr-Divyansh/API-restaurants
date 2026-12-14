# Suggested Development Roadmap

This roadmap is a planning proposal, not a commitment or a statement of completed work.

## Phase 0 — Product and technical foundation
- Approve PRD and initial-release scope.
- Confirm user roles and permissions.
- Select stack and hosting.
- Choose database and tenant isolation strategy.
- Define environments and source-control workflow.
- Review open-source candidates and licenses.

**Exit criteria:** decisions documented and implementation plan approved.

## Phase 1 — Public marketing website
- Build responsive public homepage.
- Add About, Product, Features, Pricing and Contact pages in later iterations.
- Add enquiry/demo flow.
- Connect form to a secure backend when available.
- Add privacy and terms pages before public launch.

**Exit criteria:** responsive pages reviewed, forms integrated and tested, SEO basics complete.

## Phase 2 — Tenant foundation and authentication
- Create tenant model.
- Create user identity and membership model.
- Implement authentication.
- Implement role-based access control.
- Enforce tenant data isolation.
- Add audit logging for sensitive actions.

**Exit criteria:** automated tests demonstrate that one tenant cannot access another tenant's data.

## Phase 3 — Restaurant setup and menu
- Restaurant profile and settings.
- Menu categories and items.
- Item variants/customizations.
- Availability and out-of-stock controls.
- Table setup and QR code generation.

## Phase 4 — Ordering and kitchen workflow
- Customer menu experience.
- Cart and order submission.
- Order state machine.
- Chef dashboard.
- Kitchen order ticket workflow.
- Manual order entry.
- Cancellation and rejection policies.

## Phase 5 — POS, billing and payments
- Billing workflow.
- Tax and invoice rules.
- Payment integration after provider selection.
- Reconciliation and refund/error handling.
- Receipts and print support where required.

## Phase 6 — Inventory and operations
- Stock-in and stock-out.
- Stock adjustments.
- Low-stock thresholds.
- Service requests.
- Offers and discounts.
- Reservations if approved.

## Phase 7 — Owner reporting and Super Admin
- Sales summaries and reports.
- Popular items.
- Tenant administration.
- Subscription and trial management.
- Platform-level analytics.

## Phase 8 — Hardening and launch
- Security review.
- Load and performance testing.
- Backup and restore testing.
- Monitoring and alerting.
- User acceptance testing with pilot restaurants.
- Production deployment and operational runbooks.

## Release gates

Do not move a phase to complete based only on UI screenshots. Require working implementation, tests, review and documented acceptance criteria.
