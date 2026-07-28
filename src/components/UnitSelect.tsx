import { useQuery } from "@tanstack/react-query";
import { listUnits, type UnitValue } from "../api/units";

interface UnitSelectProps {
  value: string;
  onChange: (value: UnitValue) => void;
  className?: string;
}

export function UnitSelect({ value, onChange, className }: UnitSelectProps) {
  const query = useQuery({ queryKey: ["units"], queryFn: listUnits });

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as UnitValue)}
      required
      className={
        className ??
        "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      }
    >
      <option value="" disabled>
        Unit
      </option>
      {(query.data ?? []).map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
