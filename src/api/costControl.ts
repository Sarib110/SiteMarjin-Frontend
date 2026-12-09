import { apiClient } from "./client";

export interface ClientVariation {
  id: string;
  project_id: string;
  variation_number: string;
  title: string;
  description: string | null;
  amount: string;
  status: "pending" | "approved" | "rejected";
  submitted_on: string;
  approved_on: string | null;
}

export interface ProjectContractSummary {
  configured: boolean;
  project_id: string;
  client_name: string | null;
  contract_number: string | null;
  currency: string;
  notes: string | null;
  original_contract_value: string;
  approved_variations: string;
  pending_variations: string;
  revised_contract_value: string;
  current_budget: string;
  actual: string;
  active_accruals: string;
  total_incurred: string;
  eac: string;
  gross_margin_amount: string;
  gross_margin_percent: string | null;
  variations: ClientVariation[];
}

export interface BudgetTransfer {
  id: string;
  project_id: string;
  transfer_number: string;
  from_budget_line_id: string;
  from_label: string;
  to_budget_line_id: string;
  to_label: string;
  amount: string;
  reason: string;
  created_at: string;
}

export interface CostAccrual {
  id: string;
  project_id: string;
  wbs_node_id: string;
  wbs_code: string;
  cost_code_id: string;
  cost_code_code: string;
  cost_code_name: string;
  cost_type: string;
  period_month: string;
  amount: string;
  description: string;
  status: "active" | "reversed";
  reversed_on: string | null;
}

export interface CostReportSnapshot {
  id: string;
  project_id: string;
  period_label: string;
  notes: string | null;
  contract_value: string;
  current_budget: string;
  committed: string;
  actual: string;
  accruals: string;
  etc: string;
  eac: string;
  vac: string;
  gross_margin_amount: string;
  gross_margin_percent: string | null;
  percent_complete: string | null;
  lines_at_risk: number;
  created_at: string;
}

export interface DocumentAttachment {
  id: string;
  project_id: string;
  entity_type: string;
  entity_id: string | null;
  document_category: string;
  reference_code: string | null;
  file_name: string;
  content_type: string;
  file_size: number;
  notes: string | null;
  created_at: string;
}

// 1. Contract & Client Variations
export async function getProjectContract(projectId: string): Promise<ProjectContractSummary> {
  const { data } = await apiClient.get<ProjectContractSummary>(`/projects/${projectId}/contract`);
  return data;
}

export async function upsertProjectContract(
  projectId: string,
  payload: {
    client_name: string;
    contract_number: string;
    original_contract_value: string;
    currency?: string;
    notes?: string;
  },
): Promise<ProjectContractSummary> {
  const { data } = await apiClient.put<ProjectContractSummary>(`/projects/${projectId}/contract`, payload);
  return data;
}

export async function createClientVariation(
  projectId: string,
  payload: {
    variation_number: string;
    title: string;
    description?: string;
    amount: string;
    submitted_on: string;
  },
): Promise<ClientVariation> {
  const { data } = await apiClient.post<ClientVariation>(`/projects/${projectId}/client-variations`, payload);
  return data;
}

export async function approveClientVariation(variationId: string): Promise<ClientVariation> {
  const { data } = await apiClient.post<ClientVariation>(`/client-variations/${variationId}/approve`);
  return data;
}

export async function rejectClientVariation(variationId: string): Promise<ClientVariation> {
  const { data } = await apiClient.post<ClientVariation>(`/client-variations/${variationId}/reject`);
  return data;
}

// 2. Zero-Sum Budget Transfers
export async function listBudgetTransfers(projectId: string): Promise<BudgetTransfer[]> {
  const { data } = await apiClient.get<BudgetTransfer[]>(`/projects/${projectId}/budget-transfers`);
  return data;
}

export async function createBudgetTransfer(
  projectId: string,
  payload: {
    from_budget_line_id: string;
    to_budget_line_id: string;
    amount: string;
    reason: string;
  },
): Promise<BudgetTransfer> {
  const { data } = await apiClient.post<BudgetTransfer>(`/projects/${projectId}/budget-transfers`, payload);
  return data;
}

// 3. Monthly Cost Accruals (CVR)
export async function listAccruals(projectId: string): Promise<CostAccrual[]> {
  const { data } = await apiClient.get<CostAccrual[]>(`/projects/${projectId}/accruals`);
  return data;
}

export async function createAccrual(
  projectId: string,
  payload: {
    wbs_node_id: string;
    cost_code_id: string;
    cost_type: string;
    period_month: string;
    amount: string;
    description: string;
  },
): Promise<CostAccrual> {
  const { data } = await apiClient.post<CostAccrual>(`/projects/${projectId}/accruals`, payload);
  return data;
}

export async function reverseAccrual(accrualId: string): Promise<CostAccrual> {
  const { data } = await apiClient.post<CostAccrual>(`/accruals/${accrualId}/reverse`);
  return data;
}

// 4. Monthly Cost Report (MCR) Snapshots
export async function listSnapshots(projectId: string): Promise<CostReportSnapshot[]> {
  const { data } = await apiClient.get<CostReportSnapshot[]>(`/projects/${projectId}/snapshots`);
  return data;
}

export async function createSnapshot(
  projectId: string,
  payload: { period_label: string; notes?: string },
): Promise<CostReportSnapshot> {
  const { data } = await apiClient.post<CostReportSnapshot>(`/projects/${projectId}/snapshots`, payload);
  return data;
}

// 5. Supporting Document Attachments
export async function listAttachments(projectId: string): Promise<DocumentAttachment[]> {
  const { data } = await apiClient.get<DocumentAttachment[]>(`/projects/${projectId}/attachments`);
  return data;
}

export async function uploadAttachment(
  projectId: string,
  payload: {
    document_category: string;
    reference_code?: string;
    file_name: string;
    content_type: string;
    file_data_b64: string;
    notes?: string;
  },
): Promise<DocumentAttachment> {
  const { data } = await apiClient.post<DocumentAttachment>(`/projects/${projectId}/attachments`, payload);
  return data;
}

export async function downloadAttachmentFile(attachmentId: string, fileName: string): Promise<void> {
  const response = await apiClient.get<Blob>(`/attachments/${attachmentId}/download`, {
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function deleteAttachment(attachmentId: string): Promise<void> {
  await apiClient.delete(`/attachments/${attachmentId}`);
}
