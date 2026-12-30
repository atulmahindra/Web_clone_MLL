import { apiEnabled, COOKIE } from "./api";

// Server only (never import this into a client component: it holds the password).
export { COOKIE };

// Without NEXT_PUBLIC_API_URL: one shared admin password, set here. With it, admins log in with their
// MLL_WEB_API email and password instead, and the cookie holds the token the API issued.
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

// The API's token is a JWT. Only the API knows its secret, so here we can only read the expiry: the
// middleware turns away a missing or expired token, and the API checks the signature on every save
// and upload, and before the admin page is shown (GET /auth/me).
function tokenUnexpired(token) {
  try {
    const { exp } = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof exp === "number" && exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export async function isAuthorized(cookieValue) {
  if (!cookieValue) return false;
  if (apiEnabled()) return tokenUnexpired(cookieValue);
  return cookieValue === (await sessionToken());
}
