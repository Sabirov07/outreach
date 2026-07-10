import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, isValidAuthToken } from "@/lib/auth";

export async function getIsAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  return isValidAuthToken(token);
}

export async function requireAuthenticated() {
  if (!(await getIsAuthenticated())) {
    throw new Error("Sign in to use this feature.");
  }
}
