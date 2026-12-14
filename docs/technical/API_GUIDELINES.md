# API Guidelines — Draft

These conventions should be adapted after the backend framework and API style are selected.

## General principles
- Use HTTPS in all deployed environments.
- Version public APIs where breaking changes are possible.
- Validate all input on the server.
- Authenticate and authorize every protected request.
- Resolve tenant context from verified identity and membership.
- Return consistent error structures.
- Paginate potentially large collections.
- Use idempotency keys for operations where retries could create duplicates.
- Avoid exposing internal stack traces or secrets.

## Example resource areas
- `/auth`
- `/restaurants`
- `/menus`
- `/tables`
- `/orders`
- `/kitchen`
- `/billing`
- `/payments`
- `/inventory`
- `/reports`
- `/subscriptions`
- `/platform-admin`

These are examples only, not finalized endpoint contracts.

## Example error shape

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the submitted information.",
    "details": []
  }
}
```

## Financial and order operations
- Recalculate totals on the server.
- Never trust client-submitted prices or tax totals.
- Keep payment state separate from kitchen/order state.
- Record status changes with actor and timestamp.
- Protect against duplicate submission and replay.

## Documentation
When an endpoint is implemented, document:
- Method and path.
- Authentication requirement.
- Tenant scope.
- Request schema.
- Response schema.
- Error cases.
- Idempotency behavior.
- Example requests/responses.
