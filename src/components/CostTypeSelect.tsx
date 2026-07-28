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
        "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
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
