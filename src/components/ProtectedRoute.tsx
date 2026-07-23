import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageSpinner } from "./ui/Spinner";
import { getWorkspaceSlugFromHost } from "../lib/workspaceHost";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const hostSlug = getWorkspaceSlugFromHost();

  if (!hostSlug) return <Navigate to="/login" replace />;
  if (loading && !user) return <PageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
