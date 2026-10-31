import { apiClient } from "./client";

export type AssistantMessageRole = "user" | "assistant";

export interface AssistantMessagePayload {
  role: AssistantMessageRole;
  content: string;
}

export async function askAssistant(messages: AssistantMessagePayload[]): Promise<string> {
  const { data } = await apiClient.post<{ answer: string }>("/assistant/chat", { messages });
  return data.answer;
}
