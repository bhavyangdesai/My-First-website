# Development Roadmap & Implementation Backlog

**Project**: Premium Immersive 3D Cafe Commerce Platform  
**Roadmap Version**: 1.0.0 (Phase 0 Baseline)  
**Execution Strategy**: Sequential Phase Gates with Verification & User Approval  

---

## 1. Roadmap Overview & Milestones

Following Section 8 of the Master Development Prompt, development proceeds strictly through 9 defined phases (Phase 0 through Phase 8). No phase is skipped or merged without explicit user authorization.

```mermaid
flowchart LR
    P0[Phase 0: Discovery & Audit] -->|Approved| P1[Phase 1: Project Foundation]
    P1 -->|Verified| P2[Phase 2: UI/UX Storefront]
    P2 -->|Verified| P3[Phase 3: 3D WebGL Integration]
    P3 -->|Verified| P4[Phase 4: Backend & Admin Dashboard]
    P4 -->|Verified| P5[Phase 5: Commerce & Payments]
    P5 -->|Verified| P6[Phase 6: QA & Hardening]
    P6 -->|Verified| P7[Phase 7: Deployment]
    P7 -->|Verified| P8[Phase 8: Owner Handover]
```

---

## 2. Phase-by-Phase Actionable Backlog

### Phase 0: Discovery & Repository Audit (CURRENT PHASE)
- [x] Scan workspace filesystem and audit environment runtimes (`node`, `npm`, `git`, `docker`, `psql`).
- [x] Search for primary blueprint `immersive_3d_cafe_website_blueprint.html`.
- [x] Scan for downloaded 3D assets in workspace.
- [x] Produce `docs/project-audit.md`.
- [x] Produce `docs/3d-asset-inventory.md`.
- [x] Produce `docs/architecture.md`.
- [x] Produce `docs/development-roadmap.md`.
- [ ] **STOP & WAIT**: Present Phase 0 engineering findings and receive explicit user approval.

---

### Phase 1: Project Foundation & Toolchain Setup
- [ ] Initialize monorepo workspace configuration (npm workspaces or pnpm).
- [ ] Bootstrap `apps/web` (Next.js App Router, React 19/18, TypeScript, Tailwind CSS, Lucide icons).
- [ ] Bootstrap `apps/api` (NestJS, TypeScript, ConfigModule, REST controllers).
- [ ] Setup `packages/shared-types` (common enums, interfaces, Zod schemas).
- [ ] Setup PostgreSQL database & Prisma ORM in `apps/api`.
- [ ] Define initial Prisma schema (Users, Roles, Categories, Products, Variants, Orders, Payments, Reservations).
- [ ] Create database seed script with realistic initial cafe menu structure.
- [ ] Setup development environment scripts (`npm run dev` orchestration, Docker compose for local DB).
- [ ] Configure ESLint, Prettier, and TypeScript strict mode across all packages.
- [ ] **Verification Gate**:
  - Frontend starts and serves index page.
  - Backend starts and responds on `/api/v1/health`.
  - Database connects and executes migrations successfully.
  - Test seed script executes cleanly.

---

### Phase 2: UI/UX Storefront Implementation
- [ ] Implement design system tokens (warm artisanal palette: espresso dark, crema gold, oat milk neutral).
- [ ] Build responsive Global Navigation Header (Desktop nav, mobile drawer, cart badge).
- [ ] Build Homepage:
  - Hero section layout with 3D canvas placeholder & CTA buttons.
  - Featured offerings carousel / grid.
  - Artisanal roasting & craftsmanship narrative section.
  - Cafe interior & ambience preview section.
  - Customer testimonials & awards.
- [ ] Build Menu Page:
  - Category tabs (Espresso, Pour-over, Cold Brew, Pastries, Breakfast).
  - Search & filter (dietary tags: vegan, gluten-free, dairy-free).
  - Product cards with quick-add to cart and customizer trigger.
- [ ] Build Product Detail Page / Customization Modal:
  - Size selection (Small, Regular, Large).
  - Milk choices (Whole, Oat, Almond).
  - Add-ons (Extra shot, Syrups, Whipped cream).
  - Real-time subtotal calculator.
- [ ] Build About & Story Page (cafe philosophy, beans sourcing, roaster profiles).
- [ ] Build Contact, Location & Hours Page with interactive map integration.
- [ ] Build Table Reservation Form (Date, Time, Party size, Special requests).
- [ ] Build Global Footer with newsletter signup, legal links, operating hours, and social media icons.
- [ ] **Verification Gate**:
  - Full mobile and desktop responsive verification across viewports.
  - Zero hydration errors, clean semantic HTML.

---

### Phase 3: 3D WebGL Integration & Performance Optimization
- [ ] Ingest downloaded 3D assets from `assets-source/`.
- [ ] Execute optimization pipeline (geometry decimation, Draco compression, KTX2 textures).
- [ ] Build reusable 3D components in `apps/web/src/components/3d/`:
  - `SceneCanvas`: WebGL wrapper with WebGL support detection, DPR clamping, and Suspense fallback.
  - `HeroCoffeeCup`: Floating coffee cup with ambient oscillation and cursor-tracking tilt.
  - `CoffeeBeansScatter`: InstancedMesh particle field with GSAP ScrollTrigger physics.
  - `Product3DViewer`: Interactive 360-degree orbit viewer for menu items.
- [ ] Implement steam particle shader / effects for hot beverage models.
- [ ] Implement performance safeguards:
  - Offscreen canvas pausing via `react-intersection-observer`.
  - Shadow and post-processing downscaling on mobile screens.
  - Full static fallback when WebGL is unavailable or `prefers-reduced-motion` is active.
- [ ] **Verification Gate**:
  - 60 FPS maintained during hero scroll on desktop.
  - Zero memory leaks across page navigations.
  - Fallback renders seamlessly when WebGL is disabled.

---

### Phase 4: Backend & Business Admin Dashboard
- [ ] Implement Authentication module (JWT tokens, bcrypt password hashing, refresh tokens).
- [ ] Implement RBAC Guards (`CUSTOMER`, `STAFF`, `ADMIN`).
- [ ] Build Menu Management APIs (Category and Product CRUD, stock availability toggle).
- [ ] Build Media Upload module (Cloudinary / S3 signed uploads).
- [ ] Build Order Management APIs (order listing, status transitions, kitchen ticket views).
- [ ] Build Table Reservation APIs (slot validation, capacity protection, status confirmation).
- [ ] Build Business Settings APIs (store hours, notice banners, holiday schedules).
- [ ] Build Admin Portal UI in `apps/web/src/app/admin`:
  - Real-time order management dashboard (Kitchen Display / Kanban: Placed, Preparing, Ready).
  - Product & Menu catalog editor with drag-and-drop category sorting.
  - Reservation calendar & table allocation view.
  - Analytics summary (today's revenue, popular items, order volume).
  - Business settings form (hours, capacity, tax rates).
- [ ] **Verification Gate**:
  - Unauthenticated users cannot access `/admin` or `/api/admin/*`.
  - Staff users can update order status but cannot modify business financial settings.
  - Product price updates reflect immediately on public menu.

---

### Phase 5: Commerce Integration & Payment Workflows
- [ ] Build Client Cart Store (Zustand with localStorage persistence).
- [ ] Build Checkout Page (Guest checkout or logged-in user, delivery vs pickup, pickup time picker).
- [ ] Implement Authoritative Server Pricing Engine in `apps/api`:
  - Validates all product IDs, variants, and addons against database.
  - Applies coupon discount rules (min spend, expiry, usage limits).
  - Computes taxes and final grand total.
- [ ] Integrate Razorpay Sandbox:
  - Create Razorpay order session from backend.
  - Launch Razorpay checkout modal on frontend.
  - Handle payment success and failure callbacks.
- [ ] Implement Razorpay Webhook Handler:
  - Verify `x-razorpay-signature` using HMAC-SHA256.
  - Idempotent event processing via `WebhookEvent` table.
  - Atomically transition order status from `PENDING_PAYMENT` to `PLACED`.
- [ ] Build Order Confirmation & Live Order Tracking Page (`/orders/[id]/track`).
- [ ] Implement Table Reservation confirmation workflow.
- [ ] **Verification Gate**:
  - Submitting tampered client prices is completely rejected by backend.
  - Duplicate webhook delivery does not create duplicate orders or double-credit status.
  - Forged webhook signatures return HTTP 400/401.

---

### Phase 6: QA, Security Hardening & Performance Profiling
- [ ] Unit & Integration testing:
  - NestJS services & controllers (Supertest).
  - Pricing calculation and coupon discount tests.
  - Order state machine transitions.
  - Reservation capacity conflict tests (concurrency checks).
- [ ] End-to-End testing with Playwright:
  - Customer journey: Browse menu -> customize drink -> add to cart -> checkout -> payment -> confirmation.
  - Reservation journey: Select date -> select slot -> submit -> admin confirms.
  - Admin journey: Login -> edit product price -> verify updated on customer menu.
- [ ] Security audit:
  - OWASP Top 10 mitigation (injection, CORS, rate limiting, security headers via Helmet).
  - Admin RBAC bypass attempts verified blocked.
- [ ] Performance profiling:
  - Lighthouse audits targeting Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.
  - Mobile network throttling tests (Fast 3G & 4G).
- [ ] **Verification Gate**:
  - All test suites passing (100% green on critical path).
  - Zero critical security vulnerabilities.

---

### Phase 7: Production Deployment & Infrastructure
- [ ] Create production multi-stage Dockerfiles for `apps/web` and `apps/api`.
- [ ] Setup Docker Compose production stack (App, API, PostgreSQL, Redis, Nginx).
- [ ] Configure Nginx reverse proxy with SSL termination and HTTP/2.
- [ ] Configure production environment secrets management.
- [ ] Run production database migrations and health check probes.
- [ ] Setup automated database backup cron script.
- [ ] Execute end-to-end smoke tests on production build.
- [ ] **Verification Gate**:
  - Health check endpoints return HTTP 200.
  - HTTPS functional with valid TLS certificate.
  - Backup and restore procedures verified on test database.

---

### Phase 8: Handover & Documentation
- [ ] Produce `docs/admin-training-manual.md` (how to edit menu, process orders, manage reservations).
- [ ] Produce `docs/operations-runbook.md` (database backup/restore, payment reconciliation, server restart).
- [ ] Provide architecture walk-through and final engineering handover.
