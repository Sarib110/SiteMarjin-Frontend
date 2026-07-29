import { useEffect, useState, type FormEvent } from "react";
import { Building2, Lock, Mail, MailCheck, User } from "lucide-react";
import { requestWorkspaceSignup } from "../api/workspaceSignup";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthField } from "../components/auth/AuthField";
import { Button } from "../components/ui/Button";
import { getApexOrigin, getWorkspaceSlugFromHost } from "../lib/workspaceHost";

export function SignupPage() {
  const hostSlug = getWorkspaceSlugFromHost();
  const [companyName, setCompanyName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [createdSlug, setCreatedSlug] = useState("");

  useEffect(() => {
    if (hostSlug) window.location.replace(`${getApexOrigin()}/signup`);
  }, [hostSlug]);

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

  if (hostSlug) return null;

  if (sentTo) {
    return (
      <AuthShell
        title="Check your email"
        subtitle="We've sent a confirmation link to activate your workspace."
        footer={
          <a href={`${getApexOrigin()}/login`} className="font-semibold text-primary hover:underline">
            Back to sign in
          </a>
        }
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-subtle text-primary">
            <MailCheck className="h-6 w-6" />
          </div>
          <p className="text-sm text-body">
            Sent to <span className="font-medium text-heading">{sentTo}</span>. After you confirm, sign in at{" "}
            <span className="font-medium text-heading">
              {createdSlug}.localhost:{window.location.port || "5173"}
            </span>
            .
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your workspace"
      subtitle="Any company name works, as long as no one else is using it."
      footer={
        <>
          Already have a workspace?{" "}
          <a href={`${getApexOrigin()}/login`} className="font-semibold text-primary hover:underline">
            Sign in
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
        <AuthField
          label="Company name"
          icon={Building2}
          placeholder="Acme Builders"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          autoComplete="organization"
          required
        />
        <AuthField
          label="Your full name"
          icon={User}
          placeholder="Ada Admin"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          autoComplete="name"
          required
        />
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
          placeholder="Choose a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <Button type="submit" disabled={submitting} fullWidth className="mt-2 justify-center rounded-xl py-2.5">
          {submitting ? "Creating..." : "Create workspace"}
        </Button>
      </form>
    </AuthShell>
  );
}
