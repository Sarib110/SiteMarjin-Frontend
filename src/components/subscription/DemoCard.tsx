import { PlayCircle } from "lucide-react";
import { clearToken } from "../../api/session";
import { useAuth } from "../../context/AuthContext";
import { DEMO_WORKSPACE } from "../../lib/demo";

/** Shown in the shared demo workspace: what it is, and the way to a workspace of one's own. */
export function DemoCard() {
  const { workspaceSlug } = useAuth();
  if (workspaceSlug !== DEMO_WORKSPACE) return null;

  function startTrial() {
    // Leave the demo with a fresh page load, signed out: signing out in place would first send the protected
    // layout to /login, and the demo's cached data goes away with the old page.
    clearToken();
    window.location.assign("/signup");
  }

  return (
    <div className="mx-3 mb-3 rounded-xl border border-border bg-page p-3">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-heading">
        <PlayCircle className="h-3.5 w-3.5 text-primary" />
        Demo workspace
      </div>
      <p className="mt-1 text-[12px] text-muted">Sample data, shared with other visitors.</p>
      <button
        type="button"
        onClick={startTrial}
        className="mt-2.5 flex h-8 w-full cursor-pointer items-center justify-center rounded-lg bg-primary text-[12.5px] font-semibold text-on-primary transition-colors hover:bg-primary-hover"
      >
        Start your free trial
      </button>
    </div>
  );
}
