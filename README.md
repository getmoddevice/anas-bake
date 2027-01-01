# Anas Bake — Zero-Billing E-Commerce & Order Management

Production-ready, 100% static Next.js 14 (App Router) storefront for **Anas Bake** — homemade artisanal **Cakes**, **Ice Creams**, and **Chocolates** delivering across **Khurushkul** and **Cox's Bazar, Bangladesh**.

- **Owner:** Ahmed Shehjad
- **Authorized Admin Email:** Configured via Worker secret `ADMIN_OWNER_EMAIL` (`getmoddevice@gmail.com`)
- **WhatsApp / Contact:** `@techjubair`

## Free-Tier Architecture (No Paid Services, No Zero Trust Card Required)
- **100% Static Export (`output: 'export'`, `images: { unoptimized: true }`, `trailingSlash: true`)**
- **Customer-facing routes bypass the Worker completely** via `assets.run_worker_first: ["/admin-log", "/admin-log/*"]` in `wrangler.jsonc`
- **0 Database Reads on Page Load** — catalog lives statically in `data/products.ts`
- **Server-Side Worker Auth on `/admin-log/*` only** (`worker/index.js`):
  - Zero external auth services, zero card details, zero paid add-ons
  - `PBKDF2-SHA256` password hashing (100,000 iterations, random salt)
  - `HMAC-SHA256` signed session tokens stored in `__Host-anas_admin_session` (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, 12-hour TTL)
  - Fail-closed (`503`) if any required Worker secret is missing or malformed
  - Same-origin CSRF validation on `POST` login/logout, open-redirect sanitization, path normalization guard, `no-store` / `X-Robots-Tag: noindex` / `X-Frame-Options: DENY` headers
  - Best-effort per-isolate rate limiting (`429` after 10 failed attempts / 15 min per IP)
  - **No client-side PINs or hardcoded credentials** anywhere in frontend code or `out/` bundles

## Local Development & Tests
Using `pnpm`:
```bash
pnpm install
pnpm dev
```

Run verification:
```bash
node --test tests/worker-auth.test.mjs
pnpm run typecheck
pnpm run lint
pnpm run build
```

## Setting Up Worker Secrets (Required Before Deploying to `main`)
1. Generate fresh Worker secrets locally (never commit the output):
   ```bash
   node scripts/generate-admin-secrets.mjs --email getmoddevice@gmail.com
   ```
2. Configure these 3 **encrypted Secrets** in Cloudflare Dashboard → **Workers & Pages → anas-bake → Settings → Variables and Secrets** (or via `wrangler secret put`):
   - `ADMIN_OWNER_EMAIL` (`getmoddevice@gmail.com`)
   - `SESSION_SECRET` (32+ random bytes, base64url)
   - `ADMIN_PASSWORD_HASH` (`pbkdf2_sha256$100000$<salt>$<hash>`)
3. Merge `feat/worker-admin-auth` into `main` (Cloudflare Workers Builds auto-deploys `main`).
4. Verify live tests:
   - Anonymous `GET /` → `200 OK`
   - Anonymous `GET /admin-log/` → `302` to `/admin-log/_auth/login`
   - Wrong email/password → `401 Unauthorized`
   - Authorized login → `303` to `/admin-log/` with `Set-Cookie: __Host-anas_admin_session=...; HttpOnly; Secure; SameSite=Lax`
   - Logout → clears cookie and returns to login

## Optional Public Environment Variables
Copy `.env.example` to `.env.local`:
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — WhatsApp number with country code, digits only (default `8801834568058`)
- `NEXT_PUBLIC_PHONE_NUMBER` — Display/call number (default `+8801834568058`)
- `NEXT_PUBLIC_WHATSAPP_HANDLE` — Contact handle shown in footer (default `@techjubair`)
- `NEXT_PUBLIC_SHEET_WEBHOOK_URL` — Optional Google Apps Script Web App URL (receives silent `POST` only on explicit Confirm Order)
