import { apiClient } from "./client";

export interface SignupResponse {
  message: string;
  slug: string;
}

/** The activated workspace, on its free trial, and a session for its administrator. */
export interface ConfirmResponse {
  name: string;
  slug: string;
  access_token: string;
}

export async function requestWorkspaceSignup(
  companyName: string,
  adminFullName: string,
  adminEmail: string,
  password: string,
): Promise<SignupResponse> {
  const { data } = await apiClient.post<SignupResponse>("/workspaces", {
    company_name: companyName,
    admin_full_name: adminFullName,
    admin_email: adminEmail,
    password,
  });
  return data;
}

export async function confirmWorkspaceSignup(token: string): Promise<ConfirmResponse> {
  const { data } = await apiClient.get<ConfirmResponse>(`/workspaces/confirm/${token}`);
  return data;
}
