# ReServe — Surplus Food Rescue and Redistribution Platform

> **Tagline:** Rescue Food. Reduce Waste. Feed Lives.  
> **Capstone Project:** B.Tech CSE Skill Enhancement Course in Artificial Intelligence & Full-Stack Development.  
> **Evaluation City Context:** Bengaluru, Karnataka, India.

---

## 🌟 Executive Summary

**ReServe** is an intelligent surplus food redistribution platform engineered to connect commercial food producers (hotels, restaurants, wedding banquets, caterers, corporate cafeterias, and university mess facilities) with verified receiver organizations (orphanages, old-age homes, destitute shelters, and community kitchens).

Unlike standard listing or bulletin-board apps, ReServe dynamically solves five fundamental operational challenges:

1. **WHO** receives available food using a multi-factor, fairness-aware priority matching algorithm.
2. **HOW MANY** people the donation will feed using a calibrated culinary servings calculator.
3. **WHETHER** the donation can reach the receiver before thermal decay through distance-based expiry calculations.
4. **HOW** food is transported and verified using a two-party OTP custody handshake.
5. **HOW MUCH** edible food waste and greenhouse gas (CO2e) emissions the platform prevented via audited CSR reports.

---

## 🔑 One-Click Demo Mode Credentials

The platform is pre-seeded with 60 days of historical activity in Bengaluru and includes one-click demo logins on the `/login` route:

| Role | Email | Password | Persona & Venue |
|---|---|---|---|
| **Food Donor** | `donor@reserve.org` | `donor123` | Rajesh Murthy — The Oberoi Bengaluru (MG Road) |
| **Receiver NGO** | `receiver@reserve.org` | `receiver123` | Sister Clara D'Souza — Sneha Care Children Home (78 Kids, Koramangala) |
| **Delivery Hero** | `rider@reserve.org` | `rider123` | Vikram Reddy — Volunteer Rider (Two-Wheeler Fleet) |
| **Platform Admin**| `admin@reserve.org` | `admin123` | Dr. Arvind Rao — Platform Governance & Algorithm Tuning |

---

## 🛠️ Technology Stack

- **Frontend:** Next.js 14+ (App Router), React 18, TypeScript, Tailwind CSS, Lucide React, Framer Motion.
- **Backend:** Next.js Route Handlers & Server Actions, NextAuth.js (Credentials Provider with JWT persistence), bcryptjs password hashing, Zod schema validation, React Hook Form.
- **Database & ORM:** Prisma ORM, SQLite for zero-setup local development, architecture fully compatible with PostgreSQL for production.
- **Algorithms & Core Logic:** Pure TypeScript implementations in `lib/core/` (servings, eligibility, matching, allocation, batching, impact, distance, expiry, Gini fairness).
- **CSR Reports & Verification:** jsPDF, jsPDF-autotable, QR Code generation (qrcode), CSV exports.
- **Testing:** Vitest automated test suite covering all pure algorithm modules with 100% pass rate.

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- Node.js `v18+` or `v20+` (tested on Node `v24`)
- npm `v9+`

### 2. Clone and Setup
```bash
# Navigate to project directory
cd ReServe

# Install dependencies
npm install

# Push database schema to SQLite
npm run db:push

# Seed demonstration data (10 donors, 15 receivers, 8 riders, 60 days history)
npm run db:seed
```

### 3. Run Automated Tests
```bash
npm test
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧠 Core Algorithmic Architecture

All core algorithms are implemented as pure, modular, side-effect-free functions in `lib/core/` and rigorously tested in `tests/`:

### 1. Servings Calculator (`lib/core/servings.ts`)
Converts bulk culinary quantities into base nutritional units and balanced meals:
- **Portion Baselines:** Rice/biryani (275g), Dal/curry/gravy (175ml), Roti/bread (3.5 pcs), Dry sabzi (125g), Sweets (1.5 pcs), Snacks (100g), Fruits (150g).
- **Balanced Meal Rule:**
  $$\text{Full Meals} = \min(\text{Main Carb Servings}, \text{Side Curry/Veggie Servings})$$
- **Age Demographic Factor:**
  $$\text{Age Factor} = \frac{\text{adults} \times 1.0 + \text{children} \times 0.6 + \text{elderly} \times 0.8}{\text{total people}}$$
  $$\text{People Fed} = \lfloor \frac{\text{allocated meals}}{\text{age factor}} \rfloor$$

### 2. Eligibility Filters (`lib/core/eligibility.ts`)
Filters candidate shelters before scoring:
- Verified status (`verificationStatus === 'VERIFIED'`).
- Currently accepting donations (`status === 'ACCEPTING'`).
- Operating hours and night delivery permission.
- Dietary compatibility (e.g. strict Vegetarian shelters cannot receive Non-Veg food).
- Storage capacity check ($\text{kg}$).
- Safe transit window: Haversine distance @ 20 km/h + 15 min handling buffer must arrive before `expires_at`.

### 3. Multi-Factor Priority Scoring & Explainability (`lib/core/matching.ts`)
Scores eligible receivers on a normalized 0 to 1 scale:
$$\text{Score} = 0.25 \times \text{Need Gap} + 0.20 \times \text{Vulnerability} + 0.20 \times \text{Urgency} + 0.15 \times \text{Proximity} + 0.10 \times \text{Reliability} - 0.10 \times \text{Fairness Penalty}$$
- Generates transparent donor-facing and admin-facing narrative justifications.

### 4. Split Allocation Engine (`lib/core/allocation.ts`)
Greedily allocates surplus across top-ranked shelters:
$$\text{Allocation} = \min(\text{Remaining Need}, \text{Remaining Capacity}, \text{Available Meals})$$
- Minimum allocation: 10 meals.
- Maximum receivers per donation: 4.

### 5. Delivery Batching & Logistics (`lib/core/batching.ts`)
Batches pickups within 2 km of each other if rider capacity permits, using nearest-neighbour routing to reduce travel emissions.

### 6. Impact & Gini Fairness Coefficient (`lib/core/impact.ts`)
- Avoided greenhouse gas: $\text{CO}_2\text{e Avoided} = \text{Food kg Saved} \times 2.5\text{ kg } \text{CO}_2\text{e/kg}$.
- Gini coefficient computation across receiver allocations to measure and prevent monopolization.

---

## 📱 Application Routes & Permissions

### Public Routes
- `/` — Premium sustainability landing page with live interactive servings calculator, impact counters, UN SDG badges, and FAQs.
- `/login` — Secure credentials authentication with one-click demo login buttons for all four roles.
- `/register` — Role-based onboarding for Donors, Receivers, and Delivery Partners.
- `/verify/[reportId]` — Public cryptographic CSR report verification with SHA-256 hash validation.

### Donor Portal (`/donor`)
- `/donor` — KPI cards, active rescues, past donations table.
- `/donor/donations/new` — 4-step wizard with live servings yield, thermal storage selection, and mandatory 5-point FSSAI safety checklist.
- `/donor/donations/[id]` — Donation details, status timeline, explainability breakdown, and Pickup OTP for rider handover.
- `/donor/reports` — Branded CSR PDF report generator with QR code and CSV export.

### Receiver Portal (`/receiver`)
- `/receiver` — Headcount demographics, meals received, days since last donation, active inbound deliveries with Drop-off OTP.
- `/receiver/offers` — Live incoming offers with 10-minute countdown timers, Accept (creates delivery & assigns rider) and Decline (triggers fallback reassignment).
- `/receiver/history` — Historical deliveries with post-delivery quality rating & meal count confirmation.

### Rider Portal (`/rider`)
- `/rider` — Active trip tracker with server-verified dual-OTP inputs (Pickup OTP & Drop-off OTP) and gamified point awards.
- `/rider/jobs` — Available urban pickup runs with 2 km batching route indicators.
- `/rider/leaderboard` — Monthly volunteer leaderboard, community badges, and downloadable Volunteer Certificate PDF.

### Admin Portal (`/admin`)
- `/admin` — Ecosystem health KPIs, Gini fairness coefficient, verifications queue preview, complaints preview.
- `/admin/verifications` — Approve or reject NGO shelter and rider applications.
- `/admin/complaints` — Incident management and quality resolution log.
- `/admin/settings` — Interactive algorithm tuning (weights, thermal holding hours, transit speeds, emission factors) with automatic AuditLog tracking.
- `/admin/analytics` — Detailed distribution equality audits and food category breakdowns.

---

## 🗄️ PostgreSQL Migration Strategy

ReServe is designed to transition smoothly from local SQLite to production PostgreSQL:

1. Update `prisma/schema.prisma` datasource:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```
2. Update `.env`:
```env
DATABASE_URL="postgresql://user:password@host:5432/reserve_db?schema=public"
```
3. Run migrations and regenerate client:
```bash
npx prisma migrate dev --name init_postgres
npm run db:seed
```

---

## ☁️ Vercel Deployment Guide

1. Push your repository to GitHub.
2. Import repository into Vercel.
3. Configure Environment Variables in Vercel Project Settings:
   - `DATABASE_URL` — Connection string to your cloud PostgreSQL database (e.g., Supabase, Neon, or Railway).
   - `NEXTAUTH_SECRET` — Secure 32-character random string.
   - `NEXTAUTH_URL` — Your deployed production URL (e.g. `https://reserve-rescue.vercel.app`).
   - `NEXT_PUBLIC_APP_URL` — Same as `NEXTAUTH_URL`.
   - `DEMO_MODE` — `"true"`.
4. Deploy!
