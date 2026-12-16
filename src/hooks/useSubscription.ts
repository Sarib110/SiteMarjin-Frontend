import { useQuery } from "@tanstack/react-query";
import { fetchSubscription, type Subscription } from "../api/subscription";
import { useAuth } from "../context/AuthContext";

export const SUBSCRIPTION_QUERY_KEY = ["subscription"] as const;

const DAY_MS = 86_400_000;

export interface SubscriptionState {
  subscription: Subscription | undefined;
  /** The trial or paid period ended, or the workspace is paused: data can be read but not changed. */
  readOnly: boolean;
  seatsFull: boolean;
  projectsFull: boolean;
  /** Whole days left in a running trial, or null when not on one. */
  trialDaysLeft: number | null;
}

function isFull(used: number, limit: number | null): boolean {
  return limit !== null && used >= limit;
}

/** Counts the trial's days left when the subscription arrives, so rendering stays pure. */
function withTrialDaysLeft(subscription: Subscription) {
  const end = subscription.plan === "trial" && subscription.access === "open" ? subscription.trial_ends_at : null;
  const trialDaysLeft = end ? Math.max(0, Math.ceil((Date.parse(end) - Date.now()) / DAY_MS)) : null;
  return { subscription, trialDaysLeft };
}

/** The current workspace's trial or plan and its usage, refreshed after every change made in the app. */
export function useSubscription(): SubscriptionState {
  const { user, workspaceSlug } = useAuth();
  const { data } = useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, workspaceSlug, user?.id],
    queryFn: fetchSubscription,
    select: withTrialDaysLeft,
    enabled: Boolean(user && workspaceSlug),
    staleTime: 60_000,
  });
  const subscription = data?.subscription;
  return {
    subscription,
    readOnly: Boolean(subscription && subscription.access !== "open"),
    seatsFull: Boolean(subscription && isFull(subscription.seats_used, subscription.seat_limit)),
    projectsFull: Boolean(subscription && isFull(subscription.open_projects, subscription.project_limit)),
    trialDaysLeft: data?.trialDaysLeft ?? null,
  };
}
