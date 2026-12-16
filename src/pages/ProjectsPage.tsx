import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { BulkUploadControls } from "../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../components/ui/ExportCsvButton";
import { SearchInput } from "../components/ui/SearchInput";
import { createProject, listProjects, bulkUploadProjects } from "../api/projects";
import { useAuth } from "../context/AuthContext";
import { useSubscription } from "../hooks/useSubscription";
import { LimitNotice } from "../components/subscription/LimitNotice";
import { useServerPagination } from "../hooks/useServerPagination";
import { fetchAllPages } from "../lib/csvExport";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Spinner";
import { Pagination } from "../components/ui/Pagination";
import { Table, Th, Td, Tr } from "../components/ui/Table";
import { formatDate } from "../lib/utils";

const statusTone = { planning: "neutral", active: "success", on_hold: "warning", closed: "danger" } as const;

export function ProjectsPage() {
  const { hasPermission } = useAuth();
  const { subscription, readOnly, projectsFull } = useSubscription();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["projects", limit, offset, q],
    queryFn: () => listProjects(limit, offset, q),
    placeholderData: keepPreviousData,
  });

  const createMutation = useMutation({
    mutationFn: () => createProject({ code, name }),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setOpen(false);
      navigate(`/projects/${project.id}`);
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    createMutation.mutate();
  }

  if (query.isLoading) return <PageSpinner />;

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const canCreate = hasPermission("project.create");
  const atProjectLimit = !readOnly && projectsFull;

  return (
    <div className="min-w-0">
      <PageHeader
        title="Projects"
        search={<SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search projects…" />}
        actions={
          <>
            <ExportCsvButton
              fileName="projects.csv"
              disabled={total === 0}
              getData={async () => {
                const items = await fetchAllPages((pageLimit, pageOffset) =>
                  listProjects(pageLimit, pageOffset, q),
                );
                return {
                  headers: ["code", "name", "status", "description", "start_date", "end_date", "created_at"],
                  rows: items.map((project) => [
                    project.code,
                    project.name,
                    project.status,
                    project.description,
                    project.start_date,
                    project.end_date,
                    project.created_at,
                  ]),
                };
              }}
            />
            {canCreate && !readOnly ? (
              <>
                {!atProjectLimit && (
                  <BulkUploadControls
                  templateUrl="/projects/template"
                  templateFileName="projects_template.csv"
                  uploadMutationFn={bulkUploadProjects}
                  onSuccess={() => {
                    reset();
                    queryClient.invalidateQueries({ queryKey: ["projects"] });
                  }}
                  entityName="Project"
                  />
                )}
                <Button onClick={() => setOpen(true)} icon={Plus} disabled={atProjectLimit}>
                  New
                </Button>
              </>
            ) : null}
          </>
        }
      />

      {canCreate && atProjectLimit && subscription && (
        <LimitNotice>
          {`All ${subscription.project_limit} open projects of your ${subscription.plan_name.toLowerCase()} are in use. Close a finished project to start another.`}
        </LimitNotice>
      )}

      {items.length === 0 ? (
        <EmptyState message={q ? "No projects match your search." : "No projects yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[18%]">Code</Th>
                <Th className="w-[42%]">Name</Th>
                <Th className="w-[20%]">Status</Th>
                <Th className="w-[20%]">Created</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((project) => (
                <Tr key={project.id} className="cursor-pointer" onClick={() => navigate(`/projects/${project.id}`)}>
                  <Td className="font-medium text-heading">{project.code}</Td>
                  <Td>{project.name}</Td>
                  <Td truncate={false}>
                    <Badge tone={statusTone[project.status]}>{project.status.replace("_", " ")}</Badge>
                  </Td>
                  <Td>{formatDate(project.created_at)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Pagination total={total} limit={limit} offset={offset} onPageChange={setPage} />
        </>
      )}

      <Modal open={open} title="New project" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Code" placeholder="PRJ-100" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Input label="Name" placeholder="Downtown Tower" value={name} onChange={(e) => setName(e.target.value)} required />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createMutation.isPending} fullWidth className="justify-center">
            Create
          </Button>
        </form>
      </Modal>
    </div>
  );
}
