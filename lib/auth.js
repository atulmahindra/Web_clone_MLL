export const COOKIE = "admin_session";

async function hmac(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function checkPassword(input) {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && input === pw;
}

export async function sessionToken() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return hmac(pw, "admin-session-v1");
}

export async function isAuthorized(cookieValue) {
  const expected = await sessionToken();
  return Boolean(expected) && cookieValue === expected;
}
