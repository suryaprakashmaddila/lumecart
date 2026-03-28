# LUMECART

LUMECART is a full-stack ecommerce platform built with Next.js 14 App Router, Tailwind CSS, Framer Motion, Shopify Storefront API, and Supabase.

## Features

- TikTok-style vertical product feed
- Animated product cards and mobile-first layouts
- Dynamic Shopify product pages
- Shopify cart redirect checkout flow
- Supabase email/password authentication
- Protected dashboard and wishlist routes
- Secure admin control room with role-based access
- Supabase-backed users, orders, and wishlist schema
- Fake live notification overlay
- Basic recommendation engine driven by tags, vendor, price, and viewed products

## Getting Started

1. Install dependencies

```bash
npm install
```

2. Copy the example environment file

```bash
cp .env.example .env.local
```

3. Add your Supabase and Shopify credentials to `.env.local`

4. Apply the database schema in Supabase SQL Editor

```sql
-- run supabase/schema.sql
```

5. Optional: seed the newest user with demo orders and wishlist entries

```sql
-- run supabase/seed.sql
```

6. Start the app

```bash
npm run dev
```

## Important Files

- `src/app/page.tsx`: vertical commerce feed
- `src/app/products/[handle]/page.tsx`: dynamic product detail view
- `src/app/auth/page.tsx`: signup and login
- `src/app/(protected)/dashboard/page.tsx`: protected member dashboard
- `src/app/(protected)/admin/page.tsx`: protected admin control room
- `src/app/api/checkout/route.ts`: Shopify checkout redirect
- `src/app/api/wishlist/route.ts`: wishlist persistence
- `src/app/api/admin/orders/[id]/route.ts`: admin order-status mutation
- `src/lib/shopify/client.ts`: Storefront API client
- `src/lib/supabase/server.ts`: SSR Supabase client
- `supabase/schema.sql`: schema and RLS policies

## Promote an Admin

After creating a user account, promote it in Supabase SQL Editor:

```sql
update public.users
set role = 'admin'
where email = 'you@example.com';
```

## Verification

```bash
npm run lint
npm run typecheck
npm run build
```
