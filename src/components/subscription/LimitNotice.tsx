import { Link } from "react-router-dom";
import { Info } from "lucide-react";

/** A one-line note under a page header saying why adding is unavailable, with a way to a bigger plan. */
export function LimitNotice({ children }: { children: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-warning/30 bg-warning-subtle px-4 py-2.5 text-[13px] text-heading">
      <Info className="h-4 w-4 shrink-0 text-warning" />
      <span>{children}</span>
      <Link to="/plan" className="font-semibold text-heading underline underline-offset-4 hover:no-underline">
        See plans
      </Link>
    </div>
  );
}
