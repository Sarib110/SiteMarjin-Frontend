import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";
import type { EmploymentTypeValue } from "./employmentTypes";

export interface Employee extends Audited {
  code: string;
  full_name: string;
  trade: string | null;
  job_title: string | null;
  department: string | null;
  employment_type: EmploymentTypeValue | null;
  email: string | null;
  phone: string | null;
  default_hourly_rate: string | null;
  hire_date: string | null;
  date_of_birth: string | null;
  national_id: string | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  notes: string | null;
  is_active: boolean;
}

export type EmployeeWriteInput = {
  code?: string;
  full_name?: string;
  trade?: string;
  job_title?: string;
  department?: string;
  employment_type?: EmploymentTypeValue;
  email?: string;
  phone?: string;
  default_hourly_rate?: string;
  hire_date?: string;
  date_of_birth?: string;
  national_id?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  is_active?: boolean;
};

export async function listEmployees(limit = 10, offset = 0, activeOnly = false, q = ""): Promise<Page<Employee>> {
  const { data } = await apiClient.get<Page<Employee>>("/employees", {
    params: { limit, offset, active_only: activeOnly, ...(q ? { q } : {}) },
  });
  return data;
}

export async function createEmployee(
  input: Required<Pick<EmployeeWriteInput, "code" | "full_name">> & EmployeeWriteInput,
): Promise<Employee> {
  const { data } = await apiClient.post("/employees", input);
  return data;
}

export async function updateEmployee(id: string, patch: EmployeeWriteInput): Promise<Employee> {
  const { data } = await apiClient.patch(`/employees/${id}`, patch);
  return data;
}

export async function bulkUploadEmployees(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post("/employees/bulk-upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export function getEmployeesTemplateUrl() {
  return `${apiClient.defaults.baseURL}/employees/template`;
}
