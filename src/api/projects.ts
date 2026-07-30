import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export type ProjectStatus = "planning" | "active" | "on_hold" | "closed";

export interface Project extends Audited {
  code: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  start_date: string | null;
  end_date: string | null;
}

export async function listProjects(limit = 10, offset = 0, q = ""): Promise<Page<Project>> {
  const { data } = await apiClient.get<Page<Project>>("/projects", {
    params: { limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}

export async function getProject(id: string): Promise<Project> {
  const { data } = await apiClient.get<Project>(`/projects/${id}`);
  return data;
}

export interface CreateProjectInput {
  code: string;
  name: string;
  description?: string;
  start_date?: string;
  end_date?: string;
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const { data } = await apiClient.post("/projects", input);
  return data;
}

type ProjectPatch = Partial<CreateProjectInput & { status: ProjectStatus }>;

export async function updateProject(id: string, patch: ProjectPatch): Promise<Project> {
  const { data } = await apiClient.patch(`/projects/${id}`, patch);
  return data;
}

export async function closeProject(id: string): Promise<Project> {
  const { data } = await apiClient.post(`/projects/${id}/close`);
  return data;
}

export async function bulkUploadProjects(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post("/projects/bulk-upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export function getProjectsTemplateUrl() {
  return `${apiClient.defaults.baseURL}/projects/template`;
}
