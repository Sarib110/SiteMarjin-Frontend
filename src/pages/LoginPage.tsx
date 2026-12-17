import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, Building2, Loader2, Lock, Mail, PlayCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthField } from "../components/auth/AuthField";
import { PageSpinner } from "../components/ui/Spinner";
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_WORKSPACE } from "../lib/demo";
import { getWorkspaceSlugFromHost } from "../lib/workspaceHost";

export function LoginPage() {
  const { signIn, user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const hostSlug = getWorkspaceSlugFromHost();
  // The demo lives on the main address; a company's own address only signs in to that company.
  const demoAvailable = !hostSlug;
  // "Explore the demo" links (/login?demo=1) open this page with the demo account filled in.
  const demoLink = demoAvailable && searchParams.get("demo") === "1";

  const [workspace, setWorkspace] = useState(
    hostSlug ?? searchParams.get("workspace") ?? (demoLink ? DEMO_WORKSPACE : ""),
  );
  const [email, setEmail] = useState(demoLink ? DEMO_EMAIL : "");
  const [password, setPassword] = useState(demoLink ? DEMO_PASSWORD : "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const demoFilledIn = workspace === DEMO_WORKSPACE && email === DEMO_EMAIL && password === DEMO_PASSWORD;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0B0F12]">
        <PageSpinner />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  function fillDemoAccount() {
    setWorkspace(DEMO_WORKSPACE);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError("");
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
      title="Sign in"
      subtitle={
        hostSlug
          ? `Continue to ${hostSlug}`
          : "Access your EPC cost control & project margins."
      }
      footer={
        <>
          Don&apos;t have a workspace?{" "}
          <Link to="/signup" className="font-medium text-white underline-offset-4 hover:underline">
            Create one
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#f87171]/30 bg-[#f87171]/10 px-3.5 py-2.5 text-xs text-[#fca5a5]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {!error && demoFilledIn && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#A4E638]/25 bg-[#A4E638]/[0.08] px-3.5 py-2.5 text-xs text-[#d6f5a3]">
          <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A4E638]" />
          <span>The demo account is filled in. Sign in to explore sample projects and costs.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
        {!hostSlug && (
          <AuthField
            label="Workspace"
            icon={Building2}
            placeholder="your-company"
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
          placeholder="name@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <AuthField
          label="Password"
          icon={Lock}
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="group mt-1 flex h-10 w-full cursor-pointer items-center justify-between rounded-xl bg-[#A4E638] px-4 text-[13.5px] font-semibold text-[#0B0F12] shadow-[0_6px_20px_rgba(164,230,56,0.2)] transition-all duration-150 hover:bg-[#b5f052] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <span className="mx-auto inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </span>
          ) : (
            <>
              <span>Sign in to Workspace</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      {demoAvailable && !demoFilledIn && (
        <>
          <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.08em] text-[#646d7e]">
            <span className="h-px flex-1 bg-white/[0.07]" />
            or
            <span className="h-px flex-1 bg-white/[0.07]" />
          </div>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] text-[13.5px] font-medium text-white transition-colors duration-150 hover:bg-white/[0.07]"
          >
            <PlayCircle className="h-4 w-4 text-[#A4E638]" />
            Use the demo account
          </button>
          <p className="mt-2 text-center text-[11.5px] text-[#646d7e]">Sample projects and costs, no sign-up needed.</p>
        </>
      )}
    </AuthShell>
  );
}
