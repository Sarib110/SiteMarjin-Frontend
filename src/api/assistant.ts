import { apiClient } from "./client";

export type AssistantMessageRole = "user" | "assistant";

export interface AssistantMessagePayload {
  role: AssistantMessageRole;
  content: string;
}

export interface PendingActionField {
  label: string;
  value: string;
}

export interface PendingAction {
  tool_name: string;
  title: string;
  impact_summary: string;
  arguments: Record<string, unknown>;
  fields: PendingActionField[];
  severity: "normal" | "destructive" | string;
}

export interface ExecutedAction {
  summary: string;
  affected_scopes: string[];
  data: Record<string, unknown>;
}

export interface AssistantChatResult {
  answer: string;
  pending_action: PendingAction | null;
  executed_action: ExecutedAction | null;
  tools_used: string[];
}

export interface MyAgentCapabilities {
  capabilities: string[];
  read_count: number;
  write_count: number;
  require_confirmation: boolean;
}

export interface AgentCapabilitySpec {
  key: string;
  label: string;
  description: string;
  group: string;
  mode: "read" | "write";
  required_permission: string;
}

export interface RoleAgentPolicy {
  role_id: string;
  capabilities: string[];
  require_confirmation: boolean;
  is_custom: boolean;
}

export async function askAssistant(
  messages: AssistantMessagePayload[],
  context?: { pagePath?: string; projectId?: string | null },
): Promise<AssistantChatResult> {
  const { data } = await apiClient.post<AssistantChatResult>("/assistant/chat", {
    messages,
    page_path: context?.pagePath ?? null,
    project_id: context?.projectId ?? null,
  });
  return data;
}

export async function confirmAssistantAction(
  toolName: string,
  args: Record<string, unknown>,
): Promise<ExecutedAction> {
  const { data } = await apiClient.post<ExecutedAction>("/assistant/actions/confirm", {
    tool_name: toolName,
    arguments: args,
  });
  return data;
}

export async function getMyAgentCapabilities(): Promise<MyAgentCapabilities> {
  const { data } = await apiClient.get<MyAgentCapabilities>("/assistant/capabilities");
  return data;
}

export async function getAgentPolicyCatalog(): Promise<AgentCapabilitySpec[]> {
  const { data } = await apiClient.get<AgentCapabilitySpec[]>("/assistant/policies/catalog");
  return data;
}

export async function getRoleAgentPolicy(roleId: string): Promise<RoleAgentPolicy> {
  const { data } = await apiClient.get<RoleAgentPolicy>(`/assistant/policies/${roleId}`);
  return data;
}

export async function updateRoleAgentPolicy(
  roleId: string,
  payload: { capabilities: string[]; require_confirmation: boolean },
): Promise<RoleAgentPolicy> {
  const { data } = await apiClient.put<RoleAgentPolicy>(`/assistant/policies/${roleId}`, payload);
  return data;
}
