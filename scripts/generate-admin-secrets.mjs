#!/usr/bin/env node
/**
 * Local helper to generate Cloudflare Worker secrets for Anas Bake Admin.
 * Does NOT commit or transmit any secrets.
 *
 * Usage:
 *   node scripts/generate-admin-secrets.mjs --email getmoddevice@gmail.com
 *   printf '%s' 'YourStrongPassphrase!' | node scripts/generate-admin-secrets.mjs --email getmoddevice@gmail.com --password-stdin
 */

import readline from "node:readline";
import { base64UrlEncode, DEFAULT_PBKDF2_ITERATIONS, hashPassword, normalizeEmail } from "../worker/auth.js";

function parseArgs(argv) {
  let email = "getmoddevice@gmail.com";
  let passwordStdin = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--email" && argv[i + 1]) {
      email = argv[i + 1];
      i++;
    } else if (argv[i] === "--password-stdin") {
      passwordStdin = true;
    }
  }
  return { email: normalizeEmail(email), passwordStdin };
}

function readFromStdin() {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => resolve(data.replace(/\r?\n$/, "")));
    process.stdin.on("error", reject);
  });
}

function promptPassword(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    const origWrite = rl._writeToOutput.bind(rl);
    rl._writeToOutput = (str) => {
      if (str.includes(promptText)) {
        origWrite(str);
      } else {
        origWrite("*");
      }
    };
    rl.question(promptText, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

async function main() {
  const { email, passwordStdin } = parseArgs(process.argv.slice(2));
  const password = passwordStdin
    ? await readFromStdin()
    : await promptPassword("Enter a strong admin password (min 12 chars): ");

  if (!password || password.length < 12) {
    console.error("Error: Password must be at least 12 characters long.");
    process.exit(1);
  }

  const sessionSecret = base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)));
  const passwordHash = await hashPassword(password, DEFAULT_PBKDF2_ITERATIONS);

  console.log("\n=== Generated Worker Secrets (DO NOT COMMIT TO GIT) ===\n");
  console.log(`ADMIN_OWNER_EMAIL=${email}`);
  console.log(`SESSION_SECRET=${sessionSecret}`);
  console.log(`ADMIN_PASSWORD_HASH=${passwordHash}`);
  console.log("\n=== Run these commands to upload to Cloudflare Workers ===");
  console.log("wrangler secret put ADMIN_OWNER_EMAIL");
  console.log("wrangler secret put SESSION_SECRET");
  console.log("wrangler secret put ADMIN_PASSWORD_HASH");
  console.log("\n(Or set them in Cloudflare Dashboard → Workers & Pages → anas-bake → Settings → Variables and Secrets)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
