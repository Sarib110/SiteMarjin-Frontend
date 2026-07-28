import { apiClient } from "./client";

export interface ApprovalThresholds {
  commitment: string;
  change_order: string;
  required_permission: string;
}

export async function getApprovalThresholds(): Promise<ApprovalThresholds> {
  const { data } = await apiClient.get<ApprovalThresholds>("/approvals/thresholds");
  return data;
}
