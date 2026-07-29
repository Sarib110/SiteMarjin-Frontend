import { useEffect, useRef, useState } from "react";
import { PageSpinner } from "../components/ui/Spinner";
import { confirmWorkspaceSignup } from "../api/workspaceSignup";
import { getApexOrigin, workspaceOrigin } from "../lib/workspaceHost";
import { CheckCircle2, XCircle } from "lucide-react";

export function ConfirmWorkspacePage() {
  const token = new URLSearchParams(window.location.search).get("token") ?? "";
  const started = useRef(false);
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [error, setError] = useState(token ? "" : "This confirmation link is missing its token");
  const [slug, setSlug] = useState("");

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    confirmWorkspaceSignup(token)
      .then((result) => {
        setSlug(result.slug);
        setStatus("success");
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Something went wrong");
        setStatus("error");
      });
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-page">
      <div className="w-full max-w-[440px] rounded-2xl border border-border bg-surface p-10 text-center shadow-xl dark:shadow-none">
        {status === "loading" && <PageSpinner />}

        {status === "success" && (
          <>
            <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-success" />
            <h1 className="mb-1 text-base font-semibold text-heading">Workspace activated</h1>
            <p className="mb-6 text-sm text-body">Your workspace is ready. Sign in to get started.</p>
            <a href={`${workspaceOrigin(slug)}/login`} className="text-sm text-primary hover:underline">
              Go to sign in
            </a>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="mx-auto mb-4 h-10 w-10 text-danger" />
            <h1 className="mb-1 text-base font-semibold text-heading">Confirmation failed</h1>
            <p className="mb-6 text-sm text-body">{error}</p>
            <a href={`${getApexOrigin()}/signup`} className="text-sm text-primary hover:underline">
              Try signing up again
            </a>
          </>
        )}
      </div>
    </div>
  );
}
