# Contributing to API Restaurant

## Working principles

- Keep changes small and reviewable.
- Follow the current project architecture once it is approved.
- Do not introduce a new framework or major dependency without discussion.
- Never commit secrets, credentials, private customer data or production exports.
- Do not claim a feature is complete until it is implemented and tested.
- Keep documentation aligned with code.

## Suggested Git workflow

1. Create an issue describing the task.
2. Create a focused branch, for example `feature/qr-menu` or `fix/order-status`.
3. Implement the smallest complete change.
4. Add or update tests.
5. Update relevant documentation.
6. Open a pull request with screenshots for UI changes.
7. Request review before merging.

## Commit message style

Use clear, action-oriented messages:
- `feat: add restaurant menu categories`
- `fix: prevent duplicate order submission`
- `docs: update tenant architecture`
- `test: cover order status transitions`
- `refactor: extract menu item form`

## Definition of done

A task is done only when:
- Acceptance criteria are met.
- Relevant tests pass.
- Errors and loading states are handled.
- Accessibility and responsive behavior are considered.
- Documentation is updated.
- No secrets or unrelated files are included.
