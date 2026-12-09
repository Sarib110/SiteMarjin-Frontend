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
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-page px-4 py-12 text-body">
      {/* Subtle architectural top spotlight — zero visual noise */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px] opacity-60 dark:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(164, 230, 56, 0.06) 0%, transparent 75%)",
        }}
      />

      {/* Discreet theme switcher */}
      <button
        type="button"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        className="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:border-border-hover hover:text-heading"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <div className="auth-card-enter relative z-10 w-full max-w-[392px]">
        {/* Brand Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-heading shadow-sm">
            <SiteMarginLogo className="h-6 w-6" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-heading">SiteMargin</span>
        </div>

        {/* Focused Auth Card */}
        <div className="rounded-2xl border border-border bg-surface p-7 shadow-sm sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-heading">{title}</h1>
            <p className="mt-1 text-[13px] text-muted">{subtitle}</p>
          </div>

          {children}
        </div>

        {/* Footer */}
        {footer && <div className="mt-6 text-center text-[13px] text-muted">{footer}</div>}

        <p className="mt-8 text-center text-[11px] text-muted/70">
          © {new Date().getFullYear()} SiteMargin · NSM Labs
        </p>
      </div>
    </div>
  );
}
