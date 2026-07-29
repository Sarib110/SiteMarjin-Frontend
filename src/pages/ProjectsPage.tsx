import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { BulkUploadControls } from "../components/ui/BulkUploadControls";
import { createProject, listProjects, bulkUploadProjects } from "../api/projects";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Spinner";
import { Table, Th, Td, Tr } from "../components/ui/Table";
import { formatDate } from "../lib/utils";

const statusTone = { planning: "neutral", active: "success", on_hold: "warning", closed: "danger" } as const;

export function ProjectsPage() {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const query = useQuery({ queryKey: ["projects"], queryFn: () => listProjects() });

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

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Every project under cost control."
        actions={
          <div className="flex items-center gap-2">
            {hasPermission("project.create") && (
              <BulkUploadControls 
                templateUrl="/projects/template" 
                templateFileName="projects_template.csv"
                uploadMutationFn={bulkUploadProjects}
                onSuccess={() => queryClient.invalidateQueries({ queryKey: ["projects"] })}
                entityName="Project"
              />
            )}
            {hasPermission("project.create") && (
              <Button onClick={() => setOpen(true)} icon={Plus}>
                New
              </Button>
            )}
          </div>
        }
      />

      {items.length === 0 ? (
        <EmptyState message="No projects yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Code</Th>
              <Th>Name</Th>
              <Th>Status</Th>
              <Th>Created</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((project) => (
              <Tr key={project.id} className="cursor-pointer" onClick={() => navigate(`/projects/${project.id}`)}>
                <Td className="font-medium text-heading">{project.code}</Td>
                <Td>{project.name}</Td>
                <Td>
                  <Badge tone={statusTone[project.status]}>{project.status.replace("_", " ")}</Badge>
                </Td>
                <Td>{formatDate(project.created_at)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal open={open} title="New project" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Code" placeholder="PRJ-100" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Input label="Name" placeholder="Downtown Tower" value={name} onChange={(e) => setName(e.target.value)} required />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createMutation.isPending} className="justify-center">
            Create
          </Button>
        </form>
      </Modal>
    </div>
  );
}
