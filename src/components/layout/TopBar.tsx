import { useAuth } from "../../context/AuthContext";

export function TopBar() {
  const { workspaceSlug } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-6">
      <span className="text-xs font-medium uppercase tracking-wide text-muted">{workspaceSlug}</span>
    </header>
  );
}
