# ALO DLO — Contemporary Clothing, Anti-Tarnish Jewellery & Artisanal Bags

Frontend e-commerce storefront for **ALO DLO**, anchored around the house signature Electric Cerise Magenta (`#E6007A`), Obsidian Black (`#110C0F`), and Alabaster Ivory (`#FBF8F6`) palette.

## Tech Stack
- **Framework**: Next.js 15 (App Router `src/app/`, `next/image`, `next/font`, `next.config.ts`)
- **Language**: TypeScript (`npm run typecheck`)
- **Styling & Typography**: Tokenized CSS variables in `src/app/globals.css` with Tailwind CSS v4 and `Playfair Display`, `DM Sans`, and `Tenor Sans` via `next/font/google`
- **Preview Service Layer**: Typed sample fixtures matching Prisma-style domain models behind `src/lib/services/*` controlled by `NEXT_PUBLIC_UI_PREVIEW=true`

## Getting Started

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3002](http://localhost:3002) in your browser.

## Available Scripts
- `npm run dev` — Starts Next.js Turbopack dev server on port `3002`
- `npm run typecheck` — Runs `tsc --noEmit`
- `npm run build` — Creates optimized production build
- `npm run start` — Starts production server on port `3002`
