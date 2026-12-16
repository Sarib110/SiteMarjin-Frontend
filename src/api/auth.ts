import { apiClient } from "./client";
import type { Permission } from "../types/api";

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  full_name: string;
  permissions: Permission[];
  is_operator: boolean;
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

export async function fetchCurrentUser(): Promise<CurrentUser> {
  const { data } = await apiClient.get<CurrentUser>("/users/me");
  return data;
}

export async function fetchWorkspace(): Promise<{ name: string; slug: string }> {
  const { data } = await apiClient.get("/workspace");
  return data;
}

export async function changePassword(current_password: string, new_password: string): Promise<void> {
  await apiClient.post("/auth/change-password", { current_password, new_password });
}
