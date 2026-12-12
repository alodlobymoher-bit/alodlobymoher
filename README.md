# ALO DLO — Contemporary Clothing, Anti-Tarnish Jewellery & Artisanal Bags

Frontend e-commerce storefront for **ALO DLO**, anchored around the house signature Electric Cerise Magenta (`#E6007A`), Obsidian Black (`#110C0F`), and Alabaster Ivory (`#FBF8F6`) palette.

## Tech Stack
- **Framework**: Next.js 15 (App Router `src/app/`, `next/image`, `next/font`, `next.config.ts`)
- **Language**: TypeScript (`npm run typecheck`)
- **Styling & Typography**: Tokenized CSS variables in `src/app/globals.css` with Tailwind CSS v4 and `Playfair Display`, `DM Sans`, and `Tenor Sans` via `next/font/google`
- **Data**: Neon Postgres through Prisma; Cloudinary for uploads
- **Payments and email**: Razorpay and Brevo, each switched on by its environment variables

## Getting Started

```bash
cp .env.example .env         # then fill it in
npm install
npm run db:migrate           # create tables
npm run db:seed              # sample catalog and first admin
npm run dev
```

Store: [http://localhost:3002](http://localhost:3002). Admin: [http://localhost:3002/admin](http://localhost:3002/admin), signing in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Change the password under Account.

## Available Scripts
- `npm run dev`: Turbopack dev server on port `3002`
- `npm run typecheck`: `tsc --noEmit`
- `npm run build` / `npm run start`: production build and server
- `npm run db:migrate`: apply pending migrations
- `npm run db:seed`: add missing sample data (never overwrites)
- `node scripts/optimize-images.mjs`: rebuild small variants after changing a photo in `public/images`

## Deploying to Vercel
1. Add every variable from `.env.example` to the project settings, with `NEXT_PUBLIC_SITE_URL` set to the live address. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are not needed there.
2. Run `npm run db:migrate` whenever a new migration is added.
3. Functions run in Singapore (`sin1`, next to the database) and a daily cron releases unpaid stock. Both are set in `vercel.json`.

## Razorpay
Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`. In the Razorpay dashboard add the webhook `https://<your-domain>/api/webhooks/razorpay` with the events `payment.captured`, `order.paid` and `refund.processed`, and turn on automatic capture.

Without keys, checkout still takes orders as unpaid; arrange payment yourself and use **Mark as paid**. Unconfirmed orders release their stock after 72 hours (30 minutes for online payment).

Refunds are sent from the Razorpay dashboard. The admin panel only records them.

## Brevo
Order emails use SMTP: set `BREVO_SMTP_LOGIN`, `BREVO_SMTP_KEY` (starts `xsmtpsib-`) and `EMAIL_FROM` (a verified sender). Newsletter sign-ups are always saved to the database; set `BREVO_API_KEY` (starts `xkeysib-`) to also add them to your Brevo contacts.

## What the admin panel does not manage
Promo codes (the `Coupon` table), the top navigation links, and home page editorial content (hero slides, looks, testimonials, reels) in `src/lib/fixtures/catalog.ts`.
