const RESERVED = new Set(["www", "app", "api", "admin", "sitemargin"]);

export function getHostname(): string {
  return window.location.hostname;
}

export function getWorkspaceSlugFromHost(hostname = getHostname()): string | null {
  const parts = hostname.split(".");
  if (parts.length < 2) return null;
  if (hostname === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(hostname)) return null;
  const slug = parts[0]?.toLowerCase() ?? "";
  if (!slug || RESERVED.has(slug)) return null;
  if (parts.slice(-1)[0] === "localhost") return slug;
  if (parts.length >= 3) return slug;
  return null;
}

export function getApexOrigin(): string {
  const { protocol, port } = window.location;
  const host = getHostname();
  const apex = host.endsWith(".localhost") ? "localhost" : host.split(".").slice(-2).join(".");
  return `${protocol}//${apex}${port ? `:${port}` : ""}`;
}

export function workspaceOrigin(slug: string): string {
  const { protocol, port } = window.location;
  const host = getHostname();
  const apex = host.endsWith(".localhost") || host === "localhost" ? "localhost" : host.split(".").slice(-2).join(".");
  return `${protocol}//${slug}.${apex}${port ? `:${port}` : ""}`;
}

export function isApexHost(): boolean {
  return getWorkspaceSlugFromHost() === null;
}
