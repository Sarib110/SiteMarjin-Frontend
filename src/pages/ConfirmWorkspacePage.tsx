import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageSpinner } from "../components/ui/Spinner";
import { confirmWorkspaceSignup } from "../api/workspaceSignup";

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
    <div className="flex min-h-screen items-center justify-center bg-[#0B0F12] px-4 text-[#F4F6F9]">
      <div className="w-full max-w-[400px] rounded-2xl border border-white/10 bg-[#141921] p-8 text-center shadow-2xl">
        {status === "loading" && <PageSpinner />}

        {status === "success" && (
          <>
            <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-[#A4E638]" />
            <h1 className="mb-1 text-lg font-semibold text-white">Workspace activated</h1>
            <p className="mb-6 text-xs text-[#8a94a6]">
              Your workspace <span className="font-mono font-semibold text-white">{slug}</span> is ready.
            </p>
            <Link
              to={`/login?workspace=${encodeURIComponent(slug)}`}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#A4E638] px-5 text-xs font-semibold text-[#0B0F12] transition-colors hover:bg-[#b5f052]"
            >
              Go to sign in →
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="mx-auto mb-4 h-10 w-10 text-[#f87171]" />
            <h1 className="mb-1 text-lg font-semibold text-white">Confirmation failed</h1>
            <p className="mb-6 text-xs text-[#8a94a6]">{error}</p>
            <Link to="/signup" className="text-xs font-medium text-[#A4E638] hover:underline">
              Try signing up again
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
