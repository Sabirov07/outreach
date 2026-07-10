"use server";

import {
  AUTH_COOKIE_NAME,
  createAuthToken,
  getAuthLogin,
  getAuthPassword,
  sanitizeRedirectPath,
} from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type LoginState = {
  error?: string;
};

export async function loginAction(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const login = String(formData.get("login") || "").trim();
  const password = String(formData.get("password") || "");

  if (login !== getAuthLogin() || password !== getAuthPassword()) {
    return { error: "Login or password is incorrect." };
  }

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, await createAuthToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(sanitizeRedirectPath(formData.get("next")));
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);

  redirect("/login");
}
