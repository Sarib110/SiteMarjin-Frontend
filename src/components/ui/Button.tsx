import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-primary text-inverse hover:bg-primary-hover",
  secondary: "bg-surface text-heading border border-border hover:border-border-hover",
  danger: "bg-danger text-inverse hover:opacity-90",
  ghost: "text-body hover:bg-page",
};

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
