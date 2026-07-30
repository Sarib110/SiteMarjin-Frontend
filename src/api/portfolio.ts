import { apiClient } from "./client";
import type { Page } from "../types/api";

export interface PortfolioSummary {
  project_count: number;
  projects_at_risk: number;
  current_budget: string;
  committed: string;
  actual: string;
  etc: string;
  eac: string;
  vac: string;
}

export interface PortfolioProject {
  project_id: string;
  code: string;
  name: string;
  status: "planning" | "active" | "on_hold" | "closed";
  current_budget: string;
  committed: string;
  actual: string;
  etc: string;
  eac: string;
  vac: string;
  percent_complete: string | null;
  lines_at_risk: number;
  at_risk: boolean;
}

export interface PortfolioCostReport {
  summary: PortfolioSummary;
  projects: Page<PortfolioProject>;
  chart_projects: PortfolioProject[];
}

export async function getPortfolioCostReport(
  includeClosed = false,
  limit = 10,
  offset = 0,
  q = "",
): Promise<PortfolioCostReport> {
  const { data } = await apiClient.get<PortfolioCostReport>("/portfolio/cost-report", {
    params: { include_closed: includeClosed, limit, offset, ...(q ? { q } : {}) },
  });
  return data;
}
