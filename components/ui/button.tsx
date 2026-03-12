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
          "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-white text-zinc-950 shadow hover:bg-zinc-100":
              variant === "default",
            "border border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-white":
              variant === "outline",
            "hover:bg-zinc-800 hover:text-white text-zinc-400":
              variant === "ghost",
            "bg-red-600 text-white hover:bg-red-700": variant === "destructive",
            "bg-zinc-800 text-zinc-200 hover:bg-zinc-700":
              variant === "secondary",
          },
          {
            "h-9 px-4 py-2 text-sm": size === "default",
            "h-7 px-3 text-xs": size === "sm",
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
