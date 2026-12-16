This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## reCAPTCHA Setup

To run the contact form without errors:

1. Create a `.env.local` file in the `my-app` directory with:

```
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your_v2_checkbox_site_key
```

2. Ensure the key is a reCAPTCHA v2 (Checkbox) site key and that your domain(s) are allowed in the reCAPTCHA admin (e.g., `localhost`).

3. Restart the dev server after adding or changing the env file.

## PayPal Checkout

Checkout reads exam names, vendor slugs, and prices from the existing Supabase `exams` and `vendors` tables. Browser-provided prices and user identifiers are never used to create orders. Supabase Auth sessions are verified server-side; only confirmed accounts can purchase. Orders are stored in the existing `public.orders` table and successful captures atomically create `public.exam_entitlements` rows.

The existing Vercel configuration uses these variable names; do not copy credentials into source control or expose the service-role key:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — browser/server Auth.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only Supabase order/catalog access.
- `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`.
- `PAYPAL_MODE`, `PAYPAL_ENV`, `NEXT_PUBLIC_ENABLE_PAYPAL`.

Both PayPal mode variables must explicitly agree (`live`/`production` or `sandbox`/`test`), the client IDs must match, and the enable flag must be truthy. Production rejects non-live settings. There is no implicit sandbox fallback. Vercel stores environment values encrypted, so deployment values could not be verified from the CLI in this session; the application rejects mismatched configuration at runtime.

### Supabase migration

Review and apply `supabase/migrations/20261216070000_paypal_supabase.sql` to the existing Supabase project using the Supabase SQL Editor or the project's migration workflow. It is additive: it adds `orders.user_id`, idempotency indexes, the entitlement table and its read policy, and a service-role-only atomic completion function. Historical orders and rows are not rewritten; the existing pending orders without `user_id` cannot be captured by this flow. This migration has not been applied to production.

The current Supabase Auth project has account registration disabled. Existing confirmed Supabase accounts can sign in; new-account access requires an administrator to enable signup or provision the account. Configure the Supabase Auth redirect allowlist to include `/auth/callback` on each deployed origin so email confirmation and password recovery links can complete.

PayPal Hosted Checkout and Advanced Debit/Credit Card Fields are implemented. The merchant must be approved for Advanced Card Fields before card payments are available. No webhook or real payment is used by this implementation.

The server-side access check is `GET /api/exam-access/{VENDOR_SLUG}/{EXAM_CODE}` and `/my-exams` reads account-owned entitlements. This repository/Supabase project currently contains no exam-content route or exam-content storage bucket (the only storage bucket is for blog images), so protected exam material delivery still requires the separate content source/route to call this access check. The checkout and entitlement flow does not invent or fabricate exam content.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
