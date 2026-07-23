import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Building2, Lock, LogIn, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthField } from "../components/auth/AuthField";
import { Button } from "../components/ui/Button";
import { PageSpinner } from "../components/ui/Spinner";
import { getApexOrigin, getWorkspaceSlugFromHost, workspaceOrigin } from "../lib/workspaceHost";

export function LoginPage() {
  const { signIn, user, loading } = useAuth();
  const navigate = useNavigate();
  const hostSlug = getWorkspaceSlugFromHost();
  const [workspace, setWorkspace] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (hostSlug && loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-page">
        <PageSpinner />
      </div>
    );
  }

  if (hostSlug && user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (!hostSlug) {
        const slug = workspace.trim().toLowerCase();
        if (!slug) throw new Error("Enter your workspace name");
        window.location.assign(`${workspaceOrigin(slug)}/login`);
        return;
      }
      await signIn(hostSlug, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title={hostSlug ? "Sign in" : "Open your workspace"}
      subtitle={
        hostSlug
          ? `Continue to ${hostSlug}`
          : "Enter your workspace name to go to its sign-in page."
      }
      footer={
        <>
          Don&apos;t have a workspace?{" "}
          <a href={`${getApexOrigin()}/signup`} className="font-semibold text-primary hover:underline">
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

      {hostSlug ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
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
          <Button type="submit" disabled={submitting} className="mt-2 w-full justify-center rounded-xl py-2.5">
            <LogIn className="h-4 w-4" />
            {submitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <AuthField
            label="Workspace"
            icon={Building2}
            placeholder="acme"
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            autoComplete="organization"
            required
          />
          <Button type="submit" disabled={submitting} className="mt-2 w-full justify-center rounded-xl py-2.5">
            Continue
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
