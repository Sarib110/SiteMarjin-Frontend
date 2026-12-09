import type { ReactNode } from "react";
import { Moon, Sun, TrendingUp } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { SiteMarginLogo } from "../BrandLogo";

const CHART_BARS = [
  { h: 42, delay: "80ms" },
  { h: 58, delay: "150ms" },
  { h: 50, delay: "220ms" },
  { h: 72, delay: "290ms" },
  { h: 66, delay: "360ms" },
  { h: 86, delay: "430ms" },
  { h: 94, delay: "500ms" },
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
      {/* Left Minimalist Architectural Visual Stage */}
      <aside className="relative hidden w-[50%] overflow-hidden border-r border-white/[0.08] bg-[#080A0F] text-[#F4F6F9] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        <div className="auth-blueprint-grid pointer-events-none absolute inset-0" />
        <div
          className="auth-glow-drift pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(164,230,56,0.16) 0%, transparent 70%)" }}
        />
        <div
          className="auth-glow-drift pointer-events-none absolute -bottom-28 -right-24 h-[440px] w-[440px] rounded-full blur-[130px]"
          style={{
            background: "radial-gradient(circle, rgba(56,189,248,0.14) 0%, transparent 70%)",
            animationDelay: "-5s",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(circle at 50% 45%, transparent 28%, rgba(8,10,15,0.85) 100%)",
          }}
        />

        {/* Brand Lockup */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-white shadow-lg">
            <SiteMarginLogo className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">SiteMargin</span>
        </div>

        {/* Center Minimal Headline + Visual Telemetry Graphic */}
        <div className="relative z-10 my-auto flex flex-col gap-9">
          <h2 className="max-w-md text-[34px] xl:text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
            Control cost.
            <br />
            <span className="text-[#a4e638]">Protect every margin.</span>
          </h2>

          {/* Visual-First Floating Telemetry Card (minimal text) */}
          <div className="auth-float max-w-[440px] rounded-2xl border border-white/10 bg-[#11151D]/85 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#a4e638] animate-pulse" />
                <span className="font-mono text-xs text-[#9aa3b2]">3-WAY MARGIN</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                <TrendingUp className="h-3.5 w-3.5" />
                +21.6%
              </span>
            </div>

            {/* Animated Architectural Bar Chart */}
            <div className="mb-6 flex h-32 items-end gap-3 px-1">
              {CHART_BARS.map((bar, idx) => (
                <div key={idx} className="flex h-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg transition-all"
                    style={{
                      height: `${bar.h}%`,
                      background:
                        idx >= 5
                          ? "linear-gradient(180deg, #a4e638 0%, rgba(164,230,56,0.22) 100%)"
                          : "linear-gradient(180deg, rgba(148,163,184,0.45) 0%, rgba(148,163,184,0.08) 100%)",
                      animation: `auth-card-enter 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${bar.delay} both`,
                    }}
                  />
                </div>
              ))}
            </div>

            {/* 3 Minimal Metric Figures */}
            <div className="grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#6e7788]">Budget</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">$14.8M</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#6e7788]">Committed</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">$11.4M</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#6e7788]">Actual</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#a4e638]">$8.9M</div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Minimal Footer */}
        <p className="relative z-10 font-mono text-[11px] text-[#646d7e]">
          © {new Date().getFullYear()} SiteMargin · NSM Labs
        </p>
      </aside>

      {/* Right Clean Auth Form Panel */}
      <main className="relative flex flex-1 flex-col items-center justify-center bg-page px-5 py-10 sm:px-10">
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-border-hover hover:text-heading"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="auth-card-enter w-full max-w-[410px]">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-heading">
              <SiteMarginLogo className="h-5 w-5" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-heading">SiteMargin</span>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-7 shadow-md sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-heading">{title}</h1>
              <p className="mt-1 text-[13.5px] text-muted">{subtitle}</p>
            </div>
            <div>{children}</div>
          </div>

          {footer && <div className="mt-6 text-center text-[13px] text-muted">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
