# AFRICANS CHEMICAL — Corporate Website & Management System

Bilingual (**Amharic** default / **English**) corporate website and secure internal operations, SDS/GHS compliance, and product record management system for **AFRICANS CHEMICAL** (Addis Ababa, Ethiopia — Merkato, Sebategna area, Y.Z Building).

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons, Motion
- **Backend / Database / Storage**: Supabase (PostgreSQL, Row Level Security, Authentication, Private Storage Buckets)
- **Testing**: Node built-in test runner (`node:test`) via `tsx`

## Security & Governance Architecture

- **Strict Public/Private Separation**: Public pages never fetch, display, or expose `internal_products`, `product_classifications`, `safety_documents`, or `activity_logs`. Public equipment pages fetch strictly `publication_status = 'PUBLISHED'` non-chemical industrial equipment.
- **Equipment-Only Purchase Requests**: Visitors browse approved non-chemical equipment, add quantities to a cart, and submit contact details without creating an account. Staff see requests in the Admin dashboard and follow up by phone or text. No online payment is collected, and chemical procurement is outside this workflow.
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
   - `supabase/migrations/002b_extend_app_roles.sql`
   - `supabase/migrations/003_commerce_cms_analytics.sql`
   - `supabase/migrations/004_security_map_workflow.sql`
   - `supabase/migrations/005_site_messages.sql`
   - `supabase/migrations/006_guest_equipment_purchase_requests.sql`
   - `supabase/migrations/007_allow_equipment_drafts.sql`
   - `supabase/migrations/008_equipment_stock_quantity.sql`
   - `supabase/migrations/009_harden_trigger_function_search_path.sql`
   - `supabase/migrations/010_one_way_customer_notifications_and_auto_profiles.sql`
   - `supabase/migrations/011_lock_down_customer_signup_trigger.sql`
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



## Customer Accounts & One-Way Notifications

- Customers register with their name, email, phone, optional organization, and password. A database trigger creates their customer profile automatically; no Admin account approval is needed.
- A customer signs in as a customer and can use customer-facing features such as browsing the public catalogue, placing permitted equipment requests, and viewing their own account/order history. Customer registration never creates a staff role and never grants access to the Admin workspace.
- In-app notifications are sent only by authorized Admin/staff accounts. Admin can broadcast to all customers or target one registered customer. Customers can read and mark their own notifications; they cannot send messages or reply through the notification bell.
- If Supabase Email Confirmations are enabled, users must confirm their email before the first sign-in. To allow immediate sign-in after registration, turn off **Authentication -> Providers -> Email -> Confirm email** in the Supabase Dashboard. This is an email-verification setting, not an Admin approval workflow.


## Guest Equipment Purchase Requests

- Visitors can request published non-chemical equipment without registering or signing in.
- The database re-checks every requested item against the current published equipment catalogue and calculates prices from database records, not browser-submitted prices.
- Requests appear in the Admin dashboard. Authorized staff contact the customer by phone or text to confirm details.
- No online payment is processed. Chemical products and chemical procurement are not part of this workflow.
- Create the first staff account in Supabase Authentication, then create a matching `profiles` row and `user_roles` row with `OWNER` role. Never put the Supabase service-role key in a Vite/browser environment variable.
