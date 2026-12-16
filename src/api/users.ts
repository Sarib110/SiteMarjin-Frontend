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

/** Switch an account off, so it cannot sign in and frees its seat, or back on. */
export async function setUserActive(userId: string, isActive: boolean): Promise<UserWithRoles> {
  const { data } = await apiClient.patch(`/users/${userId}`, { is_active: isActive });
  return data;
}

export async function assignRole(userId: string, roleId: string): Promise<void> {
  await apiClient.post(`/users/${userId}/roles`, { role_id: roleId });
}
