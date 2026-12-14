# Core User Flows

## A. QR table ordering

1. Customer scans a table QR code.
2. System resolves the restaurant and table context.
3. Customer views the restaurant's published menu.
4. Customer selects items and available customizations.
5. Customer adds notes where supported.
6. Customer reviews cart and submits the order.
7. System creates an order associated with the correct restaurant and table.
8. Chef dashboard receives the order.
9. Kitchen updates preparation state.
10. Staff serves the order and closes the relevant workflow.

Decisions still required: guest identity, order confirmation, payment timing, cancellation rules, tax calculation and offline behavior.

## B. Manual staff order

1. Authorized staff opens the order-entry screen.
2. Staff selects table or order type.
3. Staff adds menu items and customizations.
4. Staff reviews order details.
5. Staff submits the order.
6. Order appears in the kitchen workflow.
7. Billing and completion follow restaurant policy.

## C. Kitchen workflow

1. Chef sees incoming orders.
2. Chef opens order details and notes.
3. Chef accepts or rejects according to policy.
4. Accepted order moves through configured preparation states.
5. Chef marks order ready.
6. Staff is notified through the configured interface.

Exact states and notification mechanisms remain to be finalized.

## D. Inventory workflow

1. Authorized user opens inventory.
2. User selects an item.
3. User records stock-in, stock-out or adjustment.
4. System records quantity, reason, user and timestamp.
5. System recalculates current stock.
6. Low-stock alert appears if configured threshold is crossed.

## E. Demo/enquiry journey

1. Visitor opens API Restaurant public website.
2. Visitor reviews product capabilities.
3. Visitor selects Book a Demo or Contact.
4. Visitor submits business and contact information.
5. After backend integration, enquiry is securely delivered to API Devs.
6. Team contacts the prospect and discusses requirements.
7. Demo and onboarding steps are agreed.

The enquiry form must not claim delivery until a real backend confirms successful submission.
