# Phase 0 — Project Audit & Discovery Report

**Project**: Premium Immersive 3D Cafe Commerce Platform  
**Audit Date**: November 29, 2026  
**Auditor**: Senior Multidisciplinary Product Engineering Team (Principal Architect, Frontend/Backend Leads, 3D Specialist, QA/DevOps)  
**Status**: Completed — Awaiting User Review & Approval  

---

## 1. Executive Summary

A comprehensive repository audit and discovery phase was executed for the **Premium Immersive 3D Cafe Commerce Platform**. The project's vision is to build a top-tier digital flagship for a real-world cafe that seamlessly fuses high-fidelity 3D WebGL experiences with an enterprise-grade commercial engine and a full business management back-office.

This document records the exact state of the workspace, environmental findings, inspected artifacts, missing assets and specifications, technical risk analysis, and prerequisites required before Phase 1 code initialization begins.

---

## 2. Workspace & File System Inspection

### 2.1 Workspace Scan
- **Inspected Directory**: `c:\Users\BHAVYANG\3D_CAFE_Website`
- **File Count**: 0 files (Empty workspace root upon initial scan)
- **Directory Count**: 0 subdirectories

### 2.2 Primary Specification Document Status
- **Target File**: `immersive_3d_cafe_website_blueprint.html`
- **Status**: **MISSING / NOT FOUND in workspace**.
- **Requirement Rule Applied**: Per Section 1 of the Master Prompt (*"If the document is unavailable, ask me to provide it. Do not invent its requirements."*), we have not invented requirements or assumed arbitrary business workflows beyond the Master Prompt guidelines. We formally request the client/user to place `immersive_3d_cafe_website_blueprint.html` into the workspace root.

### 2.3 3D Assets Status
- **Status**: **NO 3D ASSETS CURRENTLY IN WORKSPACE**.
- **Requirement Rule Applied**: Per Section 5 of the Master Prompt, all downloaded 3D assets (GLB, GLTF, FBX, OBJ, BLEND, USDZ) must be inventoried and inspected prior to integration. We have created `docs/3d-asset-inventory.md` with an asset pipeline specification and mapping schema ready to inventory the assets as soon as they are placed in `assets-source/` or the workspace.

---

## 3. Development Environment Audit

| Tool / Runtime | Installed Version | Verification Status | Operational Notes |
| :--- | :--- | :--- | :--- |
| **Operating System** | Windows 11 / Windows NT (x64) | Verified | Host OS is Windows; shell commands run via PowerShell / CMD. |
| **Node.js** | `v26.13.1` | Verified | Current LTS/Modern Node runtime installed and functional. |
| **npm** | `11.20.0` | Verified | Operational via `cmd.exe /c npm` (PowerShell `.ps1` ExecutionPolicy requires invocation via cmd or execution policy bypass). |
| **npx** | `11.20.0` | Verified | Operational for bootstrapping toolchains. |
| **pnpm** | Not in PATH | Action Item | Can be activated via `corepack enable pnpm` or `npm install -g pnpm`. |
| **Git** | `2.56.1.windows.1` | Verified | Git is installed. Repository is not yet initialized (`git init` scheduled for Phase 1). |
| **Docker** | Not in PATH | Action Item | Docker Desktop is not detected in current PATH. Local PostgreSQL service or Docker setup required for DB. |
| **PostgreSQL (`psql`)** | Not in PATH | Action Item | PostgreSQL client not in PATH. Prisma ORM will manage DB migrations once connection string is configured. |

---

## 4. Missing Cafe Business Information (Required from Owner)

To avoid fabricating cafe branding, the following business parameters are flagged as missing:

1. **Brand Identity**:
   - Cafe name, slogan, and story.
   - Vector logos (SVG / high-res PNG for dark and light backgrounds).
   - Brand color palette (Primary, Secondary, Accent, Dark/Light neutrals).
   - Brand typography (Primary font, Display/Header font).

2. **Physical Location & Operations**:
   - Physical street address, Google Maps coordinates / embed link.
   - Operating hours (weekdays vs. weekends vs. holidays).
   - Seating capacity, table configuration, reservation rules (max party size, reservation deposit if any, lead time).
   - Contact phone number, customer support email, social links.

3. **Menu & Product Catalog**:
   - Menu categories (e.g., Espresso, Pour-Over, Cold Brew, Pastries, Artisanal Breakfast, Merch).
   - Complete item list with exact pricing, tax rates (GST/VAT).
   - Product variants (e.g., Small, Medium, Large; Single Origin beans).
   - Modifiers & Add-ons (e.g., Oat milk, Almond milk, Extra shot, Vanilla syrup).
   - Dietary & Allergen tags (Vegan, Dairy-Free, Nut-Free, Gluten-Free).
   - High-resolution product photography.

4. **Commercial & Integration Credentials**:
   - **Payment Gateway**: Provider choice (Razorpay / Stripe) + Test Key ID and Key Secret.
   - **Media Object Storage**: Cloudinary Cloud Name / API Key or AWS S3 / Supabase Storage credentials.
   - **Transactional Email / SMS**: Resend / SendGrid / Twilio credentials (if notifications are enabled).

*Note: During Phase 1 and 2, clean, professional placeholders will be used strictly where necessary and isolated in configuration files for zero-friction replacement.*

---

## 5. Technical & Architectural Risk Assessment

| Risk | Severity | Impact | Mitigation Strategy |
| :--- | :---: | :--- | :--- |
| **3D Performance on Mobile Devices** | **HIGH** | High battery drain, low frame rates (<30 FPS), WebGL context crash on low-memory mobile devices. | Implement adaptive WebGL tiering (DPR capped at 1.5, shadow disablement on mobile, Draco compression, KTX2 textures, LOD switching, canvas pausing when off-screen via IntersectionObserver). |
| **Missing Blueprint Requirements** | **HIGH** | Risk of diverging from client-specific business rules or workflows. | Halt Phase 1 until `immersive_3d_cafe_website_blueprint.html` is provided or confirmed. Phase 0 artifacts establish a robust baseline aligned with the master prompt. |
| **Client-Side Pricing Tampering** | **CRITICAL** | Customer could modify payload prices before submitting order. | **Strict Server-Side Valuation**: Frontend only submits `productId`, `variantId`, `addonIds`, and `quantity`. Backend recalculates all subtotals, taxes, and totals from the database. |
| **Payment Webhook Idempotency & Signature Forgery** | **CRITICAL** | Double-crediting orders, fake payment confirmations. | Enforce HMAC-SHA256 signature verification on all webhooks; store webhook IDs in a database `WebhookLog` table with a unique constraint for strict idempotency. |
| **Reservation Race Conditions / Overbooking** | **MEDIUM** | Two customers booking the last table simultaneously. | Execute reservation slot checking and confirmation within a PostgreSQL serializable transaction or table lock to prevent overbooking. |
| **WebGL Fallback & Accessibility** | **MEDIUM** | Users on low-end hardware or with `prefers-reduced-motion` enabled get degraded experience. | Provide a high-aesthetic static fallback with 2.5D CSS parallax and photography when WebGL is unavailable or motion reduction is requested. |

---

## 6. What Was Inspected vs. Verified vs. Assumed

### What Was Actually Inspected:
- The local filesystem at `c:\Users\BHAVYANG\3D_CAFE_Website`.
- Command line availability and exact versions for `node`, `npm`, `npx`, `git`, `docker`, `psql`.
- The user's Master Development Prompt requirements.

### What Was Verified:
- Workspace is clean and empty.
- Node.js `v26.13.1`, npm `11.20.0`, and Git `2.56.1` are installed and ready for development.
- Neither `immersive_3d_cafe_website_blueprint.html` nor downloaded 3D assets are currently in the workspace root.

### What Was Assumed (Provisional for Phase 0):
- A monorepo structure containing Next.js for the storefront and NestJS for the commercial backend (or Next.js App Router full-stack API if single-repo deployment is preferred).
- Razorpay as the primary payment gateway sandbox (as highlighted in prompt section 3).
- PostgreSQL with Prisma ORM for relational integrity and transactional commerce operations.

### What Needs Explicit User Approval:
1. Approval of Phase 0 audit, 3D asset inventory structure, architecture, and development roadmap.
2. Provision of `immersive_3d_cafe_website_blueprint.html` (or approval to proceed with the Master Prompt specification).
3. Delivery/location of downloaded 3D assets to be placed into `assets-source/`.
4. Confirmation of payment gateway (Razorpay sandbox vs alternative) and PostgreSQL host preference (local Docker vs cloud managed PostgreSQL).
