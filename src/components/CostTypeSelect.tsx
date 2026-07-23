import { useQuery } from "@tanstack/react-query";
import { listCostTypes, type CostTypeValue } from "../api/costTypes";

interface CostTypeSelectProps {
  value: string;
  onChange: (value: CostTypeValue) => void;
  className?: string;
}

export function CostTypeSelect({ value, onChange, className }: CostTypeSelectProps) {
  const query = useQuery({ queryKey: ["cost-types"], queryFn: listCostTypes });

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as CostTypeValue)}
      required
      className={
        className ??
        "rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none focus:border-primary"
      }
    >
      <option value="" disabled>
        Cost type
      </option>
      {(query.data ?? []).map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
