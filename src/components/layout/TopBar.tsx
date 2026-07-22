import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { initials } from "../../lib/utils";

export function TopBar() {
  const { user, workspaceSlug, signOut } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-6">
      <span className="text-xs font-medium uppercase tracking-wide text-muted">{workspaceSlug}</span>

      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-subtle text-xs font-semibold text-primary">
          {user ? initials(user.full_name) : ""}
        </div>
        <div className="hidden flex-col leading-tight sm:flex">
          <span className="text-sm font-medium text-heading">{user?.full_name}</span>
          <span className="text-xs text-muted">{user?.email}</span>
        </div>
        <button onClick={signOut} className="cursor-pointer rounded-lg p-2 text-muted hover:bg-page hover:text-danger">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
