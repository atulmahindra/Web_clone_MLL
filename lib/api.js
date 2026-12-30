// MLL_WEB_API (../MLL_WEB_API). Set NEXT_PUBLIC_API_URL, e.g. http://localhost:3000 in .env.local, and:
// - pages are rendered from the API's content (this Next server fetches GET /api/v1/content), and
// - the admin panel calls the API from the browser: login, save and upload go straight to
//   NEXT_PUBLIC_API_URL/api/v1/..., with the token from login kept in the admin_session cookie.
//   So the API's CORS_ORIGINS must list this site's origin (http://localhost:4200).
// Without it, the site keeps using content/site.json (or Vercel Blob on production) and the shared password.
//
// Used in the browser as well as on the server: import nothing server-only here. NEXT_PUBLIC_ means
// Next builds the value into the browser code, so set it before `next build`.

export const COOKIE = "admin_session";

const base = () => (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export const apiEnabled = () => Boolean(base());

// fetch() against /api/v1 of the API. A network failure or timeout becomes an error that names the API.
export async function apiFetch(path, { token, timeout = 15000, ...init } = {}) {
  const url = `${base()}/api/v1${path}`;
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  try {
    return await fetch(url, { cache: "no-store", ...init, headers, signal: AbortSignal.timeout(timeout) });
  } catch (err) {
    const why = err.name === "TimeoutError" ? `no answer in ${timeout / 1000} s` : err.cause?.code || err.message;
    throw new Error(`Could not reach MLL_WEB_API at ${base()} (${why})`);
  }
}

// The API answers errors as { error }; turn a failed response into an Error with that message. A 5xx
// usually means the API can't reach its database, which its /health page shows.
export async function apiError(res) {
  const body = await res.json().catch(() => ({}));
  const hint = res.status >= 500 ? `. Is its database reachable? See ${base()}/health` : "";
  return new Error(`MLL_WEB_API answered ${res.status}${body.error ? `: ${body.error}` : ""}${hint}`);
}

// Browser only: the token from POST /auth/login, kept in a cookie so the middleware and the admin page
// (server side) see it too. It expires with the token.
export function saveToken(token, expiresAt) {
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${COOKIE}=${token}; path=/; expires=${new Date(expiresAt).toUTCString()}; samesite=lax${secure}`;
}

export function readToken() {
  return document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`))?.[1] || "";
}
