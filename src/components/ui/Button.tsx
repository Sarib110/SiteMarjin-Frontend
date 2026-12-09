import type { ButtonHTMLAttributes } from "react";
import { Loader2, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: LucideIcon;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary text-on-primary border border-primary hover:bg-primary-hover shadow-sm font-semibold",
  secondary:
    "bg-surface text-heading border border-border hover:border-border-hover hover:bg-page font-medium",
  danger:
    "bg-danger-subtle text-danger border border-danger/25 hover:bg-danger hover:text-white font-medium",
  ghost:
    "bg-transparent text-body border border-transparent hover:text-heading hover:bg-page font-medium",
};

export function Button({
  children,
  variant = "primary",
  loading = false,
  fullWidth = false,
  icon: IconComponent,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={cn(
        "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-[13px] transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
        variantClasses[variant],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
      ) : (
        IconComponent && <IconComponent className="h-4 w-4 shrink-0" strokeWidth={1.9} />
      )}
      {children}
    </button>
  );
}
