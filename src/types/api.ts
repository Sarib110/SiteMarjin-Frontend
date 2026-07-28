export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface Audited {
  id: string;
  created_at: string;
  created_by: string | null;
  modified_at: string;
  modified_by: string | null;
}

export type Permission =
  | "project.create"
  | "project.view"
  | "project.update"
  | "project.close"
  | "cost_code.manage"
  | "vendor.manage"
  | "employee.manage"
  | "budget.manage"
  | "commitment.manage"
  | "change_order.manage"
  | "change_order.approve"
  | "high_value.approve"
  | "actual_cost.record"
  | "user.manage"
  | "role.manage";

export interface ApiErrorBody {
  error: { code: number; message: string };
}
