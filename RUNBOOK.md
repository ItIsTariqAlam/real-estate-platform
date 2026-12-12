# Production Operations Runbook

## 1. Overview

This runbook documents deployment, monitoring, backup, and recovery procedures for the Real Estate Platform production environment.

The production environment is managed with Docker Compose.

Services:
- client: Frontend application, exposed on port 80.
- api: Backend API, exposed on port 5000.
- db: PostgreSQL 16 database.
- redis: Redis 7 cache.

Compose configuration: docker-compose.prod.yml

## 2. Prerequisites

- Docker Desktop or Docker Engine installed.
- Docker Compose available.
- Repository cloned.
- Production environment variables configured in .env.production.
- Docker services built and configured.

Never commit .env.production or expose its credentials.

## 3. Start the Production Environment

From the repository root:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml up --build -d
```

Check service status:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml ps
```

Check API health:

```powershell
Invoke-WebRequest http://localhost:5000/health
```

Open the frontend:
http://localhost

## 4. View Logs

View all service logs:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml logs --tail 100
```

View API logs:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml logs --tail 100 api
```

View database logs:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml logs --tail 100 db
```

Follow API logs:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f api
```

## 5. Database Backup

Create a backup directory:

```powershell
New-Item -ItemType Directory -Force .\backups
```

Create a timestamped PostgreSQL SQL backup:

```powershell
$backup = ".\backups\postgres-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss').sql"
docker exec real_estate_postgres_prod sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > /tmp/postgres-backup.sql'
if ($LASTEXITCODE -ne 0) { throw "Database backup failed" }
docker cp real_estate_postgres_prod:/tmp/postgres-backup.sql $backup
if ($LASTEXITCODE -ne 0) { throw "Backup copy failed" }
docker exec real_estate_postgres_prod rm -f /tmp/postgres-backup.sql
if ((Get-Item $backup).Length -eq 0) { throw "Backup file is empty" }
```

Verify that the backup file exists and is not empty:

```powershell
Get-Item $backup
```

Store backups securely outside the production host as well. A backup stored only on the same machine is not sufficient protection against host failure.

## 6. Database Restore

WARNING: Restoring a database can overwrite existing data. Confirm the correct backup file and obtain authorization before performing recovery.

First, stop the API to prevent application writes:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml stop api
```

Set the backup file path:

```powershell
$backup = ".\backups\postgres-backup-YYYYMMDD-HHMMSS.sql"
```

For a full database recovery, recreate the database before importing the backup. This is destructive to the existing database:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T db sh -c 'dropdb -U "$POSTGRES_USER" "$POSTGRES_DB" && createdb -U "$POSTGRES_USER" "$POSTGRES_DB"'
```

Restore the selected backup:

```powershell
docker cp $backup real_estate_postgres_prod:/tmp/postgres-restore.sql
if ($LASTEXITCODE -ne 0) { throw "Could not copy backup into container" }
docker exec real_estate_postgres_prod sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /tmp/postgres-restore.sql'
if ($LASTEXITCODE -ne 0) { throw "Database restore failed" }
docker exec real_estate_postgres_prod rm -f /tmp/postgres-restore.sql
```

Restart the API:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml start api
```

Verify the API health endpoint:

```powershell
Invoke-WebRequest http://localhost:5000/health
```

Do not consider a restore successful until application functionality and database contents have been verified.

## 7. Restart and Shutdown

Restart the environment:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml restart
```

Stop services without deleting persistent data:

```powershell
docker compose --env-file .env.production -f docker-compose.prod.yml down
```

Do not use docker compose down -v during routine shutdown. The -v option deletes persistent volumes and can permanently remove database data.

## 8. Security and Operational Notes

- The API container runs as the non-root node user.
- PostgreSQL data is stored in the persistent postgres_prod_data volume.
- Redis data is stored in the persistent redis_prod_data volume.
- Database initialization scripts are mounted read-only.
- Production credentials must remain outside version control.
- Database backups should be created regularly and stored separately.
- Restore procedures should be tested in a non-production environment before being used in production.

## 9. Recovery Checklist

1. Identify the affected service.
2. Inspect Docker Compose status and service logs.
3. Confirm database and Redis health.
4. Preserve existing data before attempting recovery.
5. Restore from a verified database backup if necessary.
6. Restart affected services.
7. Verify API health and frontend availability.
8. Confirm that core application functionality works.
9. Document the incident and recovery outcome.
