import axios from "axios";
import { getToken, getWorkspaceSlug } from "./session";
import { getWorkspaceSlugFromHost } from "../lib/workspaceHost";
import type { ApiErrorBody } from "../types/api";

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1",
});

apiClient.interceptors.request.use((config) => {
  const slug = getWorkspaceSlugFromHost() ?? getWorkspaceSlug();
  const token = getToken();
  if (slug) config.headers["X-Workspace-Slug"] = slug;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const body = error?.response?.data as ApiErrorBody | undefined;
    const message = body?.error?.message ?? error?.message ?? "Something went wrong";
    return Promise.reject(new ApiError(message, error?.response?.status));
  },
);
