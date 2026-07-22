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
