import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export interface CostCode extends Audited {
  code: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  is_active: boolean;
}

export async function listCostCodes(limit = 10, offset = 0, q = ""): Promise<Page<CostCode>> {
  const { data } = await apiClient.get<Page<CostCode>>("/cost-codes", {
    params: { limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}

export async function createCostCode(
  code: string,
  name: string,
  description?: string,
  parent_id?: string,
): Promise<CostCode> {
  const { data } = await apiClient.post("/cost-codes", { code, name, description, parent_id });
  return data;
}

type CostCodePatch = Partial<Pick<CostCode, "name" | "description" | "is_active">>;

export async function updateCostCode(id: string, patch: CostCodePatch): Promise<CostCode> {
  const { data } = await apiClient.patch(`/cost-codes/${id}`, patch);
  return data;
}

export async function bulkUploadCostCodes(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post("/cost-codes/bulk-upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export function getCostCodesTemplateUrl() {
  return `${apiClient.defaults.baseURL}/cost-codes/template`;
}
