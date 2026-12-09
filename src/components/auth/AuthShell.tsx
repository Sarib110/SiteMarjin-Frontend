import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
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
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex min-h-screen bg-page text-body">
      {/* Left Editorial Architectural Blueprint & Animated Cost Pipeline Stage */}
      <aside className="relative hidden w-[54%] overflow-hidden border-r border-white/[0.08] bg-[#07090D] text-[#F4F6F9] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        {/* Subtle CAD Blueprint Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Ambient Editorial Glows (Steel Blue + Subtle Lime-Emerald) */}
        <div
          aria-hidden="true"
          className="auth-glow-drift pointer-events-none absolute -left-24 top-1/4 h-[420px] w-[420px] rounded-full blur-[130px]"
          style={{ background: "radial-gradient(circle, rgba(81,141,210,0.22) 0%, transparent 70%)" }}
        />
        <div
          aria-hidden="true"
          className="auth-glow-drift pointer-events-none absolute -bottom-24 right-0 h-[440px] w-[440px] rounded-full blur-[140px]"
          style={{
            background: "radial-gradient(circle, rgba(164,230,56,0.14) 0%, transparent 70%)",
            animationDelay: "-6s",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(circle at 50% 48%, transparent 25%, rgba(7,9,13,0.88) 100%)",
          }}
        />

        {/* Top Brand Lockup */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-white shadow-lg">
              <SiteMarginLogo className="h-6 w-6" />
            </div>
            <span className="text-[17px] font-semibold tracking-tight text-white">SiteMargin</span>
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#6d7687]">
            NSM LABS · ENTERPRISE
          </span>
        </div>

        {/* Center Bespoke Animated Architectural Blueprint + 3-Way Cost Flow SVG */}
        <div className="relative z-10 my-auto flex items-center justify-center py-4">
          <svg
            viewBox="0 0 600 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[560px] h-auto select-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="sm-tower-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#518DD2" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#518DD2" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="sm-tower-fill-2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A4E638" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#A4E638" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="sm-beam-blue" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#518DD2" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#7CB8FF" stopOpacity="1" />
                <stop offset="100%" stopColor="#518DD2" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="sm-beam-lime" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#A4E638" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#C4F56B" stopOpacity="1" />
                <stop offset="100%" stopColor="#A4E638" stopOpacity="0.1" />
              </linearGradient>
            </defs>

            {/* Architectural Isometric Construction Wireframe (Top Area) */}
            <g opacity="0.9">
              {/* Horizon datum line & elevation ticks */}
              <line x1="40" y1="215" x2="560" y2="215" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 5" />
              <text x="44" y="207" fill="#5e6778" fontSize="9.5" fontFamily="ui-monospace, monospace">
                DATUM +0.00
              </text>
              <text x="502" y="207" fill="#5e6778" fontSize="9.5" fontFamily="ui-monospace, monospace">
                EL +84.0M
              </text>

              {/* Left Structural Wing */}
              <rect x="128" y="102" width="84" height="113" rx="3" fill="url(#sm-tower-fill)" stroke="rgba(81,141,210,0.42)" strokeWidth="1" />
              <line x1="128" y1="130" x2="212" y2="130" stroke="rgba(81,141,210,0.22)" />
              <line x1="128" y1="158" x2="212" y2="158" stroke="rgba(81,141,210,0.22)" />
              <line x1="128" y1="186" x2="212" y2="186" stroke="rgba(81,141,210,0.22)" />
              <line x1="156" y1="102" x2="156" y2="215" stroke="rgba(81,141,210,0.18)" />
              <line x1="184" y1="102" x2="184" y2="215" stroke="rgba(81,141,210,0.18)" />

              {/* Center Main Tower */}
              <rect x="228" y="42" width="124" height="173" rx="4" fill="url(#sm-tower-fill-2)" stroke="rgba(164,230,56,0.48)" strokeWidth="1.2" />
              <line x1="228" y1="74" x2="352" y2="74" stroke="rgba(164,230,56,0.22)" />
              <line x1="228" y1="106" x2="352" y2="106" stroke="rgba(164,230,56,0.22)" />
              <line x1="228" y1="138" x2="352" y2="138" stroke="rgba(164,230,56,0.22)" />
              <line x1="228" y1="170" x2="352" y2="170" stroke="rgba(164,230,56,0.22)" />
              <line x1="269" y1="42" x2="269" y2="215" stroke="rgba(164,230,56,0.16)" />
              <line x1="311" y1="42" x2="311" y2="215" stroke="rgba(164,230,56,0.16)" />
              {/* Crane mast & jib accent */}
              <line x1="290" y1="16" x2="290" y2="42" stroke="#A4E638" strokeWidth="1.3" opacity="0.7" />
              <line x1="258" y1="22" x2="368" y2="22" stroke="#A4E638" strokeWidth="1.3" opacity="0.7" />
              <line x1="290" y1="16" x2="356" y2="22" stroke="#A4E638" strokeWidth="0.9" opacity="0.45" />
              <circle cx="290" cy="22" r="3" fill="#A4E638" className="auth-node-ring" />

              {/* Right Structural Annex */}
              <rect x="368" y="124" width="94" height="91" rx="3" fill="url(#sm-tower-fill)" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
              <line x1="368" y1="154" x2="462" y2="154" stroke="rgba(255,255,255,0.12)" />
              <line x1="368" y1="184" x2="462" y2="184" stroke="rgba(255,255,255,0.12)" />
              <line x1="415" y1="124" x2="415" y2="215" stroke="rgba(255,255,255,0.1)" />

              {/* Precision dimension brackets */}
              <line x1="228" y1="32" x2="352" y2="32" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
              <line x1="228" y1="28" x2="228" y2="36" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
              <line x1="352" y1="28" x2="352" y2="36" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
            </g>

            {/* Vertical Drop Connectors from Structure into 3-Way Cost Engine */}
            <path d="M170 215 V256 H112 V284" stroke="rgba(255,255,255,0.1)" strokeWidth="1.2" />
            <path d="M170 215 V256 H112 V284" stroke="url(#sm-beam-blue)" strokeWidth="1.8" className="auth-beam" />

            <path d="M290 215 V284" stroke="rgba(255,255,255,0.1)" strokeWidth="1.2" />
            <path d="M290 215 V284" stroke="url(#sm-beam-lime)" strokeWidth="1.8" className="auth-beam-slow" />

            <path d="M415 215 V256 H488 V284" stroke="rgba(255,255,255,0.1)" strokeWidth="1.2" />
            <path d="M415 215 V256 H488 V284" stroke="url(#sm-beam-lime)" strokeWidth="1.8" className="auth-beam" />

            {/* Horizontal 3-Way Flow Connectors */}
            <line x1="186" y1="324" x2="226" y2="324" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
            <line x1="186" y1="324" x2="226" y2="324" stroke="#7CB8FF" strokeWidth="1.8" className="auth-beam" />

            <line x1="374" y1="324" x2="414" y2="324" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
            <line x1="374" y1="324" x2="414" y2="324" stroke="#A4E638" strokeWidth="1.8" className="auth-beam-slow" />

            {/* Node 1: Budget */}
            <g>
              <rect x="38" y="284" width="148" height="80" rx="14" fill="#0F131B" stroke="rgba(81,141,210,0.42)" strokeWidth="1.1" />
              <circle cx="58" cy="306" r="4" fill="#518DD2" />
              <text x="70" y="310" fill="#8cb9ea" fontSize="10.5" fontFamily="ui-monospace, monospace" fontWeight="600">
                01 · BUDGET
              </text>
              <text x="54" y="340" fill="#F4F6F9" fontSize="14" fontFamily="Inter, sans-serif" fontWeight="600">
                WBS Baseline
              </text>
            </g>

            {/* Node 2: Committed */}
            <g>
              <rect x="226" y="284" width="148" height="80" rx="14" fill="#0F131B" stroke="rgba(232,118,94,0.42)" strokeWidth="1.1" />
              <circle cx="246" cy="306" r="4" fill="#E8765E" />
              <text x="258" y="310" fill="#f39a87" fontSize="10.5" fontFamily="ui-monospace, monospace" fontWeight="600">
                02 · COMMIT
              </text>
              <text x="242" y="340" fill="#F4F6F9" fontSize="14" fontFamily="Inter, sans-serif" fontWeight="600">
                POs &amp; Variations
              </text>
            </g>

            {/* Node 3: Actual & Margin */}
            <g>
              <rect x="414" y="284" width="148" height="80" rx="14" fill="#101715" stroke="rgba(164,230,56,0.48)" strokeWidth="1.2" />
              <circle cx="434" cy="306" r="4" fill="#A4E638" className="auth-node-ring" />
              <text x="446" y="310" fill="#A4E638" fontSize="10.5" fontFamily="ui-monospace, monospace" fontWeight="600">
                03 · MARGIN
              </text>
              <text x="430" y="340" fill="#F4F6F9" fontSize="14" fontFamily="Inter, sans-serif" fontWeight="600">
                EAC &amp; Live CVR
              </text>
            </g>
          </svg>
        </div>

        {/* Bottom Editorial Statement */}
        <div className="relative z-10 flex items-end justify-between gap-6 border-t border-white/[0.08] pt-6">
          <p className="max-w-sm text-[17px] font-medium leading-snug tracking-tight text-white/90">
            Precision cost control engineered for modern construction &amp; EPC teams.
          </p>
          <span className="shrink-0 font-mono text-[11px] text-[#646d7e]">
            © {new Date().getFullYear()} SiteMargin
          </span>
        </div>
      </aside>

      {/* Right Clean Executive Sign-In Panel */}
      <main className="relative flex flex-1 flex-col items-center justify-center bg-page px-6 py-12 sm:px-10">
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="absolute right-6 top-6 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-border-hover hover:text-heading"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="auth-card-enter w-full max-w-[400px]">
          {/* Mobile Brand Lockup */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-heading">
              <SiteMarginLogo className="h-6 w-6" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-heading">SiteMargin</span>
          </div>

          <div className="mb-8">
            <h1 className="text-[26px] font-semibold tracking-tight text-heading">{title}</h1>
            <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          </div>

          {children}

          {footer && <div className="mt-7 text-center text-[13px] text-muted">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
