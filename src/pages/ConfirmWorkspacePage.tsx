import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { XCircle } from "lucide-react";
import { PageSpinner } from "../components/ui/Spinner";
import { confirmWorkspaceSignup } from "../api/workspaceSignup";
import { useAuth } from "../context/AuthContext";

export function ConfirmWorkspacePage() {
  const token = new URLSearchParams(window.location.search).get("token") ?? "";
  const { signInWithToken } = useAuth();
  const navigate = useNavigate();
  const started = useRef(false);
  const [status, setStatus] = useState<"loading" | "error">(token ? "loading" : "error");
  const [error, setError] = useState(token ? "" : "This confirmation link is missing its token");

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    confirmWorkspaceSignup(token)
      .then((result) => signInWithToken(result.slug, result.access_token))
      .then(() => navigate("/", { replace: true }))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Something went wrong");
        setStatus("error");
      });
  }, [token, signInWithToken, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0F12] px-4 text-[#F4F6F9]">
      <div className="w-full max-w-[400px] rounded-2xl border border-white/10 bg-[#141921] p-8 text-center shadow-2xl">
        {status === "loading" && (
          <>
            <PageSpinner />
            <p className="text-xs text-[#8a94a6]">Setting up your workspace and free trial…</p>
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
