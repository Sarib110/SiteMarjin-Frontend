import { apiClient } from "./client";
import type { Page } from "../types/api";

export type ForecastMethod = "performance" | "budget_remaining" | "actual_only" | "manual";

export interface CostReportSummary {
  current_budget: string;
  committed: string;
  actual: string;
  etc: string;
  eac: string;
  vac: string;
  percent_complete: string | null;
  lines_at_risk: number;
}

export interface CostReportLine {
  budget_line_id: string | null;
  wbs_node_id: string;
  wbs_code: string;
  wbs_name: string;
  cost_code_id: string;
  cost_code_code: string;
  cost_code_name: string;
  cost_type: string;
  budget_quantity: string;
  unit: string;
  quantity_complete: string;
  percent_complete: string | null;
  remaining_quantity: string;
  original_budget: string;
  current_budget: string;
  committed: string;
  actual: string;
  committed_variance: string;
  actual_variance: string;
  etc: string;
  eac: string;
  vac: string | null;
  forecast_method: ForecastMethod;
}

export interface CostReport {
  summary: CostReportSummary;
  lines: Page<CostReportLine>;
  chart_lines: CostReportLine[];
}

export async function getCostReport(
  projectId: string,
  limit = 10,
  offset = 0,
  q = "",
): Promise<CostReport> {
  const { data } = await apiClient.get<CostReport>(`/projects/${projectId}/cost-report`, {
    params: { limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}

export async function setForecastOverride(
  budgetLineId: string,
  etcAmount: string,
  note?: string,
): Promise<void> {
  await apiClient.put(`/budget-lines/${budgetLineId}/forecast-override`, {
    etc_amount: etcAmount,
    note: note || undefined,
  });
}

export async function clearForecastOverride(budgetLineId: string): Promise<void> {
  await apiClient.delete(`/budget-lines/${budgetLineId}/forecast-override`);
}
