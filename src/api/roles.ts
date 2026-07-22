import { apiClient } from "./client";
import type { Permission } from "../types/api";

export interface Role {
  id: string;
  name: string;
  description: string | null;
  permissions: Permission[];
}

export async function listRoles(): Promise<Role[]> {
  const { data } = await apiClient.get<Role[]>("/roles");
  return data;
}

export async function createRole(name: string, description?: string): Promise<Role> {
  const { data } = await apiClient.post("/roles", { name, description });
  return data;
}

export async function updateRolePermissions(roleId: string, permissions: Permission[]): Promise<void> {
  await apiClient.put(`/roles/${roleId}/permissions`, { permissions });
}
