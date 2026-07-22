import { apiClient } from "./client";

export interface UserWithRoles {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  roles: string[];
}

export async function listUsers(): Promise<UserWithRoles[]> {
  const { data } = await apiClient.get<UserWithRoles[]>("/users");
  return data;
}

export async function createUser(email: string, full_name: string, password: string): Promise<UserWithRoles> {
  const { data } = await apiClient.post("/users", { email, full_name, password });
  return data;
}

export async function assignRole(userId: string, roleId: string): Promise<void> {
  await apiClient.post(`/users/${userId}/roles`, { role_id: roleId });
}
