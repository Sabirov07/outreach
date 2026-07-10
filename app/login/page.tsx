import { LoginForm } from "@/app/login/login-form";
import { AUTH_COOKIE_NAME, isAuthEnabled, isValidAuthToken, sanitizeRedirectPath } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type LoginPageProps = {
  searchParams?: Promise<{ next?: string }> | { next?: string };
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params?.next);

  if (!isAuthEnabled()) {
    redirect(nextPath);
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (await isValidAuthToken(token)) {
    redirect(nextPath);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f7f9] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white">
            O
          </div>
          <h1 className="text-2xl font-bold text-slate-950">Sign in</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter the workspace credentials to continue.
          </p>
        </div>

        <LoginForm nextPath={nextPath} />
      </div>
    </div>
  );
}
