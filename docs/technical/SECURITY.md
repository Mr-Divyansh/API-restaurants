# Security Requirements

Security must be designed before production data is used.

## Identity and access
- Use a well-maintained authentication approach.
- Enforce least privilege.
- Define role and permission checks server-side.
- Protect privileged Super Admin access with stronger controls.
- Secure session lifecycle and account recovery.

## Tenant isolation
- Derive tenant access from verified membership.
- Check tenant scope on every tenant-owned query and mutation.
- Add automated cross-tenant access tests.
- Do not rely on frontend route hiding.
- Review exports, reports, background jobs and file access for tenant leakage.

## Data protection
- Use HTTPS.
- Encrypt sensitive data at rest where appropriate.
- Store secrets in environment/secret management, never in source control.
- Minimize collection of customer personal data.
- Define retention, export and deletion policies.
- Avoid storing payment card data.

## Application security
- Validate and sanitize input.
- Use safe output encoding.
- Protect against CSRF where relevant.
- Use secure cookie settings where applicable.
- Apply rate limits to authentication and sensitive endpoints.
- Restrict file uploads by type and size; scan where appropriate.
- Keep dependencies updated.
- Avoid exposing debug information in production.

## Audit and monitoring
Audit important actions such as:
- Role and permission changes.
- Menu price changes.
- Order cancellation/rejection.
- Discounts and refunds.
- Inventory adjustments.
- Subscription changes.
- Platform admin actions.

## Incident readiness
- Maintain backups.
- Test restoration.
- Define incident response ownership.
- Rotate compromised secrets.
- Keep security contact and escalation procedures documented.

## Release requirement
Do not launch with real restaurant/customer data until a security review and tenant isolation test suite have passed.
