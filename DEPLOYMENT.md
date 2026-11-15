# ReServe — Production Deployment Guide

This guide details the exact steps to deploy **ReServe** to production using **Neon Serverless PostgreSQL**, **Vercel Hobby**, and **Supabase Storage**.

---

## 1. Prerequisites

- A GitHub Account (for private repository hosting)
- A [Vercel](https://vercel.com) Account (Hobby tier)
- A [Neon](https://neon.tech) Account (Serverless PostgreSQL)
- A [Supabase](https://supabase.com) Account (for persistent Object Storage, optional if using demo base64 mode)

---

## 2. Production Database Setup (Neon PostgreSQL)

1. Log in to [Neon Console](https://console.neon.tech).
2. Click **Create Project**:
   - **Project Name:** `reserve-production`
   - **Region:** `Asia (Singapore - ap-southeast-1)` or nearest region
   - **PostgreSQL Version:** 16 (default)
3. Copy the **Pooled Connection String** (`postgres://...` with `?sslmode=require`).
   - Example format:
     ```env
     DATABASE_URL="postgres://neondb_owner:YOUR_PASSWORD@ep-sample-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
     ```

### Database Migration Command

Run migrations directly against your Neon database from your terminal:

```bash
# Push production schema to Neon
DATABASE_URL="your-neon-pooled-connection-string" npx prisma db push --schema=prisma/schema.postgresql.prisma

# Seed initial admin, demo hotels, shelters, and riders
DATABASE_URL="your-neon-pooled-connection-string" npx tsx prisma/seed.ts
```

---

## 3. Persistent Object Storage Setup (Supabase Storage)

1. Log in to [Supabase](https://supabase.com) and create a project (`reserve-storage`).
2. Navigate to **Storage** in the sidebar:
   - Create a **Public Bucket** named `reserve-public` (for donation food photos and logos).
   - Create a **Private Bucket** named `reserve-private` (for NGO registration certificates and identity proofs).
3. Under **Project Settings -> API**:
   - Copy **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **service_role secret** -> `SUPABASE_SERVICE_ROLE_KEY`

---

## 4. Environment Variables Checklist

Configure the following variables in your Vercel Project Settings:

| Environment Variable | Description | Example / Production Value |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL pooled URL | `postgres://neondb_owner:...@ep-...neon.tech/neondb?sslmode=require` |
| `NEXTAUTH_URL` | Your public production domain | `https://reserve-rescue.vercel.app` |
| `NEXTAUTH_SECRET` | 32-byte cryptographically secure string | Generated via `openssl rand -base64 32` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://your-project.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret key (server-side only) | `ey...` |
| `SUPABASE_PUBLIC_BUCKET` | Public bucket name | `reserve-public` |
| `SUPABASE_PRIVATE_BUCKET` | Private KYC bucket name | `reserve-private` |

---

## 5. GitHub Repository Preparation

> **IMPORTANT:** Never commit `.env` or database files (`prisma/dev.db`). `.gitignore` is already configured.

To push your project to a new private GitHub repository:

```bash
# 1. Initialize git (if not already done)
git init

# 2. Check untracked files and ensure .env is ignored
git status

# 3. Stage and commit all codebase files
git add .
git commit -m "feat: complete production-ready ReServe surplus food rescue platform"

# 4. Link your GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/reserve.git
git branch -M main

# 5. Push to GitHub
git push -u origin main
```

---

## 6. Vercel Hobby Deployment Instructions

1. Log in to [Vercel](https://vercel.com) and click **"Add New..." -> "Project"**.
2. Select your `reserve` GitHub repository and click **Import**.
3. In **Build & Development Settings**:
   - Framework Preset: **Next.js**
   - Root Directory: `./`
   - Build Command: `prisma generate --schema=prisma/schema.postgresql.prisma && next build`
   - Output Directory: `.next` (default)
   - Install Command: `npm install`
4. Expand **Environment Variables** and paste all required values from Section 4.
5. Click **Deploy**.

---

## 7. Post-Deployment Verification Checklist

Once Vercel finishes the build and deploys your domain:

1. **Public Landing Page:** Visit `https://your-domain.vercel.app/` — verify navbar, hero, live statistics counters, servings calculator, and footer links.
2. **Authentication Check:** Log in with the seeded accounts:
   - Admin: `admin@reserve.org` / `Admin@123`
   - Donor: `donor1@itc.com` / `Donor@123`
   - Receiver: `receiver1@ashwini.org` / `Receiver@123`
   - Rider: `rider1@volunteer.org` / `Rider@123`
3. **Workflow Verification:**
   - Post a surplus meal donation as Donor.
   - Log in as Receiver, observe the live offer, and click Accept.
   - Log in as Rider, view active route, and execute Pickup OTP (4-digit code provided by donor) and Drop-off OTP (shelter code).
   - Submit meal count and quality rating as Receiver.
   - Generate CSR report as Donor, download PDF, and scan QR code to verify live at `/verify/[reportId]`.

---

## 8. Free-Tier Resource Limits

| Service | Free Tier Limit | Mitigation Strategy |
|---|---|---|
| **Vercel Hobby** | 100 edge/serverless function hours, 10s timeout | Server actions and queries are optimized; background work split into clean micro-transactions. |
| **Neon PostgreSQL** | 0.5 GB storage, auto-suspend after 5 mins inactivity | Pooling enabled via `?sslmode=require`; connection wakes up in <500ms transparently. |
| **Supabase Storage** | 1 GB storage, 2 GB egress / month | StorageService applies 5MB upload limit per file and sanitizes uploads. |
