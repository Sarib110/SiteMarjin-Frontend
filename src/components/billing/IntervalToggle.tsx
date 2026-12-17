import type { BillingInterval } from "../../api/billing";
import { cn } from "../../lib/utils";

/** Monthly / Yearly switch for plan prices, with how much a year saves. */
export function IntervalToggle({
  value,
  onChange,
  savingPercent,
  dark = false,
}: {
  value: BillingInterval;
  onChange: (interval: BillingInterval) => void;
  savingPercent: number | null;
  dark?: boolean;
}) {
  const options: { id: BillingInterval; label: string }[] = [
    { id: "month", label: "Monthly" },
    { id: "year", label: "Yearly" },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className={cn(
        "inline-flex items-center rounded-full border p-1",
        dark ? "border-white/10 bg-white/[0.04]" : "border-border bg-surface shadow-sm",
      )}
    >
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors",
              selected
                ? dark
                  ? "bg-white text-[#0B0F12]"
                  : "bg-heading text-surface"
                : dark
                  ? "text-[#9aa3b2] hover:text-white"
                  : "text-muted hover:text-heading",
            )}
          >
            {option.label}
            {option.id === "year" && savingPercent !== null && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold",
                  selected ? "bg-primary text-on-primary" : dark ? "bg-[#A4E638]/15 text-[#A4E638]" : "bg-primary-subtle text-heading",
                )}
              >
                Save {savingPercent}%
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
