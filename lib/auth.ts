export const AUTH_COOKIE_NAME = "outreach_session";

const DEFAULT_LOGIN = "aiera";
const DEFAULT_PASSWORD = "coders2026";
const TOKEN_VERSION = "v1";

export function isAuthEnabled() {
  return process.env.NODE_ENV === "production" || process.env.OUTREACH_REQUIRE_AUTH === "true";
}

export function getAuthLogin() {
  return process.env.OUTREACH_AUTH_LOGIN || DEFAULT_LOGIN;
}

export function getAuthPassword() {
  return process.env.OUTREACH_AUTH_PASSWORD || DEFAULT_PASSWORD;
}

export function sanitizeRedirectPath(value: FormDataEntryValue | string | null | undefined) {
  const path = typeof value === "string" ? value : "";

  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/login")) {
    return "/dashboard";
  }

  return path;
}

export async function createAuthToken() {
  const secret =
    process.env.OUTREACH_AUTH_SECRET || `${getAuthLogin()}:${getAuthPassword()}`;
  const input = `${TOKEN_VERSION}:${getAuthLogin()}:${getAuthPassword()}:${secret}`;
  const hash = await sha256(input);

  return `${TOKEN_VERSION}.${hash}`;
}

export async function isValidAuthToken(token: string | undefined) {
  if (!token) return false;

  const expected = await createAuthToken();
  let mismatch = token.length ^ expected.length;

  for (let i = 0; i < expected.length; i++) {
    mismatch |= expected.charCodeAt(i) ^ (token.charCodeAt(i) || 0);
  }

  return mismatch === 0;
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
