# Testing Strategy

## Testing layers

### Unit tests
- Price and tax calculations.
- Order state transition rules.
- Cancellation eligibility.
- Inventory quantity calculations.
- Permission decisions.
- Input validation.

### Integration tests
- API and database behavior.
- Tenant-scoped reads/writes.
- Order creation and kitchen visibility.
- Billing and payment event handling.
- Inventory movement persistence.
- Enquiry form delivery after backend integration.

### End-to-end tests
- Customer scans QR and submits an order.
- Staff creates a manual order.
- Chef updates order status.
- Manager manages tables and menu availability.
- Owner views reports.
- Super Admin manages tenant lifecycle.

### Security tests
- Cross-tenant access attempts.
- Unauthorized role actions.
- Session and authentication protections.
- Input validation and injection resistance.
- Rate-limit behavior.
- Sensitive data exposure checks.

### UI tests
- Desktop and mobile layouts.
- Keyboard navigation.
- Form validation and error states.
- Theme switch.
- FAQ accordion.
- Empty/loading/error states.

## Test data
Use synthetic test data. Never copy production customer data into development or test environments without an approved data-protection process.

## Release gate
All critical user journeys must pass, no known critical/high severity security issue may remain unresolved, and backups/restore must be verified before production release.
