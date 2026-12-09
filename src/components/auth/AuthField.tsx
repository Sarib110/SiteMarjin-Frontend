import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  hint?: ReactNode;
}

export function AuthField({ label, icon: Icon, hint, className, type, id, ...props }: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="group flex flex-col gap-1.5">
      <div className="flex items-center justify-between px-0.5">
        <label
          htmlFor={inputId}
          className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted transition-colors group-focus-within:text-heading"
        >
          {label}
          {props.required && <span className="ml-0.5 text-danger">*</span>}
        </label>
        {hint}
      </div>
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-primary"
            strokeWidth={1.8}
          />
        )}
        <input
          id={inputId}
          type={inputType}
          className={cn(
            "auth-field-input h-11 w-full rounded-xl border border-border bg-page px-3.5 text-sm text-heading outline-none transition-all duration-150 placeholder:text-muted/65 hover:border-border-hover focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/15",
            Icon && "pl-10",
            isPassword && "pr-10",
            className,
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-muted transition-colors hover:bg-page hover:text-heading"
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
