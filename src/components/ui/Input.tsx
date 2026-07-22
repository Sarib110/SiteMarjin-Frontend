import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className, id, ...props }: InputProps) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      {label && <span className="font-medium text-heading">{label}</span>}
      <input
        id={id}
        className={cn(
          "rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none transition-colors focus:border-primary",
          className,
        )}
        {...props}
      />
    </label>
  );
}
