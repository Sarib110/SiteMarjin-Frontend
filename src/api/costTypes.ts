import { apiClient } from "./client";

export type CostTypeValue = "labor" | "material" | "equipment" | "subcontract" | "other";

export interface CostTypeOption {
  value: CostTypeValue;
  label: string;
}

export async function listCostTypes(): Promise<CostTypeOption[]> {
  const { data } = await apiClient.get<CostTypeOption[]>("/cost-types");
  return data;
}
