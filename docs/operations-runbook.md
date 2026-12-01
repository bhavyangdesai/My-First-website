# DevOps & Operational Runbook

**Project**: L'Artisan 3D Atelier Cafe Commerce Platform  
**System Architecture**: Next.js App Router (Storefront + 3D Canvas + Admin), NestJS REST API Server, PostgreSQL 16 with Prisma ORM, Docker Compose  
**Document Version**: 1.0.0  

---

## 1. Service Orchestration & Startup

### 1.1 Local Development Environment
To start the full development stack:
```bash
# 1. Start PostgreSQL & Adminer container
docker compose -f infra/docker-compose.yml up -d

# 2. Run database migrations and seed catalog
npm run prisma:generate --workspace=@cafe/api
npx prisma db push --schema=apps/api/prisma/schema.prisma
npm run prisma:seed --workspace=@cafe/api

# 3. Start Backend API (Port 4000)
npm run start:dev --workspace=@cafe/api

# 4. Start Next.js Frontend (Port 3000)
npm run dev --workspace=@cafe/web
```

Frontend Storefront: `http://localhost:3000`  
Backend API Base: `http://localhost:4000/api/v1`  
Health Check: `http://localhost:4000/api/v1/health`  
Database Manager (Adminer): `http://localhost:8080`  

---

## 2. Database Backup & Disaster Recovery Procedures

### 2.1 Generating an Automated Database Dump
To take an instantaneous, point-in-time PostgreSQL snapshot:
```bash
# Create backups directory
mkdir -p backups

# Dump database using pg_dump inside container
docker exec -t cafe_postgres pg_dump -U cafe_admin -d cafe_db -F c -b -v -f /var/lib/postgresql/data/backup_$(date +%Y%m%d_%H%M%S).dump

# Copy out to host
docker cp cafe_postgres:/var/lib/postgresql/data/backup_*.dump ./backups/
```

### 2.2 Restoring from a Database Backup
In the event of hardware or storage failure:
```bash
# 1. Stop active API instances to terminate active connections
docker stop cafe_api

# 2. Restore database from snapshot file
docker exec -i cafe_postgres pg_restore -U cafe_admin -d cafe_db --clean --if-exists -v /var/lib/postgresql/data/backup_TARGET.dump

# 3. Restart API and verify health
docker start cafe_api
curl http://localhost:4000/api/v1/health
```

---

## 3. Payment Gateway Webhook & Reconciliation Runbook

### 3.1 Webhook Endpoint
- **URL**: `POST https://yourdomain.com/api/v1/payments/webhook`
- **Secret**: Configured in `.env` as `RAZORPAY_WEBHOOK_SECRET`
- **Security Check**: The server computes an HMAC-SHA256 signature using the raw payload string and compares it against `x-razorpay-signature`.
- **Idempotency Safeguard**: Every incoming event ID is registered in the `WebhookEvent` table with a unique constraint. Duplicate deliveries are acknowledged with HTTP 200 without executing duplicate order fulfillments.

### 3.2 Manual Payment Reconciliation
If a customer claims payment was deducted but their network dropped before redirection:
1. Log into your Razorpay Merchant Dashboard and locate the `payment_id` (e.g. `pay_MNOP123456`).
2. Match the `notes.orderId` with the order in `/admin`.
3. In `/admin`, open the order and transition status to `PLACED`.

---

## 4. 3D WebGL Performance & Asset Asset Replacement

### 4.1 Adding Custom 3D Models
1. Place raw models (`.blend`, `.fbx`, `.obj`) in `assets-source/`.
2. Convert and optimize using Draco compression level 7 into a web-ready `.glb` file.
3. Place runtime `.glb` in `apps/web/public/models/` (e.g. `public/models/coffee-cup.glb`).
4. In `apps/web/src/services/api.ts` or in the Admin Dashboard, assign `model3dUrl: "/models/coffee-cup.glb"` to the target product.

### 4.2 WebGL Context Loss Recovery
The platform's `HeroScene` and `Product3DViewer` contain built-in graceful degradation. If GPU memory is exhausted on older mobile hardware, the site falls back seamlessly to 2.5D static photography with zero layout break.
