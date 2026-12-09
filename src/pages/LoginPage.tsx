import { useState, type FormEvent } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, Building2, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthField } from "../components/auth/AuthField";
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

  return (
    <AuthShell
      title="Welcome back"
      subtitle={
        hostSlug
          ? `Sign in to continue to ${hostSlug}.`
          : "Enter your workspace credentials to access live project cost controls."
      }
      footer={
        <>
          Need a dedicated workspace?{" "}
          <a href="/signup" className="font-semibold text-primary transition-opacity hover:opacity-80">
            Create one
          </a>
        </>
      }
    >
      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-subtle px-3.5 py-2.5 text-xs text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {!hostSlug && (
          <AuthField
            label="Workspace"
            icon={Building2}
            placeholder="e.g. apex"
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            autoComplete="organization"
            required
          />
        )}
        <AuthField
          label="Work email"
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

        <button
          type="submit"
          disabled={submitting}
          className="group mt-2 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-on-primary shadow-sm transition-all duration-150 hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign in to workspace</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
