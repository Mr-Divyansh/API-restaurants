# Deployment Plan — To Be Finalized

No hosting provider, environment or deployment workflow has been selected.

## Environments to plan
- Local development.
- Shared development or preview.
- Staging.
- Production.

## Before deployment
- Select hosting and database providers.
- Configure domain and DNS.
- Configure HTTPS.
- Store secrets securely.
- Configure database migrations.
- Configure backups and restore procedure.
- Configure logs, monitoring and alerts.
- Configure error tracking.
- Define rollback procedure.
- Review access permissions.

## Production readiness
- [ ] Environment variables documented (without secret values).
- [ ] No secrets committed to Git.
- [ ] HTTPS enabled.
- [ ] Tenant isolation tests pass.
- [ ] Authentication and authorization reviewed.
- [ ] Database backups enabled.
- [ ] Restore tested.
- [ ] Monitoring and alerting configured.
- [ ] Error handling reviewed.
- [ ] Privacy policy and terms reviewed.
- [ ] Payment integration tested in provider sandbox if applicable.
- [ ] Pilot restaurant acceptance testing completed.

Do not add real secret values to this document. Use `.env.example` only after the stack and required variables are known.
