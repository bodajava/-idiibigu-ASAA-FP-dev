# idiibi FPA Launcher

Desktop control panel for idiibi FPA pro — manages licensing, server, and database.

## Setup

### 1. Create license tables in MariaDB

```sql
-- Run once on the database:
SOURCE backend/prisma/migrations/license_tables.sql;
```

Or via command line:
```bash
mysql -u root -p idiibi_fpa < ../backend/prisma/migrations/license_tables.sql
```

### 2. Run the launcher (development)

```bash
npm run dev
```

### 3. Build installer (Windows)

```bash
npm run dist
```

The installer will be in `dist/`.

## License Server

The license endpoints are served by the NestJS backend:

| Endpoint | Description |
|----------|-------------|
| `POST /api/license/activate` | Activate a key on a machine |
| `POST /api/license/verify` | Verify token on startup |
| `POST /api/license/deactivate` | Remove activation |
| `GET /api/license/admin/list` | List all keys (admin JWT required) |
| `POST /api/license/admin/create` | Create new license key |
| `POST /api/license/admin/revoke/:key` | Revoke a key |

## Generate a license key (admin)

```bash
curl -X POST http://localhost:3001/api/license/admin/create \
  -H "Authorization: Bearer <admin-jwt>" \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Client Co","customerEmail":"client@example.com","plan":"pro","maxActivations":1}'
```
