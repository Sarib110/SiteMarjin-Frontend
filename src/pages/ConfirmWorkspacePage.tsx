import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { confirmWorkspaceSignup } from "../api/workspaceSignup";
import { PageSpinner } from "../components/ui/Spinner";

export function ConfirmWorkspacePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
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
    <div className="flex h-screen items-center justify-center bg-page">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        {status === "loading" && <PageSpinner />}

        {status === "success" && (
          <>
            <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-success" />
            <h1 className="mb-1 text-base font-semibold text-heading">Workspace activated</h1>
            <p className="mb-6 text-sm text-body">Your workspace is ready. Sign in to get started.</p>
            <Link to={`/login?workspace=${slug}`} className="text-sm text-primary hover:underline">
              Go to sign in
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="mx-auto mb-4 h-10 w-10 text-danger" />
            <h1 className="mb-1 text-base font-semibold text-heading">Confirmation failed</h1>
            <p className="mb-6 text-sm text-body">{error}</p>
            <Link to="/signup" className="text-sm text-primary hover:underline">
              Try signing up again
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
