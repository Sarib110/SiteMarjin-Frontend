import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className, id, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1 w-full text-left">
      {label && (
        <label
          htmlFor={id}
          className="text-[10px] font-semibold uppercase tracking-wider text-heading leading-none m-0 block"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(
          "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm placeholder-muted transition-all duration-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:bg-page/50",
          className,
        )}
        {...props}
      />
    </div>
  );
}
