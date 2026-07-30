import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { listEmployees } from "../../../api/employees";
import { assignProjectMember, listProjectMembers, updateProjectMember, bulkUploadProjectMembers } from "../../../api/projectMembers";
import { BulkUploadControls } from "../../../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../../../components/ui/ExportCsvButton";
import { SearchInput } from "../../../components/ui/SearchInput";
import { useAuth } from "../../../context/AuthContext";
import { useServerPagination } from "../../../hooks/useServerPagination";
import { fetchAllPages } from "../../../lib/csvExport";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Badge } from "../../../components/ui/Badge";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Pagination } from "../../../components/ui/Pagination";
import { Table, Th, Td, Tr } from "../../../components/ui/Table";

const selectClass =
  "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function TeamTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { page, setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [open, setOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  const members = useQuery({
    queryKey: ["project-members", projectId, limit, offset, q],
    queryFn: () => listProjectMembers(projectId, false, limit, offset, q),
    placeholderData: keepPreviousData,
  });
  const employees = useQuery({
    queryKey: ["employees", "active"],
    queryFn: () => listEmployees(200, 0, true),
    enabled: open,
  });

  const assignMutation = useMutation({
    mutationFn: () => assignProjectMember(projectId, employeeId, role),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["project-members", projectId] });
      setOpen(false);
      setEmployeeId("");
      setRole("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: (params: { id: string; is_active: boolean }) =>
      updateProjectMember(projectId, params.id, { is_active: params.is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["project-members", projectId] }),
  });

  const items = members.data?.items ?? [];
  const total = members.data?.total ?? 0;
  const activeEmployees = employees.data?.items ?? [];

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search team…" />
        <div className="ml-auto flex flex-wrap items-center gap-2">
        <ExportCsvButton
          fileName="project_team.csv"
          disabled={total === 0}
          getData={async () => {
            const members = await fetchAllPages((pageLimit, pageOffset) =>
              listProjectMembers(projectId, false, pageLimit, pageOffset, q),
            );
            return {
              headers: ["employee_code", "employee_name", "trade", "role_on_project", "is_active"],
              rows: members.map((member) => [
                member.employee_code,
                member.employee_name,
                member.trade,
                member.role_on_project,
                member.is_active,
              ]),
            };
          }}
        />
        {hasPermission("employee.manage") && (
          <>
            <BulkUploadControls
              templateUrl={`/projects/${projectId}/members/template`}
              templateFileName="team_template.csv"
              uploadMutationFn={(file) => bulkUploadProjectMembers(projectId, file)}
              onSuccess={() => {
                reset();
                queryClient.invalidateQueries({ queryKey: ["project-members", projectId] });
              }}
              entityName="Team"
            />
            <Button onClick={() => setOpen(true)} icon={Plus}>
              New
            </Button>
          </>
        )}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState message={q ? "No team members match your search." : "No team members yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[14%]">Code</Th>
                <Th className="w-[24%]">Name</Th>
                <Th className="w-[18%]">Trade</Th>
                <Th className="w-[24%]">Role on project</Th>
                <Th className="w-[20%]">Status</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((member) => (
                <Tr key={member.id}>
                  <Td className="font-medium text-heading">{member.employee_code}</Td>
                  <Td>{member.employee_name}</Td>
                  <Td>{member.trade ?? "—"}</Td>
                  <Td>{member.role_on_project}</Td>
                  <Td truncate={false}>
                    {hasPermission("employee.manage") ? (
                      <button
                        type="button"
                        onClick={() =>
                          toggleMutation.mutate({ id: member.id, is_active: !member.is_active })
                        }
                        className="cursor-pointer"
                      >
                        <Badge tone={member.is_active ? "success" : "neutral"}>
                          {member.is_active ? "active" : "inactive"}
                        </Badge>
                      </button>
                    ) : (
                      <Badge tone={member.is_active ? "success" : "neutral"}>
                        {member.is_active ? "active" : "inactive"}
                      </Badge>
                    )}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Pagination total={total} limit={limit} offset={offset} onPageChange={setPage} />
        </>
      )}

      <Modal open={open} title="Assign employee" onClose={() => setOpen(false)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            assignMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-heading">Employee</span>
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
              className={selectClass}
            >
              <option value="" disabled>
                Select employee
              </option>
              {activeEmployees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.code} · {employee.full_name}
                </option>
              ))}
            </select>
          </label>
          {activeEmployees.length === 0 && (
            <p className="text-sm text-danger">Add an active employee before assigning to a project.</p>
          )}
          <Input
            label="Role on project"
            placeholder="Site Engineer"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button
            type="submit"
            disabled={assignMutation.isPending || activeEmployees.length === 0}
            className="justify-center"
          >
            Assign
          </Button>
        </form>
      </Modal>
    </div>
  );
}
