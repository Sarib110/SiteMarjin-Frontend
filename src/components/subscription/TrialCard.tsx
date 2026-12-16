import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useSubscription } from "../../hooks/useSubscription";

/** A small sidebar reminder of how long the free trial runs, with the way to a plan. */
export function TrialCard() {
  const { subscription, trialDaysLeft } = useSubscription();
  if (!subscription?.trial_ends_at || trialDaysLeft === null) return null;
  const urgent = trialDaysLeft <= 3;
  return (
    <div className="mx-3 mb-3 rounded-xl border border-border bg-page p-3">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-heading">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        Free trial
      </div>
      <p className={urgent ? "mt-1 text-[12px] font-medium text-warning" : "mt-1 text-[12px] text-muted"}>
        {trialDaysLeft === 0 ? "Ends today" : trialDaysLeft === 1 ? "1 day left" : `${trialDaysLeft} days left`}
      </p>
      <Link
        to="/plan"
        className="mt-2.5 flex h-8 items-center justify-center rounded-lg bg-primary text-[12.5px] font-semibold text-on-primary transition-colors hover:bg-primary-hover"
      >
        Choose a plan
      </Link>
    </div>
  );
}
