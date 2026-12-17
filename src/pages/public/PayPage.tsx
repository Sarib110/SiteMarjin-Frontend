import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { fetchBillingConfig } from "../../api/billing";
import { onCheckoutEvents, preparePaddle } from "../../lib/paddle";
import { CONTACT_EMAIL } from "../../lib/company";

type Stage = "loading" | "open" | "done" | "error";

/** Every product sold through the one Paddle account, since this page takes payments for all of them. */
const PRODUCTS = [
  { name: "SiteMargin", href: "/login" },
  { name: "Mithaq", href: "https://mithaq.nsmlabs.tech/login" },
];

/**
 * Paddle's default payment link, shared by every NSM Labs product: Paddle sends customers here with `?_ptxn=…` to pay
 * or update a card (for example after a failed renewal). Paddle.js opens that checkout by itself once initialised.
 * It carries no product's branding, because the payment may be for any of them.
 */
export function PayPage() {
  const [searchParams] = useSearchParams();
  const hasTransaction = Boolean(searchParams.get("_ptxn"));
  const [stage, setStage] = useState<Stage>(hasTransaction ? "loading" : "error");

  useEffect(() => {
    const previous = document.title;
    document.title = "Secure payment · NSM Labs";
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    if (!hasTransaction) return;
    let cancelled = false;
    onCheckoutEvents({ onCompleted: () => setStage("done") });
    fetchBillingConfig()
      .then(async (config) => {
        if (!config.enabled || !config.client_token) throw new Error("Card payments are not available");
        await preparePaddle(config.client_token, config.environment);
        if (!cancelled) setStage((current) => (current === "loading" ? "open" : current));
      })
      .catch(() => !cancelled && setStage("error"));
    return () => {
      cancelled = true;
      onCheckoutEvents({});
    };
  }, [hasTransaction]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F12] text-[#F4F6F9]">
      <header className="border-b border-white/[0.06]">
        <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between px-6">
          <span className="text-sm font-semibold tracking-tight text-white">NSM Labs</span>
          <span className="flex items-center gap-1.5 text-[12.5px] text-[#9aa3b2]">
            <Lock className="h-3.5 w-3.5" />
            Secure payment
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center">
        <div className="mx-auto flex max-w-[520px] flex-col items-center px-6 py-24 text-center">
          {stage === "done" ? (
            <CheckCircle2 className="h-10 w-10 text-[#A4E638]" />
          ) : stage === "error" ? (
            <ShieldCheck className="h-10 w-10 text-[#7c8596]" />
          ) : (
            <Loader2 className="h-10 w-10 animate-spin text-[#A4E638]" />
          )}
          <h1 className="mt-5 text-[26px] font-semibold tracking-tight text-white">
            {stage === "done" ? "Payment complete" : stage === "error" ? "Nothing to pay here" : "Secure checkout"}
          </h1>
          <p className="mt-3 text-[14.5px] leading-relaxed text-[#9aa3b2]">
            {stage === "done"
              ? "Thank you. Your receipt is on its way by email, and your plan is up to date."
              : stage === "error"
                ? `This link has no payment attached or has expired. Sign in and open Plan & billing, or email ${CONTACT_EMAIL}.`
                : "Your checkout opens in a moment. Payments are processed securely by Paddle, our Merchant of Record."}
          </p>
          {stage !== "loading" && stage !== "open" && (
            <div className="mt-8 flex flex-wrap justify-center gap-2.5">
              {PRODUCTS.map((product) => (
                <a
                  key={product.name}
                  href={product.href}
                  className="flex h-10 items-center rounded-xl border border-white/[0.12] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-white/[0.06]"
                >
                  Go to {product.name}
                </a>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto max-w-[1160px] px-6 py-5 text-center text-[12px] leading-relaxed text-[#7c8596]">
          Our order process is conducted by our online reseller Paddle.com, the Merchant of Record for all our orders.
          Questions about a payment: {CONTACT_EMAIL}
        </div>
      </footer>
    </div>
  );
}
