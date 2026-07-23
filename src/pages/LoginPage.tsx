import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { getApexOrigin, getWorkspaceSlugFromHost, workspaceOrigin } from "../lib/workspaceHost";

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const hostSlug = getWorkspaceSlugFromHost();
  const [workspace, setWorkspace] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
    <div className="flex h-screen items-center justify-center bg-page">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <Building2 className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold text-heading">SiteMargin</span>
        </div>

        {hostSlug ? (
          <>
            <h1 className="mb-1 text-base font-semibold text-heading">Sign in</h1>
            <p className="mb-6 text-sm text-body">
              Workspace <span className="font-medium text-heading">{hostSlug}</span>
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              {error && <p className="text-sm text-danger">{error}</p>}
              <Button type="submit" disabled={submitting} className="justify-center">
                Sign in
              </Button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mb-1 text-base font-semibold text-heading">Open your workspace</h1>
            <p className="mb-6 text-sm text-body">Enter the workspace name to continue to its sign-in page.</p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Workspace"
                placeholder="acme"
                value={workspace}
                onChange={(e) => setWorkspace(e.target.value)}
                required
              />
              {error && <p className="text-sm text-danger">{error}</p>}
              <Button type="submit" disabled={submitting} className="justify-center">
                Continue
              </Button>
            </form>
          </>
        )}

        <a href={`${getApexOrigin()}/signup`} className="mt-4 block w-full text-center text-xs text-muted hover:text-primary">
          Don't have a workspace? Create one
        </a>
      </div>
    </div>
  );
}
