import { useMemo } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { getProject } from "../../api/projects";
import { PageSpinner } from "../../components/ui/Spinner";
import { Badge } from "../../components/ui/Badge";
import { OverviewTab } from "./tabs/OverviewTab";
import { WbsTab } from "./tabs/WbsTab";
import { BudgetTab } from "./tabs/BudgetTab";
import { CommitmentsTab } from "./tabs/CommitmentsTab";
import { ActualCostsTab } from "./tabs/ActualCostsTab";
import { AccrualsTab } from "./tabs/AccrualsTab";
import { ContractMarginTab } from "./tabs/ContractMarginTab";
import { CostReportTab } from "./tabs/CostReportTab";
import { DocumentsTab } from "./tabs/DocumentsTab";
import { TeamTab } from "./tabs/TeamTab";

const statusTone = { planning: "neutral", active: "success", on_hold: "warning", closed: "danger" } as const;

const tabs = [
  { key: "overview", label: "Overview" },
  { key: "report", label: "Cost Report" },
  { key: "contract", label: "Contract" },
  { key: "budget", label: "Budget" },
  { key: "commitments", label: "Commitments" },
  { key: "actuals", label: "Actuals" },
  { key: "accruals", label: "Accruals" },
  { key: "documents", label: "Documents" },
  { key: "wbs", label: "WBS" },
  { key: "team", label: "Team" },
] as const;

type TabKey = (typeof tabs)[number]["key"];

function isTabKey(value: string | null): value is TabKey {
  return tabs.some((tab) => tab.key === value);
}

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = useMemo<TabKey>(() => {
    const requested = searchParams.get("tab");
    return isTabKey(requested) ? requested : "overview";
  }, [searchParams]);

  const query = useQuery({
    queryKey: ["projects", projectId],
    queryFn: () => getProject(projectId as string),
    enabled: Boolean(projectId),
  });

  function setTab(next: TabKey) {
    setSearchParams(next === "overview" ? {} : { tab: next }, { replace: true });
  }

  if (query.isLoading) return <PageSpinner />;
  if (!query.data || !projectId) return <p className="text-sm text-danger">Project not found.</p>;

  const project = query.data;

  return (
    <div className="min-w-0">
      <Link to="/projects" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-primary">
        <ChevronLeft className="h-4 w-4" /> Projects
      </Link>

      <div className="mb-6 min-w-0">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="truncate text-xl font-semibold text-heading">{project.name}</h1>
          <Badge tone={statusTone[project.status]}>{project.status.replace("_", " ")}</Badge>
        </div>
        <p className="mt-1 text-sm text-muted">{project.code}</p>
      </div>

      <div className="no-scrollbar mb-6 flex items-center gap-1 overflow-x-auto border-b border-border">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={
              "cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors " +
              (tab === item.key ? "border-primary text-primary" : "border-transparent text-muted hover:text-heading")
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <OverviewTab project={project} />}
      {tab === "report" && <CostReportTab projectId={projectId} />}
      {tab === "contract" && <ContractMarginTab projectId={projectId} />}
      {tab === "budget" && <BudgetTab projectId={projectId} />}
      {tab === "commitments" && <CommitmentsTab projectId={projectId} />}
      {tab === "actuals" && <ActualCostsTab projectId={projectId} />}
      {tab === "accruals" && <AccrualsTab projectId={projectId} />}
      {tab === "documents" && <DocumentsTab projectId={projectId} />}
      {tab === "wbs" && <WbsTab projectId={projectId} />}
      {tab === "team" && <TeamTab projectId={projectId} />}
    </div>
  );
}
