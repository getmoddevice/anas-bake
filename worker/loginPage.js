/**
 * Self-contained HTML login page for Anas Bake Admin.
 * Zero external requests, zero inline scripts, strict CSP compatible.
 */

/**
 * Escape HTML special characters to prevent XSS.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Render the Admin Login HTML page.
 * @param {{ next?: string, error?: string, email?: string }} [options]
 * @returns {string}
 */
export function renderLoginPage(options = {}) {
  const safeNext = escapeHtml(options.next || "/admin-log/");
  const safeEmail = escapeHtml(options.email || "");
  const errorHtml = options.error
    ? `<div class="error" role="alert">${escapeHtml(options.error)}</div>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Admin Sign In — Anas Bake</title>
  <style>
    :root {
      --cream: #fff8f0;
      --cocoa: #3d2314;
      --cocoa-muted: #6f4e37;
      --rose: #c44569;
      --rose-hover: #a83254;
      --border: rgba(61, 35, 20, 0.14);
      --danger-bg: #fff1f2;
      --danger-border: #fecdd3;
      --danger-text: #9f1239;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(160deg, #fff8f0 0%, #fdeee4 55%, #f9e0d9 100%);
      color: var(--cocoa);
    }
    .card {
      width: 100%;
      max-width: 420px;
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 32px 28px;
      box-shadow: 0 20px 50px rgba(61, 35, 20, 0.1);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 700;
      color: #065f46;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 999px;
      padding: 5px 12px;
      margin-bottom: 14px;
    }
    h1 {
      margin: 0 0 6px;
      font-size: 24px;
      line-height: 1.25;
      letter-spacing: -0.02em;
    }
    .subtitle {
      margin: 0 0 22px;
      font-size: 13.5px;
      line-height: 1.5;
      color: var(--cocoa-muted);
    }
    .error {
      margin: 0 0 18px;
      padding: 11px 14px;
      border-radius: 12px;
      background: var(--danger-bg);
      border: 1px solid var(--danger-border);
      color: var(--danger-text);
      font-size: 13px;
      font-weight: 600;
    }
    label {
      display: block;
      font-size: 13px;
      font-weight: 700;
      margin: 0 0 6px;
    }
    input[type="email"],
    input[type="password"] {
      width: 100%;
      padding: 11px 14px;
      margin-bottom: 16px;
      border: 1px solid var(--border);
      border-radius: 12px;
      font-size: 15px;
      color: var(--cocoa);
      background: #fffcfa;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    input:focus {
      border-color: var(--rose);
      box-shadow: 0 0 0 3px rgba(196, 69, 105, 0.16);
    }
    button {
      width: 100%;
      padding: 12px 16px;
      border: 0;
      border-radius: 999px;
      background: var(--rose);
      color: #ffffff;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    button:hover {
      background: var(--rose-hover);
    }
    .footer-link {
      display: block;
      text-align: center;
      margin-top: 18px;
      font-size: 13px;
      font-weight: 600;
      color: var(--cocoa-muted);
      text-decoration: none;
    }
    .footer-link:hover {
      color: var(--rose);
      text-decoration: underline;
    }
    .note {
      margin: 14px 0 0;
      font-size: 11.5px;
      text-align: center;
      color: var(--cocoa-muted);
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="badge">&#128274; Server-Side Worker Auth</div>
    <h1>Anas Bake Admin</h1>
    <p class="subtitle">
      Sign in with the authorized owner account to access <strong>/admin-log/</strong>.<br />
      শুধুমাত্র অনুমোদিত ওনার অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
    </p>
    ${errorHtml}
    <form method="POST" action="/admin-log/_auth/login" autocomplete="on">
      <input type="hidden" name="next" value="${safeNext}" />
      <label for="email">Owner Email / ইমেইল</label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autocomplete="username"
        value="${safeEmail}"
        placeholder="owner@example.com"
      />
      <label for="password">Password / পাসওয়ার্ড</label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autocomplete="current-password"
        placeholder="Enter admin password"
      />
      <button type="submit">Sign In / সাইন ইন</button>
    </form>
    <p class="note">Protected via signed HttpOnly session cookie (no client-side secrets).</p>
    <a class="footer-link" href="/">&larr; Back to Anas Bake Storefront</a>
  </main>
</body>
</html>`;
}
