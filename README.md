# AFRICANS CHEMICAL — Corporate Website & Management System

Bilingual (**Amharic** default / **English**) corporate website and secure internal operations, SDS/GHS compliance, and product record management system for **AFRICANS CHEMICAL** (Addis Ababa, Ethiopia — Merkato, Sebategna area, Y.Z Building).

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons, Motion
- **Backend / Database / Storage**: Supabase (PostgreSQL, Row Level Security, Authentication, Private Storage Buckets)
- **Testing**: Node built-in test runner (`node:test`) via `tsx`

## Security & Governance Architecture

- **Strict Public/Private Separation**: Public pages never fetch, display, or expose `internal_products`, `product_classifications`, `safety_documents`, or `activity_logs`. Public equipment pages fetch strictly `publication_status = 'PUBLISHED'` non-chemical industrial equipment.
- **Equipment-Only Commerce**: Shopping cart, customer registration/login, checkout, and order tracking apply strictly to approved non-chemical industrial equipment. No chemical purchasing, chemical checkout, chemical quotations, or chemical formulations exist anywhere on the website.
- **SDS-Backed Risk Governance**: Internal `LOW` / `MEDIUM` / `HIGH` risk summaries require an attached SDS document or formal GHS classification source and verification date—never inferred automatically from product names.
- **5-Role RBAC**: Enforced in both the React application and PostgreSQL RLS policies for `OWNER`, `ADMIN`, `CONTENT_EDITOR`, `CATALOG_MANAGER`, and `VIEWER`.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your public Supabase keys:
   ```bash
   cp .env.example .env.local
   ```
   Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never add `SUPABASE_SERVICE_ROLE_KEY` to any frontend `.env` variable.
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npx tsx --test src/utils/domain.test.ts
   ```

## Supabase Database & Storage Setup

1. Create a new Supabase project.
2. Open the **SQL Editor** in your Supabase Dashboard and execute the migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_storage.sql`
   - `supabase/migrations/003_commerce_cms_analytics.sql`
3. Verify under **Storage** that:
   - Private bucket `safety-documents` (`public = false`, 10 MB limit) is active for internal SDS files.
   - Public bucket `equipment-media` (`public = true`, 5 MB limit) is active for published non-chemical equipment images.
4. Create your first `OWNER` user in **Authentication -> Users**, then insert a matching row in `public.profiles` (with `username = 'AFRICANS CHEMICAL'`) and `public.user_roles` with `role = 'OWNER'`.

## GitHub & Vercel Deployment

1. Push this repository to GitHub (`.env.local` is gitignored).
2. Import the repository in **Vercel** with:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Configure Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Add `vercel.json` (included) for clean SPA routing across public and `/admin/*` paths.
