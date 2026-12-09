import type { ReactNode } from "react";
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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#0B0F12] text-[#F4F6F9]">
      {/* Subtle ambient lime-emerald & steel studio rim glow */}
      <div
        aria-hidden="true"
        className="auth-glow-drift pointer-events-none absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full blur-[150px]"
        style={{ background: "radial-gradient(circle, rgba(164,230,56,0.12) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="auth-glow-drift pointer-events-none absolute -bottom-24 right-1/4 h-[420px] w-[420px] rounded-full blur-[140px]"
        style={{
          background: "radial-gradient(circle, rgba(81,141,210,0.12) 0%, transparent 70%)",
          animationDelay: "-6s",
        }}
      />

      {/* Minimal Top Navigation Bar */}
      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] px-6 lg:px-12">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-white">
            <SiteMarginLogo className="h-5 w-5" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white">SiteMargin</span>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#9aa3b2] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A4E638] animate-pulse" />
            LIVE
          </span>
        </div>

        <a
          href="https://nsmlabs.tech"
          target="_blank"
          rel="noreferrer"
          className="font-mono text-xs text-[#7c8596] transition-colors hover:text-white"
        >
          nsmlabs.tech ↗
        </a>
      </header>

      {/* Main Seamless Studio Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1260px] flex-1 items-center px-6 py-10 lg:px-12">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Floating 3D Isometric Construction Diorama with Pulsing Callout Beacons */}
          <div className="relative hidden items-center justify-center lg:col-span-7 lg:flex">
            <div className="auth-float relative w-full max-w-[590px]">
              <img
                src="/images/sitemargin-diorama.jpg"
                alt="SiteMargin 3D Isometric Construction Cost Control Diorama"
                className="h-auto w-full select-none object-contain"
                style={{
                  WebkitMaskImage: "radial-gradient(circle at center, black 58%, transparent 96%)",
                  maskImage: "radial-gradient(circle at center, black 58%, transparent 96%)",
                }}
              />

              {/* Animated Floating Telemetry Beacon 1 (Left — Structural Envelope) */}
              <div className="pointer-events-none absolute left-[6%] top-[44%] flex items-center gap-2.5">
                <div className="text-right">
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8a94a6]">
                    WBS · STEEL FRAME
                  </div>
                  <div className="font-mono text-xs font-medium text-white/90">3-Way Budget Synced</div>
                </div>
                <div className="h-px w-8 bg-gradient-to-r from-white/15 to-[#A4E638]/80" />
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A4E638] opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#A4E638] shadow-[0_0_12px_#A4E638]" />
                </span>
              </div>

              {/* Animated Floating Telemetry Beacon 2 (Right — Projected Margin) */}
              <div className="pointer-events-none absolute right-[4%] top-[53%] flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A4E638] opacity-60"
                    style={{ animationDelay: "1.2s" }}
                  />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#A4E638] shadow-[0_0_12px_#A4E638]" />
                </span>
                <div className="h-px w-8 bg-gradient-to-l from-white/15 to-[#A4E638]/80" />
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8a94a6]">
                    EST. MARGIN
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#A4E638]">+21.6% Protected</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sleek Dark Glass Sign-In Card */}
          <div className="auth-card-enter mx-auto w-full max-w-[440px] lg:col-span-5 lg:ml-auto lg:mr-0">
            <div className="rounded-2xl border border-white/[0.1] bg-[#131820]/90 p-7 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-9">
              {/* Card Brand Row */}
              <div className="mb-7 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-white">
                    <SiteMarginLogo className="h-5 w-5" />
                  </div>
                  <span className="text-base font-semibold tracking-tight text-white">SiteMargin</span>
                </div>
                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10.5px] text-[#9aa3b2]">
                  Enterprise
                </span>
              </div>

              <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
                <p className="mt-1.5 text-[13.5px] text-[#8a94a6]">{subtitle}</p>
              </div>

              {children}

              {footer && (
                <div className="mt-6 border-t border-white/[0.07] pt-5 text-center text-[13px] text-[#8a94a6]">
                  {footer}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Clean Enterprise Footer */}
      <footer className="relative z-10 flex shrink-0 flex-wrap items-center justify-center gap-4 px-6 py-5 text-[11.5px] text-[#646d7e]">
        <span>© {new Date().getFullYear()} SiteMargin · Engineered by NSM Labs</span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10.5px] text-[#8a94a6]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#A4E638]" />
          DB-per-Tenant Isolated
        </span>
      </footer>
    </div>
  );
}
