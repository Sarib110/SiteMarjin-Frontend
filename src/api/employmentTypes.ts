import { apiClient } from "./client";

export type EmploymentTypeValue =
  | "full_time"
  | "part_time"
  | "contract"
  | "temporary"
  | "daily_wage";

export interface EmploymentTypeOption {
  value: EmploymentTypeValue;
  label: string;
}

export async function listEmploymentTypes(): Promise<EmploymentTypeOption[]> {
  const { data } = await apiClient.get<{ items: EmploymentTypeOption[] }>("/employment-types");
  return data.items;
}
