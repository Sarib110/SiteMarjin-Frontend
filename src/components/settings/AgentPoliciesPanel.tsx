import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, CheckCircle2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import {
  getAgentPolicyCatalog,
  getRoleAgentPolicy,
  updateRoleAgentPolicy,
  type AgentCapabilitySpec,
} from "../../api/assistant";
import type { Role } from "../../api/roles";
import { Badge } from "../ui/Badge";
import { EmptyState } from "../ui/EmptyState";
import { PageSpinner } from "../ui/Spinner";
import { cn } from "../../lib/utils";

interface AgentPoliciesPanelProps {
  roles: Role[];
}

export function AgentPoliciesPanel({ roles }: AgentPoliciesPanelProps) {
  const queryClient = useQueryClient();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(roles[0]?.id ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!selectedRoleId && roles.length > 0) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? null,
    [roles, selectedRoleId],
  );

  const catalog = useQuery({
    queryKey: ["agent-policy-catalog"],
    queryFn: getAgentPolicyCatalog,
  });

  const policy = useQuery({
    queryKey: ["agent-policy", selectedRoleId],
    queryFn: () => getRoleAgentPolicy(selectedRoleId),
    enabled: Boolean(selectedRoleId),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { capabilities: string[]; require_confirmation: boolean }) =>
      updateRoleAgentPolicy(selectedRoleId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent-policy", selectedRoleId] });
      queryClient.invalidateQueries({ queryKey: ["my-agent-capabilities"] });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    },
  });

  const groupedCatalog = useMemo(() => {
    const groups = new Map<string, AgentCapabilitySpec[]>();
    for (const item of catalog.data ?? []) {
      const list = groups.get(item.group) ?? [];
      list.push(item);
      groups.set(item.group, list);
    }
    return Array.from(groups.entries());
  }, [catalog.data]);

  if (roles.length === 0) {
    return <EmptyState message="Create a role first to configure AI Copilot permissions." />;
  }

  if (catalog.isLoading) {
    return <PageSpinner />;
  }

  const currentCaps = new Set(policy.data?.capabilities ?? []);
  const requireConfirmation = policy.data?.require_confirmation ?? true;
  const rolePermissions = new Set<string>(selectedRole?.permissions ?? []);

  function toggleCapability(capKey: string) {
    if (!policy.data || updateMutation.isPending) return;
    const next = new Set(currentCaps);
    if (next.has(capKey)) {
      next.delete(capKey);
    } else {
      next.add(capKey);
    }
    updateMutation.mutate({
      capabilities: Array.from(next),
      require_confirmation: requireConfirmation,
    });
  }

  function toggleConfirmation() {
    if (!policy.data || updateMutation.isPending) return;
    updateMutation.mutate({
      capabilities: Array.from(currentCaps),
      require_confirmation: !requireConfirmation,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-heading">Role-Based AI Copilot Governance</h3>
            <p className="mt-1 text-sm text-muted">
              Control exactly which live data each role’s AI Copilot can read and which actions it can execute.
              AI access can never exceed a role’s base RBAC permissions.
            </p>
          </div>
        </div>
        {savedNotice && (
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Policy saved
          </div>
        )}
      </div>

      {/* Role Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">Role:</span>
        {roles.map((role) => (
          <button
            key={role.id}
            type="button"
            onClick={() => setSelectedRoleId(role.id)}
            className={cn(
              "cursor-pointer rounded-xl border px-3.5 py-2 text-sm font-medium transition-all",
              role.id === selectedRoleId
                ? "border-primary bg-primary text-on-primary shadow-sm"
                : "border-border bg-surface text-body hover:border-primary/40 hover:text-heading",
            )}
          >
            {role.name}
          </button>
        ))}
      </div>

      {policy.isLoading ? (
        <PageSpinner />
      ) : (
        <div className="space-y-5">
          {/* Human-in-the-loop Confirmation Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-heading">
                    Require confirmation before write actions
                  </span>
                  <Badge tone={requireConfirmation ? "success" : "warning"}>
                    {requireConfirmation ? "Recommended" : "Auto-execute"}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  When enabled, the Copilot shows an Impact &amp; Confirmation card detailing what will change before saving to Postgres.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={requireConfirmation}
              disabled={updateMutation.isPending}
              onClick={toggleConfirmation}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50",
                requireConfirmation ? "bg-primary" : "bg-border",
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 transform rounded-full bg-on-primary transition-transform",
                  requireConfirmation ? "translate-x-6" : "translate-x-1",
                )}
              />
            </button>
          </div>

          {/* Capability Groups */}
          <div className="grid gap-4 md:grid-cols-2">
            {groupedCatalog.map(([groupName, specs]) => (
              <div
                key={groupName}
                className="rounded-2xl border border-border bg-surface p-4"
              >
                <div className="mb-3 flex items-center justify-between border-b border-border/60 pb-2.5">
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-heading">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    {groupName}
                  </h4>
                  <span className="text-xs text-muted">
                    {specs.filter((s) => currentCaps.has(s.key)).length}/{specs.length} active
                  </span>
                </div>

                <div className="space-y-2.5">
                  {specs.map((spec) => {
                    const hasBasePerm = rolePermissions.has(spec.required_permission);
                    const checked = currentCaps.has(spec.key) && hasBasePerm;
                    return (
                      <label
                        key={spec.key}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border p-3 transition-colors",
                          hasBasePerm
                            ? "cursor-pointer border-border/70 bg-page/40 hover:border-primary/40"
                            : "cursor-not-allowed border-border/40 bg-page/20 opacity-55",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!hasBasePerm || updateMutation.isPending}
                          onChange={() => toggleCapability(spec.key)}
                          className="mt-0.5 h-4 w-4 accent-primary"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-heading">{spec.label}</span>
                            <Badge tone={spec.mode === "write" ? "warning" : "primary"}>
                              {spec.mode === "write" ? "Action" : "Read"}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted">{spec.description}</p>
                          {!hasBasePerm && (
                            <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-amber-400">
                              <Lock className="h-3 w-3" />
                              Grant base permission <code className="font-mono">{spec.required_permission}</code> in Roles first
                            </p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
