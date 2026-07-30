import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export interface WbsNode extends Audited {
  project_id: string;
  parent_id: string | null;
  code: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface CreateWbsNodeInput {
  code: string;
  name: string;
  description?: string;
  parent_id?: string;
  sort_order?: number;
}

type WbsNodePatch = Partial<Pick<WbsNode, "name" | "description" | "sort_order" | "is_active">>;

export async function listWbsNodes(projectId: string, limit = 10, offset = 0, q = ""): Promise<Page<WbsNode>> {
  const { data } = await apiClient.get<Page<WbsNode>>(`/projects/${projectId}/wbs-nodes`, {
    params: { limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}

export async function createWbsNode(projectId: string, input: CreateWbsNodeInput): Promise<WbsNode> {
  const { data } = await apiClient.post(`/projects/${projectId}/wbs-nodes`, input);
  return data;
}

export async function updateWbsNode(id: string, patch: WbsNodePatch): Promise<WbsNode> {
  const { data } = await apiClient.patch(`/wbs-nodes/${id}`, patch);
  return data;
}

export async function bulkUploadWbsNodes(projectId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post(`/projects/${projectId}/wbs-nodes/bulk-upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}
