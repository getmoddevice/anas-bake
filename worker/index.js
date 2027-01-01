/**
 * Cloudflare Worker entrypoint for Anas Bake.
 *
 * Security model:
 * - Only /admin-log and /admin-log/* are intercepted via assets.run_worker_first.
 * - All customer-facing routes remain public and bypass Worker auth completely.
 * - Fails closed (503) if required Worker secrets are missing or invalid.
 * - Uses PBKDF2-SHA256 password verification and HMAC-SHA256 signed HttpOnly cookies.
 */

import {
  buildClearSessionCookie,
  buildSessionCookie,
  burnDummyPasswordCheck,
  createSessionToken,
  getSessionCookieName,
  isHttpsUrl,
  isProtectedAdminPath,
  isSameOrigin,
  normalizeEmail,
  normalizePathname,
  parseCookie,
  parsePasswordHash,
  sanitizeNextPath,
  timingSafeEqualStrings,
  validateEnvConfig,
  verifyPassword,
  verifySessionToken,
} from "./auth.js";
import { renderLoginPage } from "./loginPage.js";

const LOGIN_PATH = "/admin-log/_auth/login";
const LOGOUT_PATH = "/admin-log/_auth/logout";
const SESSION_PATH = "/admin-log/_auth/session";

// Best-effort per-isolate rate limiter (resets when isolate recycles; zero paid KV/DO cost).
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_FAILURES = 10;
const failedLoginBuckets = new Map();

function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function checkRateLimit(ip, nowMs = Date.now()) {
  const entry = failedLoginBuckets.get(ip);
  if (!entry) return { allowed: true, retryAfter: 0 };
  if (nowMs >= entry.resetAt) {
    failedLoginBuckets.delete(ip);
    return { allowed: true, retryAfter: 0 };
  }
  if (entry.count >= RATE_LIMIT_MAX_FAILURES) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.resetAt - nowMs) / 1000)) };
  }
  return { allowed: true, retryAfter: 0 };
}

function recordLoginFailure(ip, nowMs = Date.now()) {
  // Bound memory usage inside a single Worker isolate.
  if (failedLoginBuckets.size > 1000) {
    for (const [key, val] of failedLoginBuckets.entries()) {
      if (nowMs >= val.resetAt) failedLoginBuckets.delete(key);
    }
  }
  const existing = failedLoginBuckets.get(ip);
  if (!existing || nowMs >= existing.resetAt) {
    failedLoginBuckets.set(ip, { count: 1, resetAt: nowMs + RATE_LIMIT_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function clearLoginFailures(ip) {
  failedLoginBuckets.delete(ip);
}

function applyAdminSecurityHeaders(headers, isLoginPage = false) {
  headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  headers.set("Pragma", "no-cache");
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "no-referrer");
  if (isLoginPage) {
    headers.set(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
    );
  }
  return headers;
}

function htmlResponse(html, status = 200, extraHeaders = {}, isLoginPage = true) {
  const headers = applyAdminSecurityHeaders(
    new Headers({ "Content-Type": "text/html; charset=utf-8", ...extraHeaders }),
    isLoginPage
  );
  return new Response(html, { status, headers });
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  const headers = applyAdminSecurityHeaders(
    new Headers({ "Content-Type": "application/json; charset=utf-8", ...extraHeaders }),
    false
  );
  return new Response(JSON.stringify(data), { status, headers });
}

function redirectResponse(location, status = 302, extraHeaders = {}) {
  const headers = applyAdminSecurityHeaders(
    new Headers({ Location: location, ...extraHeaders }),
    false
  );
  return new Response(null, { status, headers });
}

function wantsJson(request) {
  const accept = (request.headers.get("Accept") || "").toLowerCase();
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  return accept.includes("application/json") && !accept.includes("text/html") || contentType.includes("application/json");
}

function wantsHtml(request) {
  const accept = (request.headers.get("Accept") || "").toLowerCase();
  return accept === "" || accept.includes("text/html") || accept.includes("*/*");
}

async function readCredentials(request) {
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  try {
    if (contentType.includes("application/json")) {
      const body = await request.json();
      if (!body || typeof body !== "object") return null;
      return {
        email: typeof body.email === "string" ? body.email : "",
        password: typeof body.password === "string" ? body.password : "",
        next: typeof body.next === "string" ? body.next : "/admin-log/",
      };
    }
    if (contentType.includes("application/x-www-form-urlencoded")) {
      const text = await request.text();
      if (text.length > 8192) return null;
      const params = new URLSearchParams(text);
      return {
        email: params.get("email") || "",
        password: params.get("password") || "",
        next: params.get("next") || "/admin-log/",
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function getAuthenticatedSession(request, url, config) {
  const isHttps = isHttpsUrl(url);
  const cookieName = getSessionCookieName(isHttps);
  const token = parseCookie(request.headers.get("Cookie"), cookieName);
  if (!token) return null;
  return verifySessionToken(token, config.sessionSecret, config.ownerEmail);
}

/**
 * Reset the in-memory rate-limit map (intended for automated tests only).
 */
export function _resetRateLimiterForTests() {
  failedLoginBuckets.clear();
}

const worker = {
  /**
   * @param {Request} request
   * @param {{ ASSETS: { fetch: (req: Request) => Promise<Response> }, ADMIN_OWNER_EMAIL?: string, ADMIN_PASSWORD_HASH?: string, SESSION_SECRET?: string }} env
   * @returns {Promise<Response>}
   */
  async fetch(request, env) {
    const url = new URL(request.url);
    const normalizedPath = normalizePathname(url.pathname);

    if (normalizedPath === null) {
      return jsonResponse({ ok: false, error: "Bad Request" }, 400);
    }

    // Keep all customer-facing routes public and untouched.
    if (!isProtectedAdminPath(normalizedPath)) {
      return env.ASSETS.fetch(request);
    }

    // Fail closed if required secrets are missing or malformed.
    const config = validateEnvConfig(env);
    if (!config.ok) {
      return htmlResponse(
        renderLoginPage({
          error:
            "Admin authentication is not configured on the server yet (missing Worker secrets). Access is blocked for safety.",
        }),
        503,
        {},
        true
      );
    }

    const isHttps = isHttpsUrl(url);
    const method = request.method.toUpperCase();

    // --- Auth endpoint: GET /admin-log/_auth/session ---
    if (normalizedPath === SESSION_PATH || normalizedPath === `${SESSION_PATH}/`) {
      if (method !== "GET" && method !== "HEAD") {
        return jsonResponse({ ok: false, error: "Method Not Allowed" }, 405, { Allow: "GET, HEAD" });
      }
      const session = await getAuthenticatedSession(request, url, config);
      if (!session) {
        return jsonResponse({ authenticated: false }, 401);
      }
      return jsonResponse({ authenticated: true, email: session.sub, exp: session.exp }, 200);
    }

    // --- Auth endpoint: /admin-log/_auth/login ---
    if (normalizedPath === LOGIN_PATH || normalizedPath === `${LOGIN_PATH}/`) {
      if (method === "GET" || method === "HEAD") {
        const nextPath = sanitizeNextPath(url.searchParams.get("next"));
        const existingSession = await getAuthenticatedSession(request, url, config);
        if (existingSession) {
          return redirectResponse(nextPath, 302);
        }
        return htmlResponse(renderLoginPage({ next: nextPath }), 200, {}, true);
      }

      if (method === "POST") {
        if (!isSameOrigin(request, url)) {
          return jsonResponse({ ok: false, error: "Cross-origin request rejected." }, 403);
        }

        const clientIp = getClientIp(request);
        const rate = checkRateLimit(clientIp);
        if (!rate.allowed) {
          if (wantsJson(request)) {
            return jsonResponse(
              { ok: false, error: "Too many failed attempts. Please try again later." },
              429,
              { "Retry-After": String(rate.retryAfter) }
            );
          }
          return htmlResponse(
            renderLoginPage({
              error: "Too many failed sign-in attempts. Please wait and try again.",
            }),
            429,
            { "Retry-After": String(rate.retryAfter) },
            true
          );
        }

        const creds = await readCredentials(request);
        if (!creds) {
          return jsonResponse({ ok: false, error: "Invalid request payload." }, 400);
        }

        const nextPath = sanitizeNextPath(creds.next);
        const candidateEmail = normalizeEmail(creds.email);
        const emailMatches = await timingSafeEqualStrings(candidateEmail, config.ownerEmail);

        let passwordMatches = false;
        if (emailMatches) {
          passwordMatches = await verifyPassword(creds.password, config.passwordHash);
        } else {
          const parsed = parsePasswordHash(config.passwordHash);
          await burnDummyPasswordCheck(creds.password, parsed?.iterations);
        }

        if (!emailMatches || !passwordMatches) {
          recordLoginFailure(clientIp);
          if (wantsJson(request)) {
            return jsonResponse({ ok: false, error: "Invalid email or password." }, 401);
          }
          return htmlResponse(
            renderLoginPage({
              next: nextPath,
              email: candidateEmail,
              error: "Invalid email or password. / ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।",
            }),
            401,
            {},
            true
          );
        }

        clearLoginFailures(clientIp);
        const token = await createSessionToken(config.ownerEmail, config.sessionSecret);
        const setCookie = buildSessionCookie(token, isHttps);

        if (wantsJson(request)) {
          return jsonResponse({ ok: true, redirectTo: nextPath }, 200, { "Set-Cookie": setCookie });
        }
        return redirectResponse(nextPath, 303, { "Set-Cookie": setCookie });
      }

      return jsonResponse({ ok: false, error: "Method Not Allowed" }, 405, { Allow: "GET, HEAD, POST" });
    }

    // --- Auth endpoint: POST /admin-log/_auth/logout ---
    if (normalizedPath === LOGOUT_PATH || normalizedPath === `${LOGOUT_PATH}/`) {
      if (method !== "POST") {
        return jsonResponse({ ok: false, error: "Method Not Allowed" }, 405, { Allow: "POST" });
      }
      if (!isSameOrigin(request, url)) {
        return jsonResponse({ ok: false, error: "Cross-origin request rejected." }, 403);
      }
      const clearCookie = buildClearSessionCookie(isHttps);
      if (wantsJson(request)) {
        return jsonResponse({ ok: true, redirectTo: LOGIN_PATH }, 200, { "Set-Cookie": clearCookie });
      }
      return redirectResponse(LOGIN_PATH, 303, { "Set-Cookie": clearCookie });
    }

    // --- Any other /admin-log or /admin-log/* route requires a valid session ---
    const session = await getAuthenticatedSession(request, url, config);
    if (!session) {
      if (wantsHtml(request) && !normalizedPath.endsWith(".txt") && !normalizedPath.endsWith(".json")) {
        const nextPath = sanitizeNextPath(normalizedPath + url.search);
        return redirectResponse(`${LOGIN_PATH}?next=${encodeURIComponent(nextPath)}`, 302);
      }
      return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
    }

    // Canonicalize bare /admin-log to /admin-log/ to match Next.js trailingSlash: true.
    if (normalizedPath === "/admin-log") {
      return redirectResponse(`/admin-log/${url.search}`, 302);
    }

    // Serve the protected static asset with strict no-store & security headers.
    const assetResponse = await env.ASSETS.fetch(request);
    const headers = applyAdminSecurityHeaders(new Headers(assetResponse.headers), false);
    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};

export default worker;
