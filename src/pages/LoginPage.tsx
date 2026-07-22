import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { setWorkspaceSlug } from "../api/session";
import { createUser } from "../api/users";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [workspace, setWorkspace] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "register") {
        setWorkspaceSlug(workspace);
        await createUser(email, fullName, password);
      }
      await signIn(workspace, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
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

        <h1 className="mb-1 text-base font-semibold text-heading">
          {mode === "login" ? "Sign in to your workspace" : "Create your admin account"}
        </h1>
        <p className="mb-6 text-sm text-body">
          {mode === "login" ? "Enter your workspace and credentials." : "This becomes the workspace's first administrator."}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Workspace" placeholder="acme" value={workspace} onChange={(e) => setWorkspace(e.target.value)} required />
          {mode === "register" && (
            <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          )}
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          {error && <p className="text-sm text-danger">{error}</p>}

          <Button type="submit" disabled={submitting} className="justify-center">
            {mode === "login" ? "Sign in" : "Create account & sign in"}
          </Button>
        </form>

        <button
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 w-full cursor-pointer text-center text-xs text-muted hover:text-primary"
        >
          {mode === "login" ? "First time here? Create the admin account" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
