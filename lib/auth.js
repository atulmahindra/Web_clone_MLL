export const COOKIE = "admin_session";

// Admin panel password. Change it here; no environment variable is needed.
export const ADMIN_PASSWORD = "Admin@123";

async function hmac(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function checkPassword(input) {
  return input === ADMIN_PASSWORD;
}

export async function sessionToken() {
  return hmac(ADMIN_PASSWORD, "admin-session-v1");
}

export async function isAuthorized(cookieValue) {
  const expected = await sessionToken();
  return cookieValue === expected;
}
