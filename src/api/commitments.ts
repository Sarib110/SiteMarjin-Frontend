import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export type CommitmentType = "purchase_order" | "subcontract";
export type CommitmentStatus = "draft" | "approved" | "closed" | "cancelled";

export interface CommitmentLine {
  id: string;
  wbs_node_id: string;
  cost_code_id: string;
  cost_type: string;
  quantity: string;
  unit: string;
  amount: string;
  description: string | null;
}

export interface Commitment extends Audited {
  project_id: string;
  commitment_number: string;
  commitment_type: CommitmentType;
  vendor_id: string;
  vendor_code: string;
  vendor_name: string;
  description: string | null;
  status: CommitmentStatus;
  retention_percent: string;
  total_amount: string;
  retention_amount: string;
  net_amount: string;
  lines: CommitmentLine[];
}

export interface CommitmentLineInput {
  wbs_node_id: string;
  cost_code_id: string;
  cost_type: string;
  quantity: string;
  unit: string;
  amount: string;
  description?: string;
}

export interface CreateCommitmentInput {
  commitment_number: string;
  commitment_type: CommitmentType;
  vendor_id: string;
  description?: string;
  retention_percent?: string;
  lines: CommitmentLineInput[];
}

export async function listCommitments(projectId: string, limit = 10, offset = 0, q = ""): Promise<Page<Commitment>> {
  const { data } = await apiClient.get<Page<Commitment>>(`/projects/${projectId}/commitments`, {
    params: { limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}

export async function getCommitment(id: string): Promise<Commitment> {
  const { data } = await apiClient.get<Commitment>(`/commitments/${id}`);
  return data;
}

export async function createCommitment(projectId: string, input: CreateCommitmentInput): Promise<Commitment> {
  const { data } = await apiClient.post(`/projects/${projectId}/commitments`, input);
  return data;
}

export async function updateCommitment(
  id: string,
  patch: { retention_percent?: string },
): Promise<Commitment> {
  const { data } = await apiClient.patch(`/commitments/${id}`, patch);
  return data;
}

export async function approveCommitment(id: string): Promise<Commitment> {
  const { data } = await apiClient.post(`/commitments/${id}/approve`);
  return data;
}

export async function cancelCommitment(id: string): Promise<Commitment> {
  const { data } = await apiClient.post(`/commitments/${id}/cancel`);
  return data;
}

export async function closeCommitment(id: string): Promise<Commitment> {
  const { data } = await apiClient.post(`/commitments/${id}/close`);
  return data;
}

export async function bulkUploadCommitments(projectId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post(`/projects/${projectId}/commitments/bulk-upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}
