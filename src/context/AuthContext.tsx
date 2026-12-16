import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchCurrentUser, login as loginRequest, type CurrentUser } from "../api/auth";
import { ApiError } from "../api/client";
import { clearToken, getToken, getWorkspaceSlug, setToken, setWorkspaceSlug } from "../api/session";
import { getWorkspaceSlugFromHost } from "../lib/workspaceHost";
import type { Permission } from "../types/api";

interface AuthContextValue {
  user: CurrentUser | null;
  workspaceSlug: string | null;
  loading: boolean;
  signIn: (workspaceSlug: string, email: string, password: string) => Promise<void>;
  signInWithToken: (workspaceSlug: string, accessToken: string) => Promise<void>;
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
    const token = getToken();
    if (!token) return;
    let cancelled = false;
    fetchCurrentUser()
      .then((current) => {
        if (!cancelled) setUser(current);
      })
      .catch((err) => {
        if (cancelled) return;
        const unauthorized = err instanceof ApiError && err.status === 401;
        if (unauthorized) {
          clearToken();
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signInWithToken = useCallback(async (slug: string, accessToken: string) => {
    setWorkspaceSlug(slug);
    setWorkspaceSlugState(slug);
    setToken(accessToken);
    const current = await fetchCurrentUser();
    setUser(current);
    setLoading(false);
  }, []);

  const signIn = useCallback(
    async (slug: string, email: string, password: string) => {
      setWorkspaceSlug(slug);
      setWorkspaceSlugState(slug);
      const { access_token } = await loginRequest(email, password);
      await signInWithToken(slug, access_token);
    },
    [signInWithToken],
  );

  const signOut = useCallback(() => {
    const hostSlug = getWorkspaceSlugFromHost();
    clearToken();
    setWorkspaceSlugState(hostSlug);
    if (hostSlug) setWorkspaceSlug(hostSlug);
    setUser(null);
    setLoading(false);
  }, []);

  const hasPermission = useCallback(
    (permission: Permission) => Boolean(user?.permissions.includes(permission)),
    [user],
  );

  return (
    <AuthContext.Provider value={{ user, workspaceSlug, loading, signIn, signInWithToken, signOut, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
