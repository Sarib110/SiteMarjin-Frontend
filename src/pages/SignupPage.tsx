import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, Building2, Loader2, Lock, Mail, MailCheck, User } from "lucide-react";
import { requestWorkspaceSignup } from "../api/workspaceSignup";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthField } from "../components/auth/AuthField";
import { DEMO_LINK } from "../lib/demo";
import { getWorkspaceSlugFromHost } from "../lib/workspaceHost";

export function SignupPage() {
  const [companyName, setCompanyName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [createdSlug, setCreatedSlug] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await requestWorkspaceSignup(companyName, fullName, email, password);
      setCreatedSlug(result.slug);
      setSentTo(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (sentTo) {
    return (
      <AuthShell
        title="Check your email"
        subtitle="We've sent a link to activate your workspace and start your free trial."
        footer={
          <Link
            to={`/login?workspace=${encodeURIComponent(createdSlug)}`}
            className="font-medium text-white underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
        }
      >
        <div className="py-2 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#A4E638]/30 bg-[#A4E638]/12 text-[#A4E638]">
            <MailCheck className="h-6 w-6" />
          </div>
          <p className="text-xs leading-relaxed text-[#9aa3b2]">
            Sent to <span className="font-medium text-white">{sentTo}</span>. Open the link to go straight into
            workspace <span className="font-mono font-semibold text-[#A4E638]">{createdSlug}</span>.
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Start your free trial"
      subtitle="Your own cost-control workspace, free to try. No card needed; use your company email."
      footer={
        <>
          Already have a workspace?{" "}
          <Link to="/login" className="font-medium text-white underline-offset-4 hover:underline">
            Sign in
          </Link>
          {!getWorkspaceSlugFromHost() && (
            <p className="mt-1.5">
              Just looking?{" "}
              <Link to={DEMO_LINK} className="font-medium text-white underline-offset-4 hover:underline">
                Explore the demo
              </Link>
            </p>
          )}
        </>
      }
    >
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#f87171]/30 bg-[#f87171]/10 px-3.5 py-2.5 text-xs text-[#fca5a5]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
        <AuthField
          label="Company name"
          icon={Building2}
          placeholder="Apex Build Group"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          autoComplete="organization"
          required
        />
        <AuthField
          label="Your full name"
          icon={User}
          placeholder="Alex Morgan"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          autoComplete="name"
          required
        />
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
          placeholder="Choose a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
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
              <span>Creating workspace...</span>
            </span>
          ) : (
            <>
              <span>Start free trial</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
        <p className="text-center text-[11px] leading-relaxed text-[#646d7e]">
          By starting a trial you agree to the{" "}
          <Link to="/terms" className="text-[#9aa3b2] underline-offset-2 hover:text-white hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="text-[#9aa3b2] underline-offset-2 hover:text-white hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthShell>
  );
}
