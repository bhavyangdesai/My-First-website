# System Architecture Specification

**Project**: Premium Immersive 3D Cafe Commerce Platform  
**Architecture Version**: 1.0.0 (Phase 0 Baseline)  
**Author**: Principal Software Architect & Engineering Team  

---

## 1. System Overview & Monorepo Structure

The platform is architected as a modular, high-performance monorepo adhering strictly to Section 6 of the Master Development Prompt. Business logic, authoritative pricing, and payment verification reside entirely on the backend to prevent client-side manipulation.

```
cafe-platform/
├── apps/
│   ├── web/                     # Frontend Next.js (App Router) Storefront & Admin Portal
│   │   ├── src/
│   │   │   ├── app/             # App Router pages (storefront, menu, cart, checkout, admin)
│   │   │   ├── components/      # UI components (atoms, molecules, organisms, layouts)
│   │   │   ├── components/3d/   # Three.js / R3F Canvas scenes, loaders, fallback cards
│   │   │   ├── hooks/           # Custom hooks (cart, auth, media queries, sound effects)
│   │   │   ├── stores/          # Client state (Zustand: cart store, UI preferences)
│   │   │   ├── services/        # Typed API client fetching from NestJS backend
│   │   │   └── lib/             # Utilities, constants, analytics helpers
│   │   └── public/              # Static assets, WebP images, /models (optimized GLB)
│   │
│   └── api/                     # Backend NestJS REST API & Business Logic Server
│       ├── src/
│       │   ├── modules/
│       │   │   ├── auth/        # Authentication & Role-Based Access Control
│       │   │   ├── users/       # Customer, Staff, Admin user profiles
│       │   │   ├── categories/  # Menu category CRUD & sorting
│       │   │   ├── products/    # Products, variants, add-ons & 3D model metadata
│       │   │   ├── orders/      # Authoritative order lifecycle & calculation engine
│       │   │   ├── payments/    # Razorpay integration & webhook idempotency
│       │   │   ├── reservations/# Table reservation & capacity conflict checker
│       │   │   ├── coupons/     # Discount validation & usage tracking
│       │   │   ├── business/    # Cafe settings, opening hours, capacity rules
│       │   │   ├── media/       # Cloudinary / S3 upload management
│       │   │   ├── analytics/   # Sales metrics, order trends, popular items
│       │   │   └── audit-logs/  # Administrative action logging
│       │   ├── common/          # Guards, interceptors, filters, decorators
│       │   └── prisma/          # Prisma schema, migrations, seed data
│       └── test/                # Unit, integration, and E2E test suites
│
├── packages/
│   └── shared-types/            # Shared TypeScript interfaces, DTOs, Enums, Zod schemas
│
├── assets-source/               # Uncompressed 3D models (.blend, .fbx, .obj), raw 4K textures
├── docs/                        # Specifications, blueprints, runbooks, and audit logs
├── infra/                       # Docker Compose, Nginx reverse proxy, CI/CD workflows
└── package.json                 # Root workspace orchestration
```

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Experience (Web / Mobile)"]
        User["Customer / Visitor Browser"]
        AdminUser["Cafe Owner / Staff Browser"]
    end

    subgraph FrontendApp ["apps/web (Next.js 14/15)"]
        R3F["Three.js / React Three Fiber Scene Graph"]
        Zustand["Client Store (Cart, UI, Session)"]
        Pages["App Router (Storefront, Menu, Checkout, Admin)"]
    end

    subgraph Gateway ["Edge & Security"]
        Nginx["Reverse Proxy / SSL / CORS / Rate Limiter"]
    end

    subgraph BackendAPI ["apps/api (NestJS)"]
        AuthMod["Auth & RBAC Module (JWT / Sessions)"]
        OrderEngine["Order Lifecycle Engine (Strict Server Pricing)"]
        PayMod["Payment & Webhook Engine (HMAC Verification)"]
        ResEngine["Reservation Engine (Slot & Capacity Locks)"]
        CatalogMod["Menu & Product Management"]
        AuditMod["Audit Logging & Business Settings"]
    end

    subgraph DataLayer ["Data & Storage"]
        Postgres[(PostgreSQL 16 Database)]
        PrismaORM["Prisma ORM (Transactions & Migrations)"]
        ObjectStorage["Cloudinary / S3 Object Storage (Images & 3D Assets)"]
    end

    subgraph ExternalProviders ["External Services"]
        Razorpay["Razorpay Payment Gateway"]
    end

    User -->|HTTPS / Browsing| Pages
    Pages --> R3F
    Pages --> Zustand
    AdminUser -->|Admin Dashboard| Pages

    Pages -->|REST API Requests| Nginx
    Nginx --> BackendAPI

    BackendAPI --> PrismaORM
    PrismaORM --> Postgres
    CatalogMod --> ObjectStorage

    OrderEngine -->|Create Order & Payment Link| Razorpay
    Razorpay -->|Async Webhook (HMAC Signed)| PayMod
    PayMod --> OrderEngine
    AuditMod --> Postgres
```

---

## 3. Database Schema Design (Prisma Data Model)

The database schema utilizes PostgreSQL via Prisma ORM to guarantee referential integrity and strict ACID transactions.

```mermaid
erDiagram
    User ||--o{ Order : places
    User ||--o{ Reservation : books
    User ||--o{ AuditLog : performs
    Category ||--o{ Product : contains
    Product ||--o{ ProductVariant : has
    Product ||--o{ ProductAddon : offers
    Order ||--|{ OrderItem : contains
    OrderItem ||--o{ OrderItemAddon : includes
    Order ||--|| Payment : settles
    Coupon ||--o{ Order : discounts
    BusinessSetting ||--o{ OperatingHour : configures

    User {
        string id PK
        string email UK
        string passwordHash
        string fullName
        string phone
        enum role "CUSTOMER | STAFF | ADMIN"
        datetime createdAt
    }

    Category {
        string id PK
        string name
        string slug UK
        string description
        int displayOrder
        boolean isActive
    }

    Product {
        string id PK
        string categoryId FK
        string name
        string slug UK
        string description
        decimal basePrice
        string imageUrl
        string model3dUrl
        boolean isAvailable
        boolean isFeatured
        json dietaryTags
    }

    Order {
        string id PK
        string userId FK
        string orderNumber UK
        enum status "PENDING_PAYMENT | PLACED | ACCEPTED | PREPARING | READY | COMPLETED | CANCELLED"
        decimal subtotal
        decimal taxTotal
        decimal discountTotal
        decimal grandTotal
        string customerNotes
        datetime createdAt
    }

    Payment {
        string id PK
        string orderId FK
        string provider "RAZORPAY"
        string providerOrderId UK
        string providerPaymentId UK
        string signature
        enum status "INITIATED | SUCCESS | FAILED | REFUNDED"
        decimal amount
        datetime paidAt
    }

    Reservation {
        string id PK
        string userId FK
        string guestName
        string guestPhone
        string guestEmail
        date reservationDate
        string timeSlot
        int partySize
        enum status "PENDING | CONFIRMED | REJECTED | CANCELLED | SEATED | COMPLETED"
        string specialRequests
    }
```

---

## 4. Core Business Logic Engines

### 4.1 Authoritative Server-Side Pricing (Zero Frontend Trust)
1. Frontend submits a minimal cart payload:
   ```json
   {
     "items": [
       { "productId": "prod_123", "variantId": "var_456", "addonIds": ["add_789"], "quantity": 2 }
     ],
     "couponCode": "WELCOME10"
   }
   ```
2. NestJS `OrderEngine`:
   - Fetches authoritative prices from PostgreSQL inside a transaction.
   - Computes:
     $$\text{Item Price} = (\text{Base Price} + \text{Variant Delta} + \sum \text{Addon Prices}) \times \text{Quantity}$$
   - Validates coupon eligibility (minimum spend, expiration, per-user usage limits).
   - Computes applicable taxes (e.g. 5% GST).
   - Generates the signed checkout order and Razorpay order session.

### 4.2 Order Lifecycle State Machine
```
[PENDING_PAYMENT]
       │
       ├─ (Payment Succeeded Webhook) ──► [PLACED]
       │                                     │
       │                              (Staff Accepts)
       │                                     │
       │                                     ▼
       │                                [ACCEPTED]
       │                                     │
       │                              (Kitchen Starts)
       │                                     │
       │                                     ▼
       │                                [PREPARING]
       │                                     │
       │                              (Order Ready)
       │                                     │
       │                                     ▼
       │                                  [READY]
       │                                     │
       │                              (Picked Up / Served)
       │                                     │
       │                                     ▼
       │                                [COMPLETED]
       │
       └─ (Payment Failed / Timeout / Cancelled) ──► [CANCELLED]
```

### 4.3 Payment Verification & Webhook Idempotency
- **HMAC Verification**: Razorpay webhooks pass `x-razorpay-signature`. The backend computes `crypto.createHmac('sha256', secret).update(body).digest('hex')` and validates with timing-safe comparison.
- **Idempotency**: Webhook events are logged to a `WebhookEvent` table using the unique Razorpay event ID (`event.id`). If the event ID was already processed, the request immediately returns HTTP 200 OK without re-executing order fulfillment.

### 4.4 Reservation Engine & Anti-Overbooking
- Tables and total capacity are configured in `BusinessSetting`.
- Slot reservations use a database row lock (`SELECT ... FOR UPDATE`) or a serializable transaction to verify that:
  $$\sum \text{Party Size (Confirmed + Pending for Slot)} + \text{New Party Size} \leq \text{Max Capacity}$$
- Prevents overbooking race conditions during simultaneous booking requests.

---

## 5. 3D WebGL Engine & Fallback Architecture

1. **Rendering Stack**: Three.js, React Three Fiber (R3F), `@react-three/drei`, GSAP + ScrollTrigger.
2. **Context Fallback Guarantee**:
   - `WebGLDetector` runs before mounting any 3D Canvas.
   - If WebGL 2 is unsupported, memory is constrained, or the user has enabled `prefers-reduced-motion`, the site renders a high-resolution, static 2.5D photography layout with zero broken UI or visual artifacts.
3. **Memory & Lifecycle Hygiene**:
   - Every 3D mesh and texture calls `.dispose()` when unmounted.
   - Only 1 active WebGL context is rendered at any time on mobile.

---

## 6. Security & Compliance Architecture

- **Role-Based Access Control (RBAC)**: Admin routes and API endpoints are guarded by JWT-based `RolesGuard` (`Roles.ADMIN`, `Roles.STAFF`, `Roles.CUSTOMER`).
- **Input Validation**: All incoming REST payloads validated using `class-validator` / Zod DTOs.
- **Rate Limiting**: NestJS `@nestjs/throttler` configured on sensitive endpoints (`/auth/*`, `/orders/create`, `/reservations/book`).
- **Secrets Management**: No secret credentials committed to source control; `.env.example` templates created for all environments.
