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
      <div className="flex items-center justify-between">
        <label htmlFor={inputId} className="text-xs font-medium text-heading">
          {label}
          {props.required && <span className="ml-0.5 text-danger">*</span>}
        </label>
        {hint}
      </div>
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-heading"
            strokeWidth={1.75}
          />
        )}
        <input
          id={inputId}
          type={inputType}
          className={cn(
            "auth-field-input h-10 w-full rounded-lg border border-border bg-page px-3 text-[13.5px] text-heading outline-none transition-colors placeholder:text-muted/60 hover:border-border-hover focus:border-heading/40 focus:bg-surface",
            Icon && "pl-9",
            isPassword && "pr-9",
            className,
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted transition-colors hover:text-heading"
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}
