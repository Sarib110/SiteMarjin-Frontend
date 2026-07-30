import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export interface ProjectMember extends Audited {
  project_id: string;
  employee_id: string;
  employee_code: string;
  employee_name: string;
  trade: string | null;
  role_on_project: string;
  is_active: boolean;
}

export async function listProjectMembers(
  projectId: string,
  activeOnly = false,
  limit = 10,
  offset = 0,
  q = "",
): Promise<Page<ProjectMember>> {
  const { data } = await apiClient.get<Page<ProjectMember>>(`/projects/${projectId}/members`, {
    params: { limit, offset, active_only: activeOnly, ...(q ? { q } : {}) },
  });
  return data;
}

export async function assignProjectMember(
  projectId: string,
  employeeId: string,
  roleOnProject: string,
): Promise<ProjectMember> {
  const { data } = await apiClient.post(`/projects/${projectId}/members`, {
    employee_id: employeeId,
    role_on_project: roleOnProject,
  });
  return data;
}

export async function updateProjectMember(
  projectId: string,
  memberId: string,
  patch: { role_on_project?: string; is_active?: boolean },
): Promise<ProjectMember> {
  const { data } = await apiClient.patch(`/projects/${projectId}/members/${memberId}`, patch);
  return data;
}

export async function bulkUploadProjectMembers(projectId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post(`/projects/${projectId}/members/bulk-upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}
