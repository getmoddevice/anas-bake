# Anas Bake — Session Handoff Log

> নতুন কোনো সেশন শুরু হলে সবার আগে এই ফাইলটি পড়ে `Next Exact Step` থেকে কাজ শুরু করুন।

---

## Current Project State (2027-01-02 +06:00)

- **Live URL:** https://anas-bake.getmoddevice.workers.dev/ *(still serving `main` at `7bf3980` — NOT overwritten yet!)*
- **Admin Studio URL:** https://anas-bake.getmoddevice.workers.dev/admin-log/ *(currently UNPROTECTED `200 OK` on live until `feat/worker-admin-auth` is deployed with Worker secrets)*
- **Repository:** https://github.com/getmoddevice/anas-bake
- **Active Branch for Worker Auth:** `feat/worker-admin-auth` *(pushed separately so Cloudflare Workers Builds on `main` does NOT overwrite production before secrets are set)*
- **Backup Branch (pre-security cleanup):** `backup/pre-security-cleanup` (`f1ba592`)
- **Version:** `1.0.0` (locked — no tags, no releases)
- **Authorized Admin Owner:** `getmoddevice@gmail.com`
- **Admin Security Model (No Paid Services, No Zero Trust Card Checkout):**
  - Cloudflare Worker server-side authentication (`worker/index.js`, `worker/auth.js`, `worker/loginPage.js`)
  - Intercepts ONLY `/admin-log` and `/admin-log/*` via `wrangler.jsonc` → `assets.run_worker_first`
  - Customer-facing routes stay 100% public and bypass Worker invocations
  - `PBKDF2-SHA256` (100,000 iterations) + `HMAC-SHA256` signed `__Host-anas_admin_session` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, 12h TTL)
  - Fail-closed (`503`) when `ADMIN_OWNER_EMAIL`, `ADMIN_PASSWORD_HASH`, or `SESSION_SECRET` is missing
  - Zero client-side PINs or hardcoded credentials

### Done Commits (Skip Next Time)
1. `5931682` — `chore: initial backup of Anas Bake`
2. `cd3393c` — `feat: add zero-quota admin product and storefront customizer`
3. `d552013` — `docs: add mandatory workflow blueprint and handoff log`
4. `ac6d7e8` — `feat: set real Anas Bake contact details and alphanumeric admin PIN` *(old PIN removed in `7bf3980`)*
5. `7090166` — `chore: add wrangler static assets config for Cloudflare deploy`
6. `3c81978` — `docs: verify live deployment on anas-bake.getmoddevice.workers.dev`
7. `2c4a203` — `feat: update exact Anas Bake shop address in Khurushkul`
8. `22f8eba` — `feat: add 3D brand logo to header, footer, and favicon`
9. `938317f` — `Add cake and ice cream market reference catalogue`
10. `e07a903` — `Use verified direct Wikimedia image assets`
11. `f1ba592` — `Optimize representative cake photo asset size`
12. `7bf3980` — `security: remove hardcoded admin PIN and client-side auth gate`
13. *(This branch `feat/worker-admin-auth`)* — `feat(auth): add server-side Cloudflare Worker auth for /admin-log/*`

### Next Exact Step
1. **Owner generates and sets 3 Cloudflare Worker secrets** (no card or Zero Trust required):
   - Run locally: `node scripts/generate-admin-secrets.mjs --email getmoddevice@gmail.com`
   - Add `ADMIN_OWNER_EMAIL`, `SESSION_SECRET`, and `ADMIN_PASSWORD_HASH` as **Secrets** in **Cloudflare Dashboard → Workers & Pages → anas-bake → Settings → Variables and Secrets** (or `wrangler secret put`).
2. **Merge `feat/worker-admin-auth` into `main`** so Cloudflare Workers Builds deploys the Worker + static assets.
3. **Run live unauthorized & authorized tests** before declaring `/admin-log/*` protected:
   - Anonymous `GET /` → `200 OK`
   - Anonymous `GET /admin-log/` → `302` to `/admin-log/_auth/login`
   - Wrong password → `401 Unauthorized`
   - Authorized login (`getmoddevice@gmail.com`) → `200 OK` on `/admin-log/`
   - Logout → clears session cookie and redirects to login
4. **Optional Git History Cleanup:** Old PIN still exists in earlier public commits (`ac6d7e8`..`f1ba592`).
