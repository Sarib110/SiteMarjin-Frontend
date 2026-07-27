import { apiClient } from "./client";

export interface CostReportLine {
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
  original_budget: string;
  current_budget: string;
  committed: string;
  actual: string;
  committed_variance: string;
  actual_variance: string;
}

export async function getCostReport(projectId: string): Promise<CostReportLine[]> {
  const { data } = await apiClient.get<CostReportLine[]>(`/projects/${projectId}/cost-report`);
  return data;
}
