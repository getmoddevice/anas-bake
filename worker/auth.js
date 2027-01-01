/**
 * Server-side Web Crypto authentication helpers for Anas Bake Admin.
 * Zero external dependencies — runs identically on Cloudflare Workers and Node.js.
 */

export const COOKIE_NAME_SECURE = "__Host-anas_admin_session";
export const COOKIE_NAME_LOCAL = "anas_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
export const MIN_SESSION_SECRET_LENGTH = 32;
export const PBKDF2_MIN_ITERATIONS = 10_000;
export const PBKDF2_MAX_ITERATIONS = 100_000; // Cloudflare Workers Web Crypto limit
export const DEFAULT_PBKDF2_ITERATIONS = 100_000;
export const PBKDF2_KEY_BYTES = 32;

const PASSWORD_HASH_PREFIX = "pbkdf2_sha256";
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

// Pre-generated dummy hash format used to equalize CPU work when email mismatches.
const DUMMY_SALT_B64URL = "AAAAAAAAAAAAAAAAAAAAAA";
const DUMMY_HASH_BYTES = new Uint8Array(PBKDF2_KEY_BYTES);

/**
 * Encode raw bytes to unpadded base64url string.
 * @param {Uint8Array} bytes
 * @returns {string}
 */
export function base64UrlEncode(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Decode an unpadded base64url string into bytes. Returns null on invalid input.
 * @param {string} input
 * @returns {Uint8Array | null}
 */
export function base64UrlDecode(input) {
  if (typeof input !== "string" || input.length === 0) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null;
  const padLen = (4 - (input.length % 4)) % 4;
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

/**
 * Constant-time byte array comparison.
 * @param {Uint8Array} a
 * @param {Uint8Array} b
 * @returns {boolean}
 */
export function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/**
 * Constant-time UTF-8 string comparison (hashes both inputs first so length is fixed).
 * @param {string} a
 * @param {string} b
 * @returns {Promise<boolean>}
 */
export async function timingSafeEqualStrings(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", textEncoder.encode(a)),
    crypto.subtle.digest("SHA-256", textEncoder.encode(b)),
  ]);
  return timingSafeEqualBytes(new Uint8Array(ha), new Uint8Array(hb));
}

/**
 * Normalize an email address for comparison.
 * @param {string} email
 * @returns {string}
 */
export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

/**
 * Parse and validate a stored PBKDF2 hash string:
 * pbkdf2_sha256$<iterations>$<salt_b64url>$<hash_b64url>
 * @param {string} storedHash
 */
export function parsePasswordHash(storedHash) {
  if (typeof storedHash !== "string") return null;
  const parts = storedHash.trim().split("$");
  if (parts.length !== 4) return null;
  const [algo, iterStr, saltB64, hashB64] = parts;
  if (algo !== PASSWORD_HASH_PREFIX) return null;
  if (!/^\d+$/.test(iterStr)) return null;
  const iterations = Number(iterStr);
  if (
    !Number.isSafeInteger(iterations) ||
    iterations < PBKDF2_MIN_ITERATIONS ||
    iterations > PBKDF2_MAX_ITERATIONS
  ) {
    return null;
  }
  const salt = base64UrlDecode(saltB64);
  const expectedHash = base64UrlDecode(hashB64);
  if (!salt || salt.length < 16 || !expectedHash || expectedHash.length !== PBKDF2_KEY_BYTES) {
    return null;
  }
  return { iterations, salt, expectedHash };
}

/**
 * Derive PBKDF2-SHA256 bytes from a password and salt.
 * @param {string} password
 * @param {Uint8Array} salt
 * @param {number} iterations
 * @returns {Promise<Uint8Array>}
 */
async function derivePbkdf2(password, salt, iterations) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations,
    },
    keyMaterial,
    PBKDF2_KEY_BYTES * 8
  );
  return new Uint8Array(derivedBits);
}

/**
 * Hash a plaintext password using PBKDF2-SHA256 with a random 16-byte salt.
 * @param {string} password
 * @param {number} [iterations]
 * @returns {Promise<string>}
 */
export async function hashPassword(password, iterations = DEFAULT_PBKDF2_ITERATIONS) {
  if (typeof password !== "string" || password.length === 0) {
    throw new Error("Password must be a non-empty string.");
  }
  if (iterations < PBKDF2_MIN_ITERATIONS || iterations > PBKDF2_MAX_ITERATIONS) {
    throw new Error(`Iterations must be between ${PBKDF2_MIN_ITERATIONS} and ${PBKDF2_MAX_ITERATIONS}.`);
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePbkdf2(password, salt, iterations);
  return `${PASSWORD_HASH_PREFIX}$${iterations}$${base64UrlEncode(salt)}$${base64UrlEncode(derived)}`;
}

/**
 * Verify a plaintext password against a stored PBKDF2 hash string.
 * @param {string} password
 * @param {string} storedHash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || password.length === 0) return false;
  const parsed = parsePasswordHash(storedHash);
  if (!parsed) return false;
  const derived = await derivePbkdf2(password, parsed.salt, parsed.iterations);
  return timingSafeEqualBytes(derived, parsed.expectedHash);
}

/**
 * Perform dummy PBKDF2 work so invalid-email requests take similar time to invalid-password ones.
 * @param {string} password
 * @param {number} [iterations]
 */
export async function burnDummyPasswordCheck(password, iterations = DEFAULT_PBKDF2_ITERATIONS) {
  const salt = base64UrlDecode(DUMMY_SALT_B64URL) || new Uint8Array(16);
  const clamped = Math.min(Math.max(iterations, PBKDF2_MIN_ITERATIONS), PBKDF2_MAX_ITERATIONS);
  const derived = await derivePbkdf2(password || "", salt, clamped);
  timingSafeEqualBytes(derived, DUMMY_HASH_BYTES);
}

/**
 * Import an HMAC-SHA256 signing key from the Worker SESSION_SECRET.
 * @param {string} secret
 * @returns {Promise<CryptoKey>}
 */
async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Create a signed session token: <payload_b64url>.<sig_b64url>
 * @param {string} email
 * @param {string} secret
 * @param {number} [nowSeconds]
 * @param {number} [ttlSeconds]
 * @returns {Promise<string>}
 */
export async function createSessionToken(
  email,
  secret,
  nowSeconds = Math.floor(Date.now() / 1000),
  ttlSeconds = SESSION_TTL_SECONDS
) {
  const nonceBytes = crypto.getRandomValues(new Uint8Array(16));
  const payload = {
    v: 1,
    sub: normalizeEmail(email),
    iat: nowSeconds,
    exp: nowSeconds + ttlSeconds,
    jti: base64UrlEncode(nonceBytes),
  };
  const payloadB64 = base64UrlEncode(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payloadB64));
  return `${payloadB64}.${base64UrlEncode(new Uint8Array(sig))}`;
}

/**
 * Verify a signed session token and confirm subject, expiration, and format.
 * Returns the decoded payload on success or null on any failure.
 * @param {string | null | undefined} token
 * @param {string} secret
 * @param {string} expectedEmail
 * @param {number} [nowSeconds]
 */
export async function verifySessionToken(
  token,
  secret,
  expectedEmail,
  nowSeconds = Math.floor(Date.now() / 1000)
) {
  if (typeof token !== "string" || token.length < 16) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const sigBytes = base64UrlDecode(sigB64);
  if (!sigBytes || sigBytes.length !== 32) return null;

  const key = await importHmacKey(secret);
  const expectedSig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, textEncoder.encode(payloadB64))
  );
  if (!timingSafeEqualBytes(sigBytes, expectedSig)) return null;

  const payloadBytes = base64UrlDecode(payloadB64);
  if (!payloadBytes) return null;

  let payload;
  try {
    payload = JSON.parse(textDecoder.decode(payloadBytes));
  } catch {
    return null;
  }

  if (!payload || typeof payload !== "object") return null;
  if (payload.v !== 1) return null;
  if (typeof payload.sub !== "string" || typeof payload.jti !== "string") return null;
  if (typeof payload.iat !== "number" || typeof payload.exp !== "number") return null;
  if (!Number.isFinite(payload.iat) || !Number.isFinite(payload.exp)) return null;
  if (payload.exp <= nowSeconds) return null;
  if (payload.iat > nowSeconds + 60) return null; // Reject tokens minted in the future

  const emailMatches = await timingSafeEqualStrings(
    normalizeEmail(payload.sub),
    normalizeEmail(expectedEmail)
  );
  if (!emailMatches) return null;

  return payload;
}

/**
 * Determine whether the request is running over HTTPS.
 * Uses __Host- cookie prefix and Secure flag on all HTTPS requests.
 * @param {URL} url
 * @returns {boolean}
 */
export function isHttpsUrl(url) {
  return url.protocol === "https:";
}

/**
 * Return the appropriate cookie name for the request protocol.
 * @param {boolean} isHttps
 * @returns {string}
 */
export function getSessionCookieName(isHttps) {
  return isHttps ? COOKIE_NAME_SECURE : COOKIE_NAME_LOCAL;
}

/**
 * Extract a named cookie value from a Cookie header.
 * @param {string | null} cookieHeader
 * @param {string} name
 * @returns {string | null}
 */
export function parseCookie(cookieHeader, name) {
  if (!cookieHeader || typeof cookieHeader !== "string") return null;
  const pairs = cookieHeader.split(";");
  for (const rawPair of pairs) {
    const eqIdx = rawPair.indexOf("=");
    if (eqIdx === -1) continue;
    const key = rawPair.slice(0, eqIdx).trim();
    if (key === name) {
      return rawPair.slice(eqIdx + 1).trim();
    }
  }
  return null;
}

/**
 * Build Set-Cookie header for an authenticated admin session.
 * @param {string} token
 * @param {boolean} isHttps
 * @param {number} [maxAge]
 * @returns {string}
 */
export function buildSessionCookie(token, isHttps, maxAge = SESSION_TTL_SECONDS) {
  const name = getSessionCookieName(isHttps);
  const parts = [
    `${name}=${token}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

/**
 * Build Set-Cookie header that clears the admin session cookie.
 * @param {boolean} isHttps
 * @returns {string}
 */
export function buildClearSessionCookie(isHttps) {
  const name = getSessionCookieName(isHttps);
  const parts = [
    `${name}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

/**
 * Validate and sanitize redirect target so it can only point inside /admin-log/.
 * Prevents open redirects.
 * @param {string | null | undefined} raw
 * @returns {string}
 */
export function sanitizeNextPath(raw) {
  const fallback = "/admin-log/";
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/admin-log")) return fallback;
  if (trimmed.startsWith("//") || trimmed.includes("\\") || /[\r\n\0]/.test(trimmed)) {
    return fallback;
  }
  // Ensure next path is exactly /admin-log or starts with /admin-log/, and never loops to _auth
  if (trimmed !== "/admin-log" && !trimmed.startsWith("/admin-log/")) return fallback;
  if (trimmed.startsWith("/admin-log/_auth")) return fallback;
  return trimmed;
}

/**
 * Validate that a state-changing request originates from the same origin (CSRF protection).
 * @param {Request} request
 * @param {URL} requestUrl
 * @returns {boolean}
 */
export function isSameOrigin(request, requestUrl) {
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      return new URL(origin).origin === requestUrl.origin;
    } catch {
      return false;
    }
  }
  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      return new URL(referer).origin === requestUrl.origin;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Normalize a URL pathname defensively (decode percent-encoding once, collapse slashes).
 * Returns null if decoding fails (malformed URL).
 * @param {string} rawPathname
 * @returns {string | null}
 */
export function normalizePathname(rawPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }
  // Collapse consecutive slashes and resolve simple dot segments defensively.
  const collapsed = decoded.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
  const segments = collapsed.split("/");
  const resolved = [];
  for (const seg of segments) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      resolved.pop();
    } else {
      resolved.push(seg);
    }
  }
  const result = "/" + resolved.join("/");
  return collapsed.endsWith("/") && result !== "/" ? result + "/" : result;
}

/**
 * Return true if the normalized pathname targets the protected /admin-log area.
 * @param {string} pathname
 * @returns {boolean}
 */
export function isProtectedAdminPath(pathname) {
  return pathname === "/admin-log" || pathname.startsWith("/admin-log/");
}

/**
 * Validate that all required Worker secrets are present and properly formatted.
 * @param {Record<string, unknown> | undefined} env
 * @returns {{ ok: true, ownerEmail: string, passwordHash: string, sessionSecret: string } | { ok: false, reason: string }}
 */
export function validateEnvConfig(env) {
  if (!env || typeof env !== "object") {
    return { ok: false, reason: "missing_env" };
  }
  const ownerEmail = typeof env.ADMIN_OWNER_EMAIL === "string" ? normalizeEmail(env.ADMIN_OWNER_EMAIL) : "";
  const passwordHash = typeof env.ADMIN_PASSWORD_HASH === "string" ? env.ADMIN_PASSWORD_HASH.trim() : "";
  const sessionSecret = typeof env.SESSION_SECRET === "string" ? env.SESSION_SECRET : "";

  if (!ownerEmail || !ownerEmail.includes("@")) {
    return { ok: false, reason: "invalid_owner_email" };
  }
  if (!parsePasswordHash(passwordHash)) {
    return { ok: false, reason: "invalid_password_hash" };
  }
  if (sessionSecret.length < MIN_SESSION_SECRET_LENGTH) {
    return { ok: false, reason: "invalid_session_secret" };
  }
  return { ok: true, ownerEmail, passwordHash, sessionSecret };
}
