import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export interface ActualCost extends Audited {
  project_id: string;
  wbs_node_id: string;
  cost_code_id: string;
  cost_type: string;
  quantity: string;
  unit: string;
  commitment_id: string | null;
  amount: string;
  incurred_on: string;
  description: string | null;
}

export interface RecordActualCostInput {
  wbs_node_id: string;
  cost_code_id: string;
  cost_type: string;
  quantity: string;
  unit: string;
  amount: string;
  incurred_on: string;
  commitment_id?: string;
  description?: string;
}

export async function listActualCosts(projectId: string, limit = 10, offset = 0, q = ""): Promise<Page<ActualCost>> {
  const { data } = await apiClient.get<Page<ActualCost>>(`/projects/${projectId}/actual-costs`, {
    params: { limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}

export async function recordActualCost(projectId: string, input: RecordActualCostInput): Promise<ActualCost> {
  const { data } = await apiClient.post(`/projects/${projectId}/actual-costs`, input);
  return data;
}

export async function bulkUploadActualCosts(projectId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post(`/projects/${projectId}/actual-costs/bulk-upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}
