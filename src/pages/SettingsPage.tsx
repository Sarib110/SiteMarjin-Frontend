import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { assignRole, createUser, listUsers, setUserActive } from "../api/users";
import { createRole, listRoles, updateRolePermissions } from "../api/roles";
import { useAuth } from "../context/AuthContext";
import { useSubscription } from "../hooks/useSubscription";
import { LimitNotice } from "../components/subscription/LimitNotice";
import type { Permission } from "../types/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Spinner";
import { Table, Th, Td, Tr } from "../components/ui/Table";
import { AgentPoliciesPanel } from "../components/settings/AgentPoliciesPanel";
import { cn } from "../lib/utils";

type SettingsTab = "users" | "roles" | "agent";

const PERMISSION_LABELS: Record<Permission, string> = {
  "project.create": "Create projects",
  "project.view": "View projects",
  "project.update": "Update projects",
  "project.close": "Close projects",
  "cost_code.manage": "Manage cost codes",
  "vendor.manage": "Manage vendors",
  "employee.manage": "Manage employees",
  "budget.manage": "Manage budgets",
  "commitment.manage": "Manage commitments",
  "change_order.manage": "Manage change orders",
  "change_order.approve": "Approve change orders",
  "high_value.approve": "Approve high-value amounts",
  "actual_cost.record": "Record actual costs",
  "user.manage": "Manage users",
  "role.manage": "Manage roles",
};

const PERMISSION_GROUPS: { title: string; permissions: Permission[] }[] = [
  {
    title: "Projects",
    permissions: ["project.create", "project.view", "project.update", "project.close"],
  },
  {
    title: "Catalog",
    permissions: ["cost_code.manage", "vendor.manage", "employee.manage"],
  },
  {
    title: "Cost control",
    permissions: [
      "budget.manage",
      "commitment.manage",
      "change_order.manage",
      "change_order.approve",
      "high_value.approve",
      "actual_cost.record",
    ],
  },
  {
    title: "Access",
    permissions: ["user.manage", "role.manage"],
  },
];

const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) => group.permissions);

const selectClass = "w-full h-[40px] px-3.5 rounded-xl bg-surface border border-border text-heading font-medium text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function SettingsPage() {
  const { hasPermission, user: me } = useAuth();
  const { subscription, readOnly, seatsFull } = useSubscription();
  const queryClient = useQueryClient();
  const canManageUsers = hasPermission("user.manage");
  const canManageRoles = hasPermission("role.manage");

  const [tab, setTab] = useState<SettingsTab>(canManageUsers ? "users" : "roles");
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [permissionsRoleId, setPermissionsRoleId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");
  const [error, setError] = useState("");
  const [accountError, setAccountError] = useState("");

  const users = useQuery({ queryKey: ["users"], queryFn: listUsers, enabled: canManageUsers });
  const roles = useQuery({
    queryKey: ["roles"],
    queryFn: listRoles,
    enabled: canManageUsers || canManageRoles,
  });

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
    mutationFn: () => createRole(roleName, roleDescription || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setRoleModalOpen(false);
      setRoleName("");
      setRoleDescription("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const updatePermissionsMutation = useMutation({
    mutationFn: (params: { roleId: string; permissions: Permission[] }) =>
      updateRolePermissions(params.roleId, params.permissions),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["roles"] }),
  });

  const setActiveMutation = useMutation({
    mutationFn: (params: { userId: string; isActive: boolean }) => setUserActive(params.userId, params.isActive),
    onMutate: () => setAccountError(""),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
    onError: (err: Error) => setAccountError(err.message),
  });

  const assignRoleMutation = useMutation({
    mutationFn: (params: { userId: string; roleId: string }) => assignRole(params.userId, params.roleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  const editingRole = useMemo(
    () => roles.data?.find((role) => role.id === permissionsRoleId) ?? null,
    [roles.data, permissionsRoleId],
  );

  function togglePermission(permission: Permission) {
    if (!editingRole || !canManageRoles) return;
    const current = editingRole.permissions;
    const next = current.includes(permission)
      ? current.filter((item) => item !== permission)
      : [...current, permission];
    updatePermissionsMutation.mutate({ roleId: editingRole.id, permissions: next });
  }

  if (!canManageUsers && !canManageRoles) {
    return (
      <div>
        <PageHeader title="Settings" />
        <EmptyState message="You do not have permission to manage users or roles." />
      </div>
    );
  }

  const usersLoading = canManageUsers && users.isLoading;
  const rolesLoading = (canManageUsers || canManageRoles) && roles.isLoading;
  if ((tab === "users" && usersLoading) || (tab === "roles" && rolesLoading)) {
    return <PageSpinner />;
  }

  const userItems = users.data ?? [];
  const roleItems = roles.data ?? [];
  const atSeatLimit = !readOnly && seatsFull;

  return (
    <div>
      <PageHeader
        title="Settings"
        actions={
          tab === "users" && canManageUsers ? (
            <Button onClick={() => setUserModalOpen(true)} icon={Plus} disabled={readOnly || atSeatLimit}>
              New
            </Button>
          ) : tab === "roles" && canManageRoles ? (
            <Button onClick={() => setRoleModalOpen(true)} icon={Plus}>
              New
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 flex gap-6 border-b border-border">
        {canManageUsers && (
          <button
            type="button"
            onClick={() => setTab("users")}
            className={cn(
              "cursor-pointer border-b-2 pb-2.5 text-sm font-medium transition-colors",
              tab === "users"
                ? "border-primary text-heading"
                : "border-transparent text-muted hover:text-heading",
            )}
          >
            Users
          </button>
        )}
        {canManageRoles && (
          <button
            type="button"
            onClick={() => setTab("roles")}
            className={cn(
              "cursor-pointer border-b-2 pb-2.5 text-sm font-medium transition-colors",
              tab === "roles"
                ? "border-primary text-heading"
                : "border-transparent text-muted hover:text-heading",
            )}
          >
            Roles
          </button>
        )}
        {canManageRoles && (
          <button
            type="button"
            onClick={() => setTab("agent")}
            className={cn(
              "cursor-pointer border-b-2 pb-2.5 text-sm font-medium transition-colors",
              tab === "agent"
                ? "border-primary text-heading"
                : "border-transparent text-muted hover:text-heading",
            )}
          >
            AI Agent
          </button>
        )}
      </div>

      {tab === "users" && canManageUsers && (
        <div className="settings-panel">
          {atSeatLimit && subscription ? (
            <LimitNotice>
              {`All ${subscription.seat_limit} seats of your ${subscription.plan_name.toLowerCase()} are taken. Switch off an account you no longer need to free one.`}
            </LimitNotice>
          ) : (
            subscription?.seat_limit != null && (
              <p className="mb-4 text-[13px] text-muted">
                {subscription.seats_used} of {subscription.seat_limit} seats in use. Switching an account off frees its
                seat and keeps its history.
              </p>
            )
          )}
          {accountError && <p className="mb-4 text-sm text-danger">{accountError}</p>}
          {userItems.length === 0 ? (
            <EmptyState message="No users yet. Invite someone to get started." />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Email</Th>
                  <Th>Status</Th>
                  <Th>Roles</Th>
                  <Th>Assign role</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {userItems.map((user) => (
                  <Tr key={user.id}>
                    <Td className="font-medium text-heading">{user.full_name}</Td>
                    <Td>{user.email}</Td>
                    <Td truncate={false}>
                      <Badge tone={user.is_active ? "success" : "neutral"}>
                        {user.is_active ? "Active" : "Switched off"}
                      </Badge>
                    </Td>
                    <Td>
                      {user.roles.length === 0 ? (
                        <span className="text-muted">None</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {user.roles.map((role) => (
                            <Badge key={role} tone="primary">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </Td>
                    <Td>
                      {roleItems.length > 0 ? (
                        <select
                          defaultValue=""
                          aria-label={`Assign role to ${user.full_name}`}
                          onChange={(e) => {
                            if (!e.target.value) return;
                            assignRoleMutation.mutate({ userId: user.id, roleId: e.target.value });
                            e.target.value = "";
                          }}
                          className={selectClass}
                        >
                          <option value="" disabled>
                            Choose role
                          </option>
                          {roleItems.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-muted">Create a role first</span>
                      )}
                    </Td>
                    <Td className="text-right" truncate={false}>
                      {user.id !== me?.id && (
                        <Button
                          variant={user.is_active ? "ghost" : "secondary"}
                          disabled={readOnly || (!user.is_active && seatsFull) || setActiveMutation.isPending}
                          title={!user.is_active && seatsFull ? "No free seat on your plan" : undefined}
                          onClick={() => setActiveMutation.mutate({ userId: user.id, isActive: !user.is_active })}
                        >
                          {user.is_active ? "Switch off" : "Switch on"}
                        </Button>
                      )}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </div>
      )}

      {tab === "roles" && canManageRoles && (
        <div className="settings-panel">
          {roleItems.length === 0 ? (
            <EmptyState message="No roles yet. Create one to control access." />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Role</Th>
                  <Th>Description</Th>
                  <Th>Permissions</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {roleItems.map((role) => (
                  <Tr key={role.id}>
                    <Td className="font-medium text-heading">{role.name}</Td>
                    <Td>{role.description ?? "—"}</Td>
                    <Td>
                      {role.permissions.length} of {ALL_PERMISSIONS.length}
                    </Td>
                    <Td className="text-right">
                      <Button variant="secondary" onClick={() => setPermissionsRoleId(role.id)}>
                        Edit permissions
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </div>
      )}

      {tab === "agent" && canManageRoles && (
        <div className="settings-panel">
          <AgentPoliciesPanel roles={roleItems} />
        </div>
      )}

      <Modal
        open={userModalOpen}
        title="Invite a user"
        onClose={() => {
          setUserModalOpen(false);
          setError("");
        }}
      >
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
          <Input
            label="Temporary password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createUserMutation.isPending} className="justify-center">
            Create user
          </Button>
        </form>
      </Modal>

      <Modal
        open={roleModalOpen}
        title="New role"
        onClose={() => {
          setRoleModalOpen(false);
          setError("");
        }}
      >
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setError("");
            createRoleMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <Input label="Role name" value={roleName} onChange={(e) => setRoleName(e.target.value)} required />
          <Input
            label="Description"
            value={roleDescription}
            onChange={(e) => setRoleDescription(e.target.value)}
            placeholder="Optional"
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" disabled={createRoleMutation.isPending} className="justify-center">
            Create role
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(editingRole)}
        title={editingRole ? `Permissions · ${editingRole.name}` : "Permissions"}
        onClose={() => setPermissionsRoleId(null)}
        size="lg"
      >
        {editingRole && (
          <div className="flex max-h-[70vh] flex-col gap-5 overflow-y-auto pr-1">
            {PERMISSION_GROUPS.map((group) => (
              <section key={group.title}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{group.title}</h3>
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {group.permissions.map((permission) => {
                    const checked = editingRole.permissions.includes(permission);
                    return (
                      <li key={permission}>
                        <label className="flex cursor-pointer items-center justify-between gap-4 px-3 py-2.5 hover:bg-page/80">
                          <span className="text-sm text-heading">{PERMISSION_LABELS[permission]}</span>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={updatePermissionsMutation.isPending}
                            onChange={() => togglePermission(permission)}
                            className="h-4 w-4 cursor-pointer accent-primary"
                          />
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
