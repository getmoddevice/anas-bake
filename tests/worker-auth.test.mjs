import assert from "node:assert/strict";
import { before, beforeEach, describe, it } from "node:test";
import worker, { _resetRateLimiterForTests } from "../worker/index.js";
import {
  COOKIE_NAME_SECURE,
  base64UrlEncode,
  createSessionToken,
  hashPassword,
  sanitizeNextPath,
  verifySessionToken,
} from "../worker/auth.js";

const ORIGIN = "https://anas-bake.getmoddevice.workers.dev";
const OWNER_EMAIL = "getmoddevice@gmail.com";
const TEST_PASSWORD = "Test-Only-Strong-Passphrase-2027!";
const TEST_SECRET = base64UrlEncode(new Uint8Array(32).fill(42));

let passwordHash;

function createMockAssets() {
  return {
    async fetch(request) {
      const url = new URL(request.url);
      if (url.pathname === "/" || url.pathname === "/index.html") {
        return new Response("<html><body>Anas Bake Storefront</body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }
      if (url.pathname === "/admin-log/" || url.pathname === "/admin-log/index.html") {
        return new Response("<html><body>Secret Admin Panel</body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }
      if (url.pathname === "/admin-log/index.txt") {
        return new Response("RSC admin payload", {
          status: 200,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
      if (url.pathname === "/logo.png") {
        return new Response("PNGDATA", {
          status: 200,
          headers: { "Content-Type": "image/png" },
        });
      }
      return new Response("Not Found", { status: 404 });
    },
  };
}

function makeEnv(overrides = {}) {
  return {
    ASSETS: createMockAssets(),
    ADMIN_OWNER_EMAIL: OWNER_EMAIL,
    ADMIN_PASSWORD_HASH: passwordHash,
    SESSION_SECRET: TEST_SECRET,
    ...overrides,
  };
}

function extractCookiePair(setCookieHeader) {
  assert.ok(setCookieHeader, "Expected Set-Cookie header");
  return setCookieHeader.split(";")[0];
}

describe("Anas Bake Worker server-side auth", () => {
  before(async () => {
    passwordHash = await hashPassword(TEST_PASSWORD, 10_000);
  });

  beforeEach(() => {
    _resetRateLimiterForTests();
  });

  it("keeps customer-facing routes completely public", async () => {
    const env = makeEnv();
    const homeRes = await worker.fetch(new Request(`${ORIGIN}/`), env);
    assert.equal(homeRes.status, 200);
    assert.match(await homeRes.text(), /Storefront/);

    const logoRes = await worker.fetch(new Request(`${ORIGIN}/logo.png`), env);
    assert.equal(logoRes.status, 200);
  });

  it("fails closed (503) when required Worker secrets are missing or malformed", async () => {
    const missingEnv = makeEnv({ SESSION_SECRET: "", ADMIN_PASSWORD_HASH: "" });
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/`, { headers: { Accept: "text/html" } }),
      missingEnv
    );
    assert.equal(res.status, 503);
    const body = await res.text();
    assert.doesNotMatch(body, /Secret Admin Panel/);
    assert.equal(res.headers.get("Cache-Control")?.includes("no-store"), true);
  });

  it("redirects unauthorized HTML requests on /admin-log/* to login", async () => {
    const env = makeEnv();
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/`, { headers: { Accept: "text/html" } }),
      env
    );
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("Location"), "/admin-log/_auth/login?next=%2Fadmin-log%2F");
    assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow, noarchive");
  });

  it("returns 401 for unauthorized non-HTML requests on /admin-log/*", async () => {
    const env = makeEnv();
    const res = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/index.txt`, { headers: { Accept: "text/plain" } }),
      env
    );
    assert.equal(res.status, 401);
  });

  it("blocks path normalization bypass attempts", async () => {
    const env = makeEnv();
    const attempts = [
      `${ORIGIN}/admin-log`,
      `${ORIGIN}//admin-log/`,
      `${ORIGIN}/%61dmin-log/`,
      `${ORIGIN}/admin-log/./index.html`,
      `${ORIGIN}/admin-log/../admin-log/`,
    ];
    for (const target of attempts) {
      const res = await worker.fetch(
        new Request(target, { headers: { Accept: "text/html" } }),
        env
      );
      assert.equal(res.status, 302, `Expected 302 for bypass attempt: ${target}`);
      assert.match(res.headers.get("Location") || "", /^\/admin-log\/_auth\/login/);
    }
  });

  it("rejects wrong email and wrong password with 401", async () => {
    const env = makeEnv();

    const wrongEmailRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/login`, {
        method: "POST",
        headers: {
          Origin: ORIGIN,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: "intruder@example.com", password: TEST_PASSWORD }),
      }),
      env
    );
    assert.equal(wrongEmailRes.status, 401);
    const wrongEmailJson = await wrongEmailRes.json();

    const wrongPassRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/login`, {
        method: "POST",
        headers: {
          Origin: ORIGIN,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: OWNER_EMAIL, password: "wrong-password-123" }),
      }),
      env
    );
    assert.equal(wrongPassRes.status, 401);
    const wrongPassJson = await wrongPassRes.json();

    // Generic error must not leak which field failed.
    assert.equal(wrongEmailJson.error, wrongPassJson.error);
  });

  it("rejects cross-origin POST login and logout (CSRF protection)", async () => {
    const env = makeEnv();

    const loginRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/login`, {
        method: "POST",
        headers: {
          Origin: "https://evil.example.com",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ email: OWNER_EMAIL, password: TEST_PASSWORD }),
      }),
      env
    );
    assert.equal(loginRes.status, 403);

    const logoutRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/logout`, {
        method: "POST",
        headers: { Origin: "https://evil.example.com" },
      }),
      env
    );
    assert.equal(logoutRes.status, 403);
  });

  it("sanitizes open-redirect next parameters", () => {
    assert.equal(sanitizeNextPath("https://evil.com"), "/admin-log/");
    assert.equal(sanitizeNextPath("//evil.com/admin-log"), "/admin-log/");
    assert.equal(sanitizeNextPath("/admin-log\\@evil.com"), "/admin-log/");
    assert.equal(sanitizeNextPath("/admin-log/_auth/logout"), "/admin-log/");
    assert.equal(sanitizeNextPath("/"), "/admin-log/");
    assert.equal(sanitizeNextPath("/admin-log/?tab=orders"), "/admin-log/?tab=orders");
  });

  it("issues signed HttpOnly/Secure/SameSite cookie on valid login and grants access", async () => {
    const env = makeEnv();

    const loginRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/login`, {
        method: "POST",
        headers: {
          Origin: ORIGIN,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          email: OWNER_EMAIL.toUpperCase(),
          password: TEST_PASSWORD,
          next: "https://evil.example.com",
        }),
      }),
      env
    );
    assert.equal(loginRes.status, 303);
    assert.equal(loginRes.headers.get("Location"), "/admin-log/");

    const setCookie = loginRes.headers.get("Set-Cookie") || "";
    assert.match(setCookie, new RegExp(`^${COOKIE_NAME_SECURE}=`));
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /Secure/);
    assert.match(setCookie, /SameSite=Lax/);
    assert.match(setCookie, /Path=\//);
    assert.match(setCookie, /Max-Age=43200/);

    const cookiePair = extractCookiePair(setCookie);

    // Authorized session endpoint
    const sessionRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/session`, { headers: { Cookie: cookiePair } }),
      env
    );
    assert.equal(sessionRes.status, 200);
    const sessionJson = await sessionRes.json();
    assert.equal(sessionJson.authenticated, true);
    assert.equal(sessionJson.email, OWNER_EMAIL);

    // Authorized admin panel access
    const adminRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/`, {
        headers: { Accept: "text/html", Cookie: cookiePair },
      }),
      env
    );
    assert.equal(adminRes.status, 200);
    assert.match(await adminRes.text(), /Secret Admin Panel/);
    assert.match(adminRes.headers.get("Cache-Control") || "", /no-store/);
    assert.equal(adminRes.headers.get("X-Frame-Options"), "DENY");
    assert.equal(adminRes.headers.get("X-Content-Type-Options"), "nosniff");

    // Logout clears cookie
    const logoutRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/logout`, {
        method: "POST",
        headers: { Origin: ORIGIN, Cookie: cookiePair },
      }),
      env
    );
    assert.equal(logoutRes.status, 303);
    assert.equal(logoutRes.headers.get("Location"), "/admin-log/_auth/login");
    assert.match(logoutRes.headers.get("Set-Cookie") || "", /Max-Age=0/);
  });

  it("rejects tampered, expired, and wrong-subject session tokens", async () => {
    const now = Math.floor(Date.now() / 1000);
    const validToken = await createSessionToken(OWNER_EMAIL, TEST_SECRET, now, 600);
    assert.ok(await verifySessionToken(validToken, TEST_SECRET, OWNER_EMAIL, now));

    // Tampered signature
    const [payload, sig] = validToken.split(".");
    const tampered = `${payload}.${sig.slice(0, -1)}${sig.endsWith("A") ? "B" : "A"}`;
    assert.equal(await verifySessionToken(tampered, TEST_SECRET, OWNER_EMAIL, now), null);

    // Wrong signing secret
    const wrongSecret = base64UrlEncode(new Uint8Array(32).fill(99));
    assert.equal(await verifySessionToken(validToken, wrongSecret, OWNER_EMAIL, now), null);

    // Wrong expected owner email
    assert.equal(await verifySessionToken(validToken, TEST_SECRET, "other@example.com", now), null);

    // Expired token
    const expiredToken = await createSessionToken(OWNER_EMAIL, TEST_SECRET, now - 1000, 600);
    assert.equal(await verifySessionToken(expiredToken, TEST_SECRET, OWNER_EMAIL, now), null);
  });

  it("rate limits repeated failed logins from the same IP (429)", async () => {
    const env = makeEnv();
    const ip = "203.0.113.10";

    for (let i = 0; i < 10; i++) {
      const res = await worker.fetch(
        new Request(`${ORIGIN}/admin-log/_auth/login`, {
          method: "POST",
          headers: {
            Origin: ORIGIN,
            "CF-Connecting-IP": ip,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ email: OWNER_EMAIL, password: "wrong" }),
        }),
        env
      );
      assert.equal(res.status, 401);
    }

    const blockedRes = await worker.fetch(
      new Request(`${ORIGIN}/admin-log/_auth/login`, {
        method: "POST",
        headers: {
          Origin: ORIGIN,
          "CF-Connecting-IP": ip,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: OWNER_EMAIL, password: TEST_PASSWORD }),
      }),
      env
    );
    assert.equal(blockedRes.status, 429);
    assert.ok(blockedRes.headers.get("Retry-After"));
  });
});
