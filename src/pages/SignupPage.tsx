import { useEffect, useState, type FormEvent } from "react";
import { Building2, MailCheck } from "lucide-react";
import { requestWorkspaceSignup } from "../api/workspaceSignup";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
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
      <div className="flex h-screen items-center justify-center bg-page">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <MailCheck className="mx-auto mb-4 h-10 w-10 text-primary" />
          <h1 className="mb-1 text-base font-semibold text-heading">Check your email</h1>
          <p className="mb-6 text-sm text-body">
            We sent a confirmation link to <span className="font-medium text-heading">{sentTo}</span>. After you
            confirm, sign in at{" "}
            <span className="font-medium text-heading">
              {createdSlug}.localhost:{window.location.port || "5173"}
            </span>
            .
          </p>
          <a href={`${getApexOrigin()}/login`} className="text-sm text-primary hover:underline">
            Back to sign in
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen items-center justify-center bg-page">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <Building2 className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold text-heading">SiteMargin</span>
        </div>

        <h1 className="mb-1 text-base font-semibold text-heading">Create your workspace</h1>
        <p className="mb-6 text-sm text-body">Any company name works, as long as no one else is using it.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Company name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
          <Input label="Your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          {error && <p className="text-sm text-danger">{error}</p>}

          <Button type="submit" disabled={submitting} className="justify-center">
            Create workspace
          </Button>
        </form>

        <a href={`${getApexOrigin()}/login`} className="mt-4 block w-full text-center text-xs text-muted hover:text-primary">
          Already have a workspace? Sign in
        </a>
      </div>
    </div>
  );
}
