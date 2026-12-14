# Product Requirements Document (PRD)

**Product:** API Restaurant  
**Team:** API Devs  
**Document status:** Draft for planning  
**Last updated:** 14 December 2026

## 1. Product summary

API Restaurant is a web-based, multi-restaurant SaaS platform intended to digitize restaurant ordering and daily operations. Each restaurant should have its own account, menu, tables, orders, billing records, QR codes, staff workflows and operational data.

The platform should support customer self-ordering through table QR codes as well as manual order entry by restaurant staff.

## 2. Problem statement

Restaurants may manage customer orders, kitchen communication, billing, tables and stock through disconnected or manual processes. This can make operations harder to coordinate and information harder to review.

API Restaurant aims to bring important workflows into a connected platform with role-appropriate interfaces.

## 3. Goals

- Provide a digital menu and QR-based ordering experience.
- Help kitchen staff organize incoming orders and preparation states.
- Help restaurant staff manage tables, orders and billing workflows.
- Give owners visibility into sales and operational information.
- Support inventory tracking and low-stock awareness.
- Allow API Devs to manage multiple restaurant tenants and SaaS subscriptions.
- Build a foundation that can be expanded without mixing one restaurant's data with another's.

## 4. Non-goals for the initial scope

The following are not part of the initial development scope unless explicitly approved later:

- Customer-facing live order tracking.
- Advanced staff management and complex role hierarchy.
- Dedicated Android application.
- Advanced split-bill functionality.
- Any unconfirmed third-party integration.
- Automated accounting or tax filing.
- Guaranteed payment gateway availability.

## 5. User groups and interfaces

### 5.1 Customer Website

Customers should be able to:
- Open a restaurant's digital menu from a QR code.
- Browse menu categories and food items.
- View item descriptions and prices.
- Choose available customizations.
- Add items to a cart.
- Add order notes such as food preferences.
- Place an order.
- Request waiter assistance.
- Use supported online/UPI payment options if configured by the restaurant.
- Use supported languages where enabled.

### 5.2 Chef Dashboard

Kitchen users should be able to:
- View new orders.
- View order details and customer notes.
- Move orders through configured preparation states.
- Mark orders as ready.
- Reject or cancel orders only where the restaurant's policy permits, with a reason recorded.

### 5.3 Restaurant Owner Dashboard

Owners should be able to:
- Review revenue and sales summaries.
- Review daily sales reports.
- Identify popular menu items.
- Review inventory information.
- Access restaurant analytics and reports.

### 5.4 Restaurant Management Panel

Authorized restaurant users should be able to:
- Manage tables.
- Manage menu categories and food items.
- Manage inventory and stock movements.
- Review staff service requests.
- Manage offers and discounts.
- Manage restaurant operating settings.
- Manage reservations if the feature is enabled.
- Enter orders manually for customers who do not use QR ordering.

### 5.5 API Restaurant Super Admin

Authorized API Devs administrators should be able to:
- View and manage registered restaurant tenants.
- Manage subscription plans.
- Track trial periods.
- Review platform-level subscription and revenue information.
- Manage platform configuration and access.

## 6. Functional requirements

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-001 | Each restaurant has a separate tenant account and data scope | Must | Planned |
| FR-002 | Customer can open a restaurant menu using a table QR code | Must | Planned |
| FR-003 | Customer can browse categories and food items | Must | Planned |
| FR-004 | Customer can customize eligible food items | Must | Planned |
| FR-005 | Customer can add special instructions to an order | Must | Planned |
| FR-006 | Customer can submit an order | Must | Planned |
| FR-007 | Chef dashboard displays incoming orders | Must | Planned |
| FR-008 | Chef can update preparation status | Must | Planned |
| FR-009 | Staff can create orders manually | Must | Planned |
| FR-010 | Restaurant can manage tables | Must | Planned |
| FR-011 | Restaurant can manage menu items and availability | Must | Planned |
| FR-012 | Restaurant can manage stock in/out | Must | Planned |
| FR-013 | Low-stock alerts can be configured | Should | Planned |
| FR-014 | Billing/POS workflow is supported | Must | Planned |
| FR-015 | KOT workflow is supported | Must | Planned |
| FR-016 | Waiter/service requests can be created and managed | Should | Planned |
| FR-017 | Owner can view sales summaries and reports | Should | Planned |
| FR-018 | Coupons/offers can be configured | Could | Planned |
| FR-019 | Reservations can be managed | Could | Planned |
| FR-020 | Platform admin can manage tenants and plans | Must | Planned |
| FR-021 | Customer order cancellation window is configurable and policy-driven | Should | Planned |
| FR-022 | Payment options can be enabled per restaurant | Should | Planned |
| FR-023 | Multi-language content can be configured | Could | Planned |

Priority definitions: **Must** = required for the agreed initial product; **Should** = important but may be sequenced; **Could** = optional or later. Priorities are proposed and require team approval.

## 7. Business rules requiring decisions

- Customer cancellation is currently described as allowed within two minutes. Confirm whether the window starts at order submission and whether cancellation is blocked once preparation starts.
- Chef rejection/cancellation must record a reason and may require owner/manager authorization.
- Order status names and allowed transitions must be finalized.
- Payment status must be distinct from kitchen/order status.
- Table QR codes must identify a restaurant and table without exposing sensitive tenant data.
- Inventory deduction timing must be decided (order accepted, preparation started or order completed).
- Taxes, service charges, discounts and rounding rules must be configurable and legally reviewed for the target market.
- Trial length is planned as three months; activation rules and billing start date need confirmation.

## 8. Non-functional requirements

### Security
- Enforce tenant isolation on every tenant-scoped request.
- Use secure authentication and authorization.
- Validate and sanitize all input.
- Protect secrets and payment credentials.
- Record important administrative and financial actions.
- Use HTTPS in deployed environments.

### Reliability
- Prevent duplicate order creation where possible.
- Handle network retries safely.
- Preserve order history and audit-relevant records.
- Provide clear failure states to users.

### Performance
- Optimize menu and image loading on mobile networks.
- Keep common dashboard workflows responsive.
- Use pagination for large order and inventory lists.
- Establish measurable performance targets before launch.

### Usability
- Interfaces must be understandable to non-technical restaurant staff.
- Important kitchen actions should be visually clear.
- Mobile customer ordering must work on common phone sizes.
- Support accessible contrast, labels and keyboard navigation where applicable.

## 9. Success measures

Metrics are not yet finalized. Candidate measures include:
- Successful QR menu sessions.
- Order submission success rate.
- Time from order submission to kitchen visibility.
- Order status update reliability.
- Inventory adjustment accuracy.
- Restaurant onboarding completion.
- Active restaurants and subscription retention.

Do not publish numerical targets until baseline assumptions are agreed.

## 10. Dependencies

- Final technology stack.
- Tenant and identity architecture.
- Database schema.
- Payment provider selection and compliance review.
- Hosting and deployment selection.
- Tax/billing rules.
- Final role and permission matrix.
- Final product scope and acceptance criteria.

## 11. Open questions

1. What is the final initial-release feature list?
2. Which roles and permissions are required on day one?
3. Will each restaurant get a subdomain, custom domain or both?
4. Which payment provider(s) will be supported?
5. What is the exact GST/tax and invoice requirement?
6. What is the final cancellation policy?
7. How will offline/manual orders be represented?
8. What is the required language list?
9. What are the subscription plans after the trial?
10. What data export and retention rules are required?

## 12. Acceptance principle

A feature is complete only when it is implemented, tested against agreed acceptance criteria, reviewed and documented. Discussion, mockups and prompts do not count as implementation.
