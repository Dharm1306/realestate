# Backup & Recovery Runbook

## Automated JSON Snapshot Backups
The project includes snapshot backup and restore scripts in `server/scripts/`:

### Create a Backup
```bash
npm run backup
```
This exports all collections (`users` excluding `passwordHash`, `agents`, `listings`, `testimonials`, `blogPosts`, `neighborhoods`, `newsletters`, `inquiries`) into a timestamped folder under `server/backups/<ISO-TIMESTAMP>/` with a `manifest.json` file.

### Restore from Backup
```bash
# Restore from the latest backup in server/backups/
npm run restore

# Or restore from a specific timestamp folder
npm --prefix server run restore -- 2026-12-09T04-00-00-000Z
```

## Production Recommendations
- Enable **MongoDB Atlas Continuous Cloud Backup** (Point-in-Time Recovery) for zero-data-loss RPO.
- Store off-site encrypted snapshots in S3/GCS with retention policies (30 days daily, 12 months monthly).
- Test restore procedures quarterly against a staging database.
