import { apiClient } from "./client";

export type PlanId = "trial" | "starter" | "team" | "business" | "custom";
export type PaidPlanId = Exclude<PlanId, "trial">;
export type Access = "open" | "trial_ended" | "plan_expired" | "paused";

export interface PlanRequest {
  id: string;
  plan: PaidPlanId;
  plan_name: string;
  seats: number | null;
  billing_company: string;
  billing_email: string;
  created_at: string;
}

/** The workspace's trial or plan and its usage; plan null means the workspace has no limits. A null limit means none. */
export interface Subscription {
  plan: PlanId | null;
  plan_name: string;
  access: Access;
  message: string;
  trial_ends_at: string | null;
  paid_until: string | null;
  period_start: string;
  seats_used: number;
  seat_limit: number | null;
  open_projects: number;
  project_limit: number | null;
  ai_messages_used: number;
  ai_message_limit: number | null;
  open_request: PlanRequest | null;
}

export interface Plan {
  id: PaidPlanId;
  name: string;
  seats: number | null;
  open_projects: number | null;
  ai_messages_per_month: number | null;
  price: string | null;
}

export interface PlanOrder {
  plan: PaidPlanId;
  seats: number | null;
  billing_company: string;
  billing_email: string;
  billing_address: string;
  tax_number: string;
  notes: string;
}

export async function fetchSubscription(): Promise<Subscription> {
  const { data } = await apiClient.get<Subscription>("/workspace/subscription");
  return data;
}

export async function listPlans(): Promise<Plan[]> {
  const { data } = await apiClient.get<Plan[]>("/workspace/plans");
  return data;
}

export async function requestPlan(order: PlanOrder): Promise<PlanRequest> {
  const { data } = await apiClient.post<PlanRequest>("/workspace/plan-requests", order);
  return data;
}
