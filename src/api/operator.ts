import { apiClient } from "./client";
import type { BillingInterval } from "./billing";
import type { Access, CardStatus, PaidPlanId, PlanId } from "./subscription";

export interface OperatorSubscription {
  plan: PlanId;
  plan_name: string;
  seat_limit: number | null;
  project_limit: number | null;
  ai_message_limit: number | null;
  trial_ends_at: string | null;
  paid_until: string | null;
  paused: boolean;
  started_at: string;
  /** Set when the plan is paid by card; Paddle then owns plan changes. */
  card_status: CardStatus | null;
  card_interval: BillingInterval | null;
  card_cancel_at: string | null;
}

export interface OperatorPlanRequest {
  id: string;
  company_id: string;
  plan: PaidPlanId;
  plan_name: string;
  seats: number | null;
  billing_company: string;
  billing_email: string;
  billing_address: string;
  tax_number: string;
  notes: string;
  requested_by: string;
  created_at: string;
}

/** One workspace in the console; usage is null when its database could not be read. */
export interface OperatorWorkspace {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  created_at: string | null;
  access: Access;
  subscription: OperatorSubscription | null;
  seats_used: number | null;
  open_projects: number | null;
  ai_messages_used: number;
  open_request: OperatorPlanRequest | null;
}

/** A plan to switch on; limits left null come from the plan, paid_until null means open-ended. */
export interface PlanChange {
  plan: PaidPlanId;
  paid_until: string | null;
  seat_limit: number | null;
  project_limit: number | null;
  ai_message_limit: number | null;
}

export async function listOperatorWorkspaces(): Promise<OperatorWorkspace[]> {
  const { data } = await apiClient.get<OperatorWorkspace[]>("/operator/workspaces");
  return data;
}

export async function setWorkspacePlan(companyId: string, change: PlanChange): Promise<OperatorSubscription> {
  const { data } = await apiClient.put<OperatorSubscription>(`/operator/workspaces/${companyId}/plan`, change);
  return data;
}

export async function extendTrial(companyId: string, days: number): Promise<OperatorSubscription> {
  const { data } = await apiClient.post<OperatorSubscription>(`/operator/workspaces/${companyId}/trial-extension`, {
    days,
  });
  return data;
}

export async function setWorkspacePaused(companyId: string, paused: boolean): Promise<OperatorSubscription> {
  const { data } = await apiClient.put<OperatorSubscription>(`/operator/workspaces/${companyId}/pause`, { paused });
  return data;
}
