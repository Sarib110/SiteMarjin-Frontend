import type { ReactNode } from "react";
import {
  BarChart3,
  CheckCircle2,
  Database,
  FileCheck2,
  Layers,
  Moon,
  ShieldCheck,
  Sun,
  TrendingUp,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function SiteMarginMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 17V7l5 5 5-5v10M18 7v10"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const COST_PACKAGES = [
  { code: "03-100", name: "Structural Concrete", pct: 84, actual: 68, color: "bg-emerald-400", delay: "120ms" },
  { code: "05-200", name: "Steel Fabrication", pct: 96, actual: 78, color: "bg-[#a4e638]", delay: "260ms" },
  { code: "23-400", name: "Mechanical & HVAC", pct: 72, actual: 54, color: "bg-sky-400", delay: "400ms" },
];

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
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex min-h-screen bg-page text-body">
      {/* Left Architectural Cost-Control Stage */}
      <aside className="relative hidden w-[52%] overflow-hidden border-r border-white/[0.08] bg-[#080A0F] text-[#F4F6F9] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        {/* Blueprint grid + ambient architectural lighting */}
        <div className="auth-blueprint-grid pointer-events-none absolute inset-0" />
        <div
          className="auth-glow-drift pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(164,230,56,0.18) 0%, transparent 70%)" }}
        />
        <div
          className="auth-glow-drift pointer-events-none absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full blur-[130px]"
          style={{
            background: "radial-gradient(circle, rgba(56,189,248,0.16) 0%, transparent 70%)",
            animationDelay: "-5s",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(circle at 50% 45%, transparent 25%, rgba(8,10,15,0.82) 100%)",
          }}
        />

        {/* Brand Lockup */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#a4e638]/35 bg-[#a4e638]/12 text-[#a4e638] shadow-[0_0_24px_rgba(164,230,56,0.15)]">
              <SiteMarginMark className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-semibold tracking-tight text-white leading-none">
                SiteMargin
              </span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-[#7c8596]">
                Project Cost Control
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10.5px] text-[#b5bcc8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a4e638] animate-pulse" />
            3-WAY ENGINE LIVE
          </span>
        </div>

        {/* Center Hero Copy + Animated Live Cost Telemetry Preview */}
        <div className="relative z-10 my-auto py-8">
          <div className="mb-8 max-w-lg">
            <h2 className="text-[32px] xl:text-[36px] font-semibold leading-[1.12] tracking-[-0.025em] text-white">
              Protect project margins{" "}
              <span className="text-[#a4e638]">before invoices land.</span>
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#9aa3b2]">
              Real-time 3-way cost visibility across WBS budgets, commitments, change orders, monthly accruals, and EAC forecasting.
            </p>
          </div>

          {/* Animated Floating Cost Control Preview Card */}
          <div className="relative max-w-[520px]">
            <div className="auth-float rounded-2xl border border-white/12 bg-[#11151D]/90 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl">
              {/* Card Header */}
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="font-mono text-xs font-medium text-white">PRJ-101 · Commercial Tower</span>
                </div>
                <span className="rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                  MCR · LIVE CVR
                </span>
              </div>

              {/* 3 Executive Metric Chips */}
              <div className="mb-5 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#7c8596]">
                    <Layers className="h-3 w-3 text-sky-400" />
                    Budget
                  </div>
                  <div className="mt-1.5 font-mono text-base font-semibold tabular-nums text-white">$14.80M</div>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#7c8596]">
                    <FileCheck2 className="h-3 w-3 text-[#a4e638]" />
                    Committed
                  </div>
                  <div className="mt-1.5 font-mono text-base font-semibold tabular-nums text-white">$11.42M</div>
                </div>
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-emerald-300/80">
                    <TrendingUp className="h-3 w-3 text-emerald-400" />
                    Margin
                  </div>
                  <div className="mt-1.5 font-mono text-base font-semibold tabular-nums text-emerald-300">+21.6%</div>
                </div>
              </div>

              {/* Animated Cost Code Utilization Bars */}
              <div className="space-y-3">
                {COST_PACKAGES.map((pkg) => (
                  <div key={pkg.code} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[#cbd2df]">
                        <span className="font-mono text-[11px] text-[#7c8596]">{pkg.code}</span>
                        {pkg.name}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#9aa3b2]">
                        {pkg.pct}% committed
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="relative h-full rounded-full bg-white/15 auth-bar-grow"
                        style={{ width: `${pkg.pct}%`, animationDelay: pkg.delay }}
                      >
                        <div
                          className={`h-full rounded-full ${pkg.color} auth-bar-grow`}
                          style={{
                            width: `${Math.round((pkg.actual / pkg.pct) * 100)}%`,
                            animationDelay: pkg.delay,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Secondary Floating Audit Pill */}
            <div className="auth-float-alt -mt-3 ml-auto mr-3 flex w-fit items-center gap-2.5 rounded-xl border border-white/12 bg-[#161B26]/95 px-3.5 py-2 shadow-xl backdrop-blur-md">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a4e638]" />
              <span className="font-mono text-[11px] text-[#d5dce6]">
                CO-101-01 Approved · Zero-Sum Audit Synced
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Enterprise Trust Pillars */}
        <div className="relative z-10 flex flex-col gap-4 border-t border-white/[0.08] pt-6">
          <div className="grid grid-cols-3 gap-3 text-[11.5px] text-[#9aa3b2]">
            <div className="flex items-center gap-2">
              <Database className="h-3.5 w-3.5 shrink-0 text-[#a4e638]" />
              <span>Isolated Tenant DB</span>
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span>EAC &amp; MCR Snapshots</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>Granular RBAC</span>
            </div>
          </div>
          <p className="font-mono text-[11px] text-[#646d7e]">
            © {new Date().getFullYear()} SiteMargin · Engineered by NSM Labs
          </p>
        </div>
      </aside>

      {/* Right Clean Auth Form Panel */}
      <main className="relative flex flex-1 flex-col items-center justify-center bg-page px-5 py-10 sm:px-10">
        {/* Theme Toggle Top-Right */}
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-border-hover hover:text-heading"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="auth-card-enter w-full max-w-[420px]">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/35 bg-primary-subtle text-primary">
              <SiteMarginMark className="h-4 w-4" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-heading">SiteMargin</span>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-7 shadow-md sm:p-8">
            <div className="mb-7">
              <h1 className="text-2xl font-semibold tracking-tight text-heading">{title}</h1>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{subtitle}</p>
            </div>
            <div>{children}</div>
          </div>

          {footer && <div className="mt-6 text-center text-[13px] text-muted">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
