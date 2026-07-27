import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export type ChangeOrderStatus = "pending" | "approved" | "rejected";

export interface ChangeOrderLine {
  id: string;
  wbs_node_id: string;
  cost_code_id: string;
  cost_type: string;
  quantity: string;
  unit: string;
  amount: string;
  description: string | null;
}

export interface ChangeOrder extends Audited {
  commitment_id: string;
  change_order_number: string;
  description: string | null;
  status: ChangeOrderStatus;
  total_amount: string;
  lines: ChangeOrderLine[];
}

export interface ChangeOrderLineInput {
  wbs_node_id: string;
  cost_code_id: string;
  cost_type: string;
  quantity: string;
  unit: string;
  amount: string;
  description?: string;
}

export interface CreateChangeOrderInput {
  change_order_number: string;
  description?: string;
  lines: ChangeOrderLineInput[];
}

export async function listChangeOrders(commitmentId: string): Promise<Page<ChangeOrder>> {
  const { data } = await apiClient.get<Page<ChangeOrder>>(`/commitments/${commitmentId}/change-orders`, {
    params: { limit: 200 },
  });
  return data;
}

export async function createChangeOrder(commitmentId: string, input: CreateChangeOrderInput): Promise<ChangeOrder> {
  const { data } = await apiClient.post(`/commitments/${commitmentId}/change-orders`, input);
  return data;
}

export async function approveChangeOrder(id: string): Promise<ChangeOrder> {
  const { data } = await apiClient.post(`/change-orders/${id}/approve`);
  return data;
}

export async function rejectChangeOrder(id: string): Promise<ChangeOrder> {
  const { data } = await apiClient.post(`/change-orders/${id}/reject`);
  return data;
}
