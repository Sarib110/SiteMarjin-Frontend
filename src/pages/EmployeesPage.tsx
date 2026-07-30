import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { BulkUploadControls } from "../components/ui/BulkUploadControls";
import { ExportCsvButton } from "../components/ui/ExportCsvButton";
import { SearchInput } from "../components/ui/SearchInput";
import { createEmployee, listEmployees, updateEmployee, bulkUploadEmployees, type Employee } from "../api/employees";
import { listEmploymentTypes, type EmploymentTypeValue } from "../api/employmentTypes";
import { useAuth } from "../context/AuthContext";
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

type FormState = {
  code: string;
  fullName: string;
  trade: string;
  jobTitle: string;
  department: string;
  employmentType: string;
  email: string;
  phone: string;
  rate: string;
  hireDate: string;
  dateOfBirth: string;
  nationalId: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  notes: string;
};

const emptyForm = (): FormState => ({
  code: "",
  fullName: "",
  trade: "",
  jobTitle: "",
  department: "",
  employmentType: "",
  email: "",
  phone: "",
  rate: "",
  hireDate: "",
  dateOfBirth: "",
  nationalId: "",
  address: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  notes: "",
});

function fromEmployee(employee: Employee): FormState {
  return {
    code: employee.code,
    fullName: employee.full_name,
    trade: employee.trade ?? "",
    jobTitle: employee.job_title ?? "",
    department: employee.department ?? "",
    employmentType: employee.employment_type ?? "",
    email: employee.email ?? "",
    phone: employee.phone ?? "",
    rate: employee.default_hourly_rate ?? "",
    hireDate: employee.hire_date ?? "",
    dateOfBirth: employee.date_of_birth ?? "",
    nationalId: employee.national_id ?? "",
    address: employee.address ?? "",
    emergencyContactName: employee.emergency_contact_name ?? "",
    emergencyContactPhone: employee.emergency_contact_phone ?? "",
    notes: employee.notes ?? "",
  };
}

function createPayload(form: FormState) {
  return {
    trade: form.trade || undefined,
    job_title: form.jobTitle || undefined,
    department: form.department || undefined,
    employment_type: (form.employmentType || undefined) as EmploymentTypeValue | undefined,
    email: form.email || undefined,
    phone: form.phone || undefined,
    default_hourly_rate: form.rate || undefined,
    hire_date: form.hireDate || undefined,
    date_of_birth: form.dateOfBirth || undefined,
    national_id: form.nationalId || undefined,
    address: form.address || undefined,
    emergency_contact_name: form.emergencyContactName || undefined,
    emergency_contact_phone: form.emergencyContactPhone || undefined,
    notes: form.notes || undefined,
  };
}

function updatePayload(form: FormState) {
  return {
    trade: form.trade,
    job_title: form.jobTitle,
    department: form.department,
    employment_type: (form.employmentType || undefined) as EmploymentTypeValue | undefined,
    email: form.email,
    phone: form.phone,
    default_hourly_rate: form.rate || undefined,
    hire_date: form.hireDate || undefined,
    date_of_birth: form.dateOfBirth || undefined,
    national_id: form.nationalId,
    address: form.address,
    emergency_contact_name: form.emergencyContactName,
    emergency_contact_phone: form.emergencyContactPhone,
    notes: form.notes,
  };
}

export function EmployeesPage() {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { page, setPage, limit, offset, reset, searchInput, setSearchInput, q } = useServerPagination();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["employees", limit, offset, q],
    queryFn: () => listEmployees(limit, offset, false, q),
    placeholderData: keepPreviousData,
  });
  const employmentTypes = useQuery({ queryKey: ["employment-types"], queryFn: listEmploymentTypes });

  const createMutation = useMutation({
    mutationFn: () =>
      createEmployee({
        code: form.code,
        full_name: form.fullName,
        ...createPayload(form),
      }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      closeModal();
    },
    onError: (err: Error) => setError(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editing) throw new Error("No employee selected");
      return updateEmployee(editing.id, {
        full_name: form.fullName,
        ...updatePayload(form),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      closeModal();
    },
    onError: (err: Error) => setError(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: (params: { id: string; is_active: boolean }) =>
      updateEmployee(params.id, { is_active: params.is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employees"] }),
  });

  function closeModal() {
    setOpen(false);
    setEditing(null);
    setForm(emptyForm());
    setError("");
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setError("");
    setOpen(true);
  }

  function openEdit(employee: Employee) {
    if (!hasPermission("employee.manage")) return;
    setEditing(employee);
    setForm(fromEmployee(employee));
    setError("");
    setOpen(true);
  }

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (editing) updateMutation.mutate();
    else createMutation.mutate();
  }

  if (query.isLoading) return <PageSpinner />;

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="min-w-0">
      <PageHeader
        title="Employees"
        search={<SearchInput value={searchInput} onChange={setSearchInput} placeholder="Search employees…" />}
        actions={
          <>
            <ExportCsvButton
              fileName="employees.csv"
              disabled={total === 0}
              getData={async () => {
                const items = await fetchAllPages((pageLimit, pageOffset) =>
                  listEmployees(pageLimit, pageOffset, false, q),
                );
                return {
                  headers: [
                    "code",
                    "full_name",
                    "job_title",
                    "department",
                    "trade",
                    "employment_type",
                    "email",
                    "phone",
                    "default_hourly_rate",
                    "hire_date",
                    "is_active",
                  ],
                  rows: items.map((item) => [
                    item.code,
                    item.full_name,
                    item.job_title,
                    item.department,
                    item.trade,
                    item.employment_type,
                    item.email,
                    item.phone,
                    item.default_hourly_rate,
                    item.hire_date,
                    item.is_active,
                  ]),
                };
              }}
            />
            {hasPermission("employee.manage") ? (
              <>
                <BulkUploadControls
                  templateUrl="/employees/template"
                  templateFileName="employees_template.csv"
                  uploadMutationFn={bulkUploadEmployees}
                  onSuccess={() => {
                    reset();
                    queryClient.invalidateQueries({ queryKey: ["employees"] });
                  }}
                  entityName="Employee"
                />
                <Button onClick={openCreate} icon={Plus}>
                  New
                </Button>
              </>
            ) : null}
          </>
        }
      />

      {items.length === 0 ? (
        <EmptyState message={q ? "No employees match your search." : "No employees yet."} />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th className="w-[12%]">Code</Th>
                <Th className="w-[20%]">Name</Th>
                <Th className="w-[16%]">Title</Th>
                <Th className="w-[14%]">Department</Th>
                <Th className="w-[14%]">Trade</Th>
                <Th className="w-[12%]">Rate</Th>
                <Th className="w-[12%]">Status</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <Tr
                  key={item.id}
                  className={hasPermission("employee.manage") ? "cursor-pointer" : undefined}
                  onClick={() => openEdit(item)}
                >
                  <Td className="font-medium text-heading">{item.code}</Td>
                  <Td>{item.full_name}</Td>
                  <Td>{item.job_title ?? "—"}</Td>
                  <Td>{item.department ?? "—"}</Td>
                  <Td>{item.trade ?? "—"}</Td>
                  <Td>{item.default_hourly_rate ?? "—"}</Td>
                  <Td truncate={false}>
                    {hasPermission("employee.manage") ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleMutation.mutate({ id: item.id, is_active: !item.is_active });
                        }}
                        className="cursor-pointer"
                      >
                        <Badge tone={item.is_active ? "success" : "neutral"}>
                          {item.is_active ? "active" : "inactive"}
                        </Badge>
                      </button>
                    ) : (
                      <Badge tone={item.is_active ? "success" : "neutral"}>
                        {item.is_active ? "active" : "inactive"}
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

      <Modal open={open} title={editing ? "Edit employee" : "New employee"} onClose={closeModal} size="lg">
        <form onSubmit={handleSubmit} className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Code"
              placeholder="E-12"
              value={form.code}
              onChange={(e) => setField("code", e.target.value)}
              required
              disabled={Boolean(editing)}
            />
            <Input
              label="Full name"
              placeholder="Ali Khan"
              value={form.fullName}
              onChange={(e) => setField("fullName", e.target.value)}
              required
            />
            <Input
              label="Job title"
              placeholder="Project Engineer"
              value={form.jobTitle}
              onChange={(e) => setField("jobTitle", e.target.value)}
            />
            <Input
              label="Department"
              placeholder="Site Operations"
              value={form.department}
              onChange={(e) => setField("department", e.target.value)}
            />
            <Input
              label="Trade / craft"
              placeholder="Site Engineer"
              value={form.trade}
              onChange={(e) => setField("trade", e.target.value)}
            />
            <div className="flex flex-col gap-1 w-full text-left">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-heading leading-none m-0 block">Employment type</label>
              <select
                value={form.employmentType}
                onChange={(e) => setField("employmentType", e.target.value)}
                className="w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Optional</option>
                {(employmentTypes.data ?? []).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
            />
            <Input label="Phone" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
            <Input
              label="Default hourly rate"
              type="number"
              min="0"
              step="0.01"
              value={form.rate}
              onChange={(e) => setField("rate", e.target.value)}
            />
            <Input
              label="Hire date"
              type="date"
              value={form.hireDate}
              onChange={(e) => setField("hireDate", e.target.value)}
            />
            <Input
              label="Date of birth"
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setField("dateOfBirth", e.target.value)}
            />
            <Input
              label="National ID"
              value={form.nationalId}
              onChange={(e) => setField("nationalId", e.target.value)}
            />
            <Input
              label="Emergency contact"
              value={form.emergencyContactName}
              onChange={(e) => setField("emergencyContactName", e.target.value)}
            />
            <Input
              label="Emergency phone"
              value={form.emergencyContactPhone}
              onChange={(e) => setField("emergencyContactPhone", e.target.value)}
            />
          </div>
          <Input label="Address" value={form.address} onChange={(e) => setField("address", e.target.value)} />
          <Input label="Notes" value={form.notes} onChange={(e) => setField("notes", e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={saving} className="justify-center">
            {editing ? "Save" : "Create"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
