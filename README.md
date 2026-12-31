# Anas Bake — Zero-Billing E-Commerce & Order Management

Production-ready, 100% static Next.js 14 (App Router) storefront for **Anas Bake** — homemade artisanal **Cakes**, **Ice Creams**, and **Chocolates** delivering across **Khurushkul** and **Cox's Bazar, Bangladesh**.

- **Owner:** Ahmed Shehjad
- **WhatsApp / Contact:** `@techjubair`

## Strict Free-Tier / Zero-Quota Architecture
- **100% Static Export (`output: 'export'`, `images: { unoptimized: true }`, `trailingSlash: true`)**
- **0 Serverless / Worker / Edge Invocations** on Cloudflare Pages (no `/api/*` routes, no middleware)
- **0 Database Reads on Page Load** — catalog lives statically in `data/products.ts`
- **Ultra-lightweight Inline SVG Art** + CSS gradients + `lucide-react` icons (zero heavy external image bandwidth)
- **Instant-Load SSG** — zero full-page loading spinners or splash screens
- **Duplicate-Submit Protection** — 10-second client-side cooldown lock after WhatsApp checkout
- **100% Local Offline Admin Studio (`/admin-log`)** — Edge-protected via Cloudflare Zero Trust Access (Email OTP on `/admin-log/*`), with daily prep totals and CSV export stored in `localStorage` (no client-side secrets or hardcoded PINs)

## Local Development
Using `pnpm`:
```bash
pnpm install
pnpm dev
```

Or with `npm`:
```bash
npm install
npm run build
```

## Optional Environment Variables
Copy `.env.example` to `.env.local` (or set in Cloudflare Pages → Settings → Environment variables):
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — WhatsApp number with country code, digits only (default `8801834568058`)
- `NEXT_PUBLIC_PHONE_NUMBER` — Display/call number (default `+8801834568058`)
- `NEXT_PUBLIC_WHATSAPP_HANDLE` — Contact handle shown in footer (default `@techjubair`)
- `NEXT_PUBLIC_SHEET_WEBHOOK_URL` — Optional Google Apps Script Web App URL (receives silent `POST` only on explicit Confirm Order)

> **Security Note:** Never store admin passwords/PINs in `NEXT_PUBLIC_*` variables or client-side code. Protect `/admin-log/*` using **Cloudflare Zero Trust → Access → Applications → Self-hosted** with an Email OTP Allow policy scoped strictly to `/admin-log/*`.

## Cloudflare Pages Deployment Settings
1. Push this repo to GitHub/GitLab.
2. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Configure build settings:
   - **Framework preset:** `Next.js (Static HTML Export)`
   - **Build command:** `npm run build` (or `pnpm run build`)
   - **Build output directory:** `out`
   - **Node version:** `18` or `20` (via `NODE_VERSION=20`)
4. Click **Save and Deploy**. Every visitor is served straight from Cloudflare's unlimited static CDN cache.
