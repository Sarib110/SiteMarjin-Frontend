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
        "rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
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
