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
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-[#b5bcc8] transition-colors group-focus-within:text-white"
        >
          {label}
        </label>
        {hint}
      </div>
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e7788] transition-colors group-focus-within:text-[#A4E638]"
            strokeWidth={1.75}
          />
        )}
        <input
          id={inputId}
          type={inputType}
          className={cn(
            "auth-field-input h-10 w-full rounded-xl border border-white/[0.11] bg-[#202631]/80 px-3.5 text-[13.5px] text-white outline-none transition-all duration-150 placeholder:text-[#667085] hover:border-white/[0.2] focus:border-[#A4E638]/70 focus:bg-[#1a202a] focus:ring-4 focus:ring-[#A4E638]/12",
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
            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-[#6e7788] transition-colors hover:text-white"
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
