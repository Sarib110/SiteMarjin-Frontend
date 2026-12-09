import { useState, type FormEvent } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, Lock, Mail, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthField } from "../components/auth/AuthField";
import { Button } from "../components/ui/Button";
import { PageSpinner } from "../components/ui/Spinner";
import { getWorkspaceSlugFromHost } from "../lib/workspaceHost";

const DEMO_WORKSPACE = "demo";
const DEMO_EMAIL = "demo@gmail.com";
const DEMO_PASSWORD = "Demo@123";

export function LoginPage() {
  const { signIn, user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const hostSlug = getWorkspaceSlugFromHost();
  const isDemoPreset = searchParams.get("demo") === "1";

  const [workspace, setWorkspace] = useState(
    hostSlug ?? searchParams.get("workspace") ?? (isDemoPreset ? DEMO_WORKSPACE : ""),
  );
  const [email, setEmail] = useState(isDemoPreset ? DEMO_EMAIL : "");
  const [password, setPassword] = useState(isDemoPreset ? DEMO_PASSWORD : "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-page">
        <PageSpinner />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const slug = (hostSlug ?? workspace).trim().toLowerCase();
      if (!slug) throw new Error("Enter your workspace name");
      if (!email.trim() || !password) throw new Error("Enter your email and password");
      await signIn(slug, email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    if (!hostSlug) setWorkspace(DEMO_WORKSPACE);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError("");
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle={
        hostSlug
          ? `Continue to ${hostSlug}`
          : "Sign in to your workspace or explore the live demo."
      }
      footer={
        <>
          Don&apos;t have a workspace?{" "}
          <a href="/signup" className="font-semibold text-primary hover:underline">
            Create one
          </a>
        </>
      }
    >
      {error && (
        <p className="mb-4 rounded-xl border border-danger/20 bg-danger-subtle px-4 py-2.5 text-center text-xs text-danger">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {!hostSlug && (
          <AuthField
            label="Workspace"
            icon={Building2}
            placeholder="demo"
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            autoComplete="organization"
            required
          />
        )}
        <AuthField
          label="Email address"
          icon={Mail}
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <AuthField
          label="Password"
          icon={Lock}
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        <Button type="submit" disabled={submitting} fullWidth className="mt-2 justify-center rounded-xl py-2.5">
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="mt-5 rounded-xl border border-border bg-surface-subtle/60 p-3.5 text-xs">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Live Demo Account
          </span>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="font-semibold text-primary hover:underline cursor-pointer"
          >
            Auto-fill
          </button>
        </div>
        <div className="grid grid-cols-1 gap-1 font-mono text-[11px] text-ink-muted">
          <div>Workspace: <span className="text-ink">{DEMO_WORKSPACE}</span></div>
          <div>Email: <span className="text-ink">{DEMO_EMAIL}</span></div>
          <div>Password: <span className="text-ink">{DEMO_PASSWORD}</span></div>
        </div>
      </div>
    </AuthShell>
  );
}
