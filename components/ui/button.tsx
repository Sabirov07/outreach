import * as React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600":
              variant === "default",
            "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50":
              variant === "outline",
            "text-slate-500 hover:bg-slate-100 hover:text-slate-800":
              variant === "ghost",
            "bg-rose-500 text-white hover:bg-rose-600": variant === "destructive",
            "bg-slate-100 text-slate-700 hover:bg-slate-200":
              variant === "secondary",
          },
          {
            "h-9 px-4 py-2 text-sm": size === "default",
            "h-8 px-3 text-xs": size === "sm",
            "h-10 px-6 text-base": size === "lg",
            "h-9 w-9": size === "icon",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
