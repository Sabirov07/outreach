"use client";

import { loginAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, LogIn, User } from "lucide-react";
import { useActionState } from "react";

const initialState = {
  error: undefined,
};

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Login
        </span>
        <span className="relative block">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            name="login"
            autoComplete="username"
            className="h-11 pl-9"
            placeholder="Enter login"
            required
          />
        </span>
      </label>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Password
        </span>
        <span className="relative block">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            className="h-11 pl-9"
            placeholder="Enter password"
            required
          />
        </span>
      </label>

      {state.error ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" className="h-11 w-full gap-2" disabled={pending}>
        <LogIn className="h-4 w-4" />
        {pending ? "Checking..." : "Sign in"}
      </Button>
    </form>
  );
}
