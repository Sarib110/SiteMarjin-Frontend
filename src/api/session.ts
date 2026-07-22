const TOKEN_KEY = "sitemargin.token";
const WORKSPACE_KEY = "sitemargin.workspace";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getWorkspaceSlug(): string | null {
  return localStorage.getItem(WORKSPACE_KEY);
}

export function setWorkspaceSlug(slug: string): void {
  localStorage.setItem(WORKSPACE_KEY, slug);
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(WORKSPACE_KEY);
}
