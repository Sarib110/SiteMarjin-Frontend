import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { assignRole, createUser, listUsers } from "../api/users";
import { createRole, listRoles, updateRolePermissions } from "../api/roles";
import { useAuth } from "../context/AuthContext";
import type { Permission } from "../types/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";

const ALL_PERMISSIONS: Permission[] = [
  "project.create",
  "project.view",
  "project.update",
  "project.close",
  "cost_code.manage",
  "vendor.manage",
  "budget.manage",
  "commitment.manage",
  "change_order.manage",
  "change_order.approve",
  "actual_cost.record",
  "user.manage",
  "role.manage",
];

export function SettingsPage() {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const users = useQuery({ queryKey: ["users"], queryFn: listUsers, enabled: hasPermission("user.manage") });
  const roles = useQuery({ queryKey: ["roles"], queryFn: listRoles, enabled: hasPermission("role.manage") });

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [roleName, setRoleName] = useState("");
  const [error, setError] = useState("");

  const createUserMutation = useMutation({
    mutationFn: () => createUser(email, fullName, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setUserModalOpen(false);
      setEmail("");
      setFullName("");
      setPassword("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const createRoleMutation = useMutation({
    mutationFn: () => createRole(roleName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setRoleModalOpen(false);
      setRoleName("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const togglePermissionMutation = useMutation({
    mutationFn: (params: { roleId: string; permissions: Permission[] }) =>
      updateRolePermissions(params.roleId, params.permissions),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["roles"] }),
  });

  const assignRoleMutation = useMutation({
    mutationFn: (params: { userId: string; roleId: string }) => assignRole(params.userId, params.roleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  function togglePermission(roleId: string, current: Permission[], permission: Permission) {
    const next = current.includes(permission) ? current.filter((p) => p !== permission) : [...current, permission];
    togglePermissionMutation.mutate({ roleId, permissions: next });
  }

  return (
    <div>
      <PageHeader title="Settings" description="Manage who has access to this workspace and what they can do." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-heading">Users</h2>
            {hasPermission("user.manage") && (
              <Button variant="secondary" onClick={() => setUserModalOpen(true)}>
                <Plus className="h-4 w-4" /> Invite
              </Button>
            )}
          </div>

          <ul className="flex flex-col gap-3">
            {users.data?.map((user) => (
              <li key={user.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                <div>
                  <p className="text-sm font-medium text-heading">{user.full_name}</p>
                  <p className="text-xs text-muted">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {user.roles.map((role) => (
                    <Badge key={role} tone="primary">
                      {role}
                    </Badge>
                  ))}
                  {hasPermission("user.manage") && roles.data && (
                    <select
                      defaultValue=""
                      onChange={(e) => e.target.value && assignRoleMutation.mutate({ userId: user.id, roleId: e.target.value })}
                      className="rounded-lg border border-border bg-surface px-2 py-1 text-xs text-heading outline-none"
                    >
                      <option value="" disabled>
                        + role
                      </option>
                      {roles.data.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-heading">Roles & permissions</h2>
            {hasPermission("role.manage") && (
              <Button variant="secondary" onClick={() => setRoleModalOpen(true)}>
                <Plus className="h-4 w-4" /> New role
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {roles.data?.map((role) => (
              <div key={role.id} className="border-b border-border pb-4 last:border-0">
                <p className="mb-2 text-sm font-medium text-heading">{role.name}</p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_PERMISSIONS.map((permission) => {
                    const active = role.permissions.includes(permission);
                    return (
                      <button
                        key={permission}
                        onClick={() => togglePermission(role.id, role.permissions, permission)}
                        disabled={!hasPermission("role.manage")}
                        className="cursor-pointer disabled:cursor-default"
                      >
                        <Badge tone={active ? "success" : "neutral"}>{permission}</Badge>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={userModalOpen} title="Invite a user" onClose={() => setUserModalOpen(false)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createUserMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Temporary password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createUserMutation.isPending} className="justify-center">
            Create user
          </Button>
        </form>
      </Modal>

      <Modal open={roleModalOpen} title="New role" onClose={() => setRoleModalOpen(false)}>
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createRoleMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input label="Role name" value={roleName} onChange={(e) => setRoleName(e.target.value)} required />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createRoleMutation.isPending} className="justify-center">
            Create role
          </Button>
        </form>
      </Modal>
    </div>
  );
}
