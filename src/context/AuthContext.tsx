import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchCurrentUser, login as loginRequest, type CurrentUser } from "../api/auth";
import { clearSession, getToken, getWorkspaceSlug, setToken, setWorkspaceSlug } from "../api/session";
import { getWorkspaceSlugFromHost } from "../lib/workspaceHost";
import type { Permission } from "../types/api";

interface AuthContextValue {
  user: CurrentUser | null;
  workspaceSlug: string | null;
  loading: boolean;
  signIn: (workspaceSlug: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
  hasPermission: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveWorkspaceSlug(): string | null {
  return getWorkspaceSlugFromHost() ?? getWorkspaceSlug();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [workspaceSlug, setWorkspaceSlugState] = useState<string | null>(() => resolveWorkspaceSlug());
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  useEffect(() => {
    const hostSlug = getWorkspaceSlugFromHost();
    if (hostSlug) setWorkspaceSlug(hostSlug);
    let cancelled = false;
    if (!getToken()) return;
    fetchCurrentUser()
      .then((current) => {
        if (!cancelled) setUser(current);
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
          setUser(null);
          if (hostSlug) setWorkspaceSlug(hostSlug);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (slug: string, email: string, password: string) => {
    setWorkspaceSlug(slug);
    setWorkspaceSlugState(slug);
    const { access_token } = await loginRequest(email, password);
    setToken(access_token);
    const current = await fetchCurrentUser();
    setUser(current);
    setLoading(false);
  }, []);

  const signOut = useCallback(() => {
    const hostSlug = getWorkspaceSlugFromHost();
    clearSession();
    if (hostSlug) setWorkspaceSlug(hostSlug);
    setWorkspaceSlugState(hostSlug);
    setUser(null);
    setLoading(false);
  }, []);

  const hasPermission = useCallback(
    (permission: Permission) => Boolean(user?.permissions.includes(permission)),
    [user],
  );

  return (
    <AuthContext.Provider value={{ user, workspaceSlug, loading, signIn, signOut, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
