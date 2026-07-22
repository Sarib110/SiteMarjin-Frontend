import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { fetchCurrentUser, login as loginRequest, type CurrentUser } from "../api/auth";
import { clearSession, getToken, getWorkspaceSlug, setToken, setWorkspaceSlug } from "../api/session";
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [workspaceSlug, setWorkspaceSlugState] = useState<string | null>(getWorkspaceSlug());
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  const mounted = useRef(true);

  useEffect(() => {
    if (!getToken()) return;
    fetchCurrentUser()
      .then((current) => mounted.current && setUser(current))
      .catch(() => mounted.current && (clearSession(), setUser(null)))
      .finally(() => mounted.current && setLoading(false));
    return () => {
      mounted.current = false;
    };
  }, []);

  const signIn = useCallback(async (slug: string, email: string, password: string) => {
    setWorkspaceSlug(slug);
    setWorkspaceSlugState(slug);
    const { access_token } = await loginRequest(email, password);
    setToken(access_token);
    setUser(await fetchCurrentUser());
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setWorkspaceSlugState(null);
    setUser(null);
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
