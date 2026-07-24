import { apiClient } from "./client";

export type UnitValue = "m" | "m2" | "m3" | "kg" | "ton" | "hr" | "day" | "ea" | "ls";

export interface UnitOption {
  value: UnitValue;
  label: string;
}

export async function listUnits(): Promise<UnitOption[]> {
  const { data } = await apiClient.get<UnitOption[]>("/units");
  return data;
}
