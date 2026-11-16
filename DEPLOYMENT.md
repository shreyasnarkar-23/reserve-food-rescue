# ReServe — Production Deployment Guide

This guide details the exact steps to deploy **ReServe** to production using **Neon Serverless PostgreSQL**, **Vercel**, and **Neon Object Storage (S3-Compatible)**.

---

## 1. Prerequisites

- A GitHub Account with access to [https://github.com/shreyasnarkar-23/reserve-food-rescue](https://github.com/shreyasnarkar-23/reserve-food-rescue)
- A [Vercel](https://vercel.com) Account
- A [Neon](https://neon.tech) Account (Serverless PostgreSQL & Object Storage)

---

## 2. Production Database Setup (Neon PostgreSQL)

1. Log in to the [Neon Console](https://console.neon.tech).
2. Click **Create Project**:
   - **Project Name:** `reserve-food-rescue`
   - **Region:** `Asia (Singapore - ap-southeast-1)` (or closest region)
   - **PostgreSQL Version:** 16 (default)
3. From the Neon dashboard, obtain two connection strings:
   - **Pooled connection string (`DATABASE_URL`):** Used at runtime by serverless Next.js functions (contains `-pooler` host with `?sslmode=require`).
   - **Direct connection string (`DIRECT_URL`):** Non-pooled direct connection used by Prisma CLI during migrations/schema pushes.

   Example format:
   ```env
   DATABASE_URL="postgres://neondb_owner:YOUR_PASSWORD@ep-sample-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
   DIRECT_URL="postgres://neondb_owner:YOUR_PASSWORD@ep-sample.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
   ```

### Running Schema Push & Seed Against Neon

Run migrations directly against your Neon database from your terminal (without affecting local SQLite `prisma/dev.db`):

```bash
# Push PostgreSQL schema to Neon (safe non-destructive schema synchronization)
DATABASE_URL="your-neon-pooled-url" DIRECT_URL="your-neon-direct-url" npx prisma db push --schema=prisma/schema.postgresql.prisma

# Seed initial verified organizations, donors, and shelters
DATABASE_URL="your-neon-pooled-url" npx tsx prisma/seed.ts
```

---

## 3. Persistent Object Storage Setup (Neon Object Storage)

ReServe uses the official AWS S3 SDK (`@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`) with `forcePathStyle: true` to connect to Neon Object Storage.

1. In your Neon project dashboard, navigate to **Object Storage** (or configure your S3-compatible storage endpoint).
2. Create two buckets:
   - **Public Bucket** (`NEON_STORAGE_PUBLIC_BUCKET`): `reserve-public` (for public surplus food photographs and donor logos).
   - **Private Bucket** (`NEON_STORAGE_PRIVATE_BUCKET`): `reserve-private` (for sensitive NGO certificates and KYC documents; accessed via time-limited presigned URLs).
3. Obtain your S3 API credentials:
   - `AWS_ENDPOINT_URL_S3`
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION` (e.g. `us-east-1` or region provided by Neon)

*(Note: If credentials are not yet set, local development continues to use safe local in-memory data URLs. In production, if S3 credentials fail, an explicit error is thrown rather than silently masking issues).*

---

## 4. Production Environment Variables Checklist

Configure the following variables in your **Vercel Project Settings -> Environment Variables**:

| Environment Variable | Description | Example / Production Value |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL pooled connection string | `postgres://neondb_owner:...@ep-...-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require` |
| `DIRECT_URL` | Neon PostgreSQL direct connection string | `postgres://neondb_owner:...@ep-...ap-southeast-1.aws.neon.tech/neondb?sslmode=require` |
| `NEXTAUTH_URL` | Your public production domain | `https://reserve-food-rescue.vercel.app` |
| `NEXTAUTH_SECRET` | 32-byte cryptographically secure random secret | Generate with `openssl rand -base64 32` |
| `AWS_ENDPOINT_URL_S3` | Neon S3 endpoint URL | `https://s3.neon.tech` (or endpoint provided by Neon) |
| `AWS_ACCESS_KEY_ID` | Neon Storage access key ID | `YOUR_NEON_S3_ACCESS_KEY_ID` |
| `AWS_SECRET_ACCESS_KEY` | Neon Storage secret access key | `YOUR_NEON_S3_SECRET_ACCESS_KEY` |
| `AWS_REGION` | Storage region | `us-east-1` (or your Neon region) |
| `NEON_STORAGE_PUBLIC_BUCKET` | Public bucket for food photos | `reserve-public` |
| `NEON_STORAGE_PRIVATE_BUCKET` | Private bucket for documents | `reserve-private` |
| `DEMO_MODE` | Platform demo simulation flag | `false` |

---

## 5. GitHub Repository Push (Awaiting Your Explicit Approval)

> **SAFETY NOTICE:** `.gitignore` protects all local `.env` and `prisma/dev.db` files. Never commit private credentials.

When you are ready to publish code to your private GitHub repository:

```bash
# 1. Initialize git
git init

# 2. Stage and commit verified application files
git add .
git commit -m "feat: complete production-ready ReServe surplus food rescue platform"

# 3. Connect to your private GitHub repository
git remote add origin https://github.com/shreyasnarkar-23/reserve-food-rescue.git
git branch -M main

# 4. Push to GitHub
git push -u origin main
```

---

## 6. Vercel Deployment Instructions

1. Log in to [Vercel](https://vercel.com) and click **"Add New..." -> "Project"**.
2. Select your repository `shreyasnarkar-23/reserve-food-rescue` and click **Import**.
3. In **Build and Output Settings**:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
   - Build Command: `vercel-build` (automatically runs `prisma generate --schema=prisma/schema.postgresql.prisma && next build`)
4. Expand **Environment Variables** and enter all production variables from Section 4.
5. Click **Deploy**.

---

## 7. Post-Deployment Verification Checklist

1. **Public Landing Page:** Visit your production URL — verify live statistics, food servings calculator, safety guidelines, and navbar.
2. **Donor Surplus Dispatch:** Log in as Donor, create a donation with a food photograph (verify it uploads to the public storage bucket and renders preview).
3. **Algorithmic Matching & Offers:** Log in as Receiver, observe the incoming offer with donor food photo attached, and accept.
4. **Dual OTP Custody Handshake:** Log in as Volunteer Rider, enter donor Pickup OTP, then enter shelter Dropoff OTP upon delivery.
5. **Quality Rating:** Submit actual meals served and 5-star quality rating as Receiver.
6. **CSR Verification:** Generate CSR Report as Donor, download PDF, and scan QR code to verify live at `/verify/[reportId]`.
