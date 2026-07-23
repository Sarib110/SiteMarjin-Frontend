const TOKEN_KEY = "sitemargin.token";
const WORKSPACE_KEY = "sitemargin.workspace";

localStorage.removeItem(TOKEN_KEY);

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

export function getWorkspaceSlug(): string | null {
  return sessionStorage.getItem(WORKSPACE_KEY) ?? localStorage.getItem(WORKSPACE_KEY);
}

export function setWorkspaceSlug(slug: string): void {
  sessionStorage.setItem(WORKSPACE_KEY, slug);
  localStorage.setItem(WORKSPACE_KEY, slug);
}

export function clearSession(): void {
  clearToken();
  sessionStorage.removeItem(WORKSPACE_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(WORKSPACE_KEY);
}
