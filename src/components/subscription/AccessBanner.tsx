import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { useSubscription } from "../../hooks/useSubscription";

/** Tells everyone in a read-only workspace why nothing can be changed, and where to fix it. */
export function AccessBanner() {
  const { subscription, readOnly } = useSubscription();
  if (!subscription || !readOnly) return null;
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-danger/25 bg-danger-subtle px-6 py-2.5 text-center text-[13px] text-heading"
    >
      <Lock className="h-4 w-4 shrink-0 text-danger" />
      <span>{subscription.message}</span>
      {subscription.access !== "paused" && (
        <Link to="/plan" className="font-semibold underline underline-offset-4 hover:no-underline">
          Choose a plan
        </Link>
      )}
    </div>
  );
}
