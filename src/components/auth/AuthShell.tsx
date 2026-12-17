import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { SiteMarginLogo } from "../BrandLogo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0B0F12] text-[#F4F6F9]">
      {/* Slim Top Navigation Bar */}
      <header className="relative z-10 flex h-12 shrink-0 items-center justify-between border-b border-white/[0.06] px-6 lg:px-10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white">
            <SiteMarginLogo className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">SiteMargin</span>
          <span className="ml-1 hidden h-1.5 w-1.5 rounded-full bg-[#A4E638] animate-pulse sm:inline-block" />
        </div>

        <a
          href="https://nsmlabs.tech"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-[#7c8596] transition-colors hover:text-white"
        >
          nsmlabs.tech ↗
        </a>
      </header>

      {/* Main Seamless Studio Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 items-center px-6 py-4 lg:px-10">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Seamless Floating 3D Isometric Diorama (zero edge seam) */}
          <div className="relative hidden items-center justify-center lg:col-span-7 lg:flex">
            <div className="auth-float relative w-full max-w-[500px]">
              <img
                src="/images/sitemargin-diorama.jpg"
                alt="SiteMargin 3D Isometric Construction Diorama"
                className="h-auto w-full select-none object-contain mix-blend-lighten"
                style={{
                  WebkitMaskImage:
                    "radial-gradient(closest-side at 50% 50%, black 58%, transparent 98%)",
                  maskImage:
                    "radial-gradient(closest-side at 50% 50%, black 58%, transparent 98%)",
                }}
              />

              {/* Crisp Elbow Callout 1 — Left */}
              <div className="pointer-events-none absolute -left-2 top-[43%] flex items-center gap-2">
                <div className="text-right leading-tight">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#9aa3b2]">
                    STRUCTURAL ENVELOPE
                  </div>
                  <div className="mt-0.5 font-mono text-[10.5px] text-white/85">3-Way Budget Sync</div>
                </div>
                <svg width="38" height="16" viewBox="0 0 38 16" fill="none" className="shrink-0">
                  <path d="M0 3 H22 L34 12" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                  <circle cx="34" cy="12" r="3.2" fill="#A4E638" />
                </svg>
              </div>

              {/* Crisp Elbow Callout 2 — Right */}
              <div className="pointer-events-none absolute -right-2 top-[51%] flex items-center gap-2">
                <svg width="38" height="16" viewBox="0 0 38 16" fill="none" className="shrink-0">
                  <path d="M38 3 H16 L4 12" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                  <circle cx="4" cy="12" r="3.2" fill="#A4E638" />
                </svg>
                <div className="leading-tight">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#9aa3b2]">
                    EST. MARGIN
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] font-semibold text-[#A4E638]">+21.6%</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Compact, Jewel-Like Slate Glass Sign-In Card */}
          <div className="auth-card-enter mx-auto w-full max-w-[368px] lg:col-span-5 lg:ml-auto lg:mr-0">
            <div className="rounded-2xl border border-white/[0.09] bg-[#141921]/92 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop-blur-xl">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-white">{title}</h1>
                  <p className="mt-1 text-xs text-[#8a94a6]">{subtitle}</p>
                </div>
                <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#9aa3b2]">
                  Enterprise
                </span>
              </div>

              {children}

              {footer && (
                <div className="mt-4 border-t border-white/[0.07] pt-3.5 text-center text-xs text-[#8a94a6]">
                  {footer}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Compact Enterprise Footer */}
      <footer className="relative z-10 flex min-h-10 shrink-0 flex-wrap items-center justify-center gap-x-4 gap-y-1 px-6 py-2 text-[11px] text-[#646d7e]">
        <span>© {new Date().getFullYear()} SiteMargin · NSM Labs</span>
        <nav aria-label="Legal" className="flex items-center gap-3">
          {[
            ["/pricing", "Pricing"],
            ["/terms", "Terms"],
            ["/privacy", "Privacy"],
            ["/refunds", "Refunds"],
          ].map(([to, label]) => (
            <Link key={to} to={to} className="transition-colors hover:text-white">
              {label}
            </Link>
          ))}
        </nav>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#8a94a6]">
          <ShieldCheck className="h-3 w-3 text-[#A4E638]" />
          DB-per-Tenant Isolated
        </span>
      </footer>
    </div>
  );
}
