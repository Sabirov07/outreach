import { LoginForm } from "@/app/login/login-form";
import { sanitizeRedirectPath } from "@/lib/auth";
import { getIsAuthenticated } from "@/lib/auth-server";
import { redirect } from "next/navigation";

type LoginPageProps = {
  searchParams?: Promise<{ next?: string }> | { next?: string };
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params?.next);

  if (await getIsAuthenticated()) {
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
