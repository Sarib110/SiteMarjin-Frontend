import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export interface BudgetLine extends Audited {
  project_id: string;
  wbs_node_id: string;
  cost_code_id: string;
  cost_type: string;
  quantity: string;
  unit: string;
  quantity_complete: string;
  percent_complete: string | null;
  original_amount: string;
  current_amount: string;
}

export interface BudgetRevision {
  id: string;
  budget_line_id: string;
  previous_amount: string;
  new_amount: string;
  reason: string | null;
  created_at: string | null;
  created_by: string | null;
}

export interface QuantityProgressEntry extends Audited {
  budget_line_id: string;
  quantity: string;
  recorded_on: string;
  note: string | null;
}

export async function listBudgetLines(projectId: string, limit = 10, offset = 0, q = ""): Promise<Page<BudgetLine>> {
  const { data } = await apiClient.get<Page<BudgetLine>>(`/projects/${projectId}/budget-lines`, {
    params: { limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}

export async function createBudgetLine(
  projectId: string,
  wbsNodeId: string,
  costCodeId: string,
  costType: string,
  quantity: string,
  unit: string,
  originalAmount: string,
): Promise<BudgetLine> {
  const { data } = await apiClient.post(`/projects/${projectId}/budget-lines`, {
    wbs_node_id: wbsNodeId,
    cost_code_id: costCodeId,
    cost_type: costType,
    quantity,
    unit,
    original_amount: originalAmount,
  });
  return data;
}

export async function reviseBudgetLine(
  budgetLineId: string,
  newAmount: string,
  reason?: string,
  quantity?: string,
): Promise<BudgetLine> {
  const { data } = await apiClient.post(`/budget-lines/${budgetLineId}/revise`, {
    new_amount: newAmount,
    reason,
    quantity: quantity || undefined,
  });
  return data;
}

export async function listBudgetRevisions(budgetLineId: string): Promise<BudgetRevision[]> {
  const { data } = await apiClient.get<BudgetRevision[]>(`/budget-lines/${budgetLineId}/revisions`);
  return data;
}

export async function listQuantityProgress(budgetLineId: string): Promise<Page<QuantityProgressEntry>> {
  const { data } = await apiClient.get<Page<QuantityProgressEntry>>(`/budget-lines/${budgetLineId}/progress`, {
    params: { limit: 200 },
  });
  return data;
}

export async function recordQuantityProgress(
  budgetLineId: string,
  quantity: string,
  recordedOn: string,
  note?: string,
): Promise<QuantityProgressEntry> {
  const { data } = await apiClient.post(`/budget-lines/${budgetLineId}/progress`, {
    quantity,
    recorded_on: recordedOn,
    note: note || undefined,
  });
  return data;
}

export async function bulkUploadBudgetLines(projectId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post(`/projects/${projectId}/budget-lines/bulk-upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}
