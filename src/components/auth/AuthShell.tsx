import type { ReactNode } from "react";
import { Building2 } from "lucide-react";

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
    <div className="flex min-h-screen">
      <aside className="relative hidden w-[44%] overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-black/5" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-black/5" />
        <div className="relative flex items-center gap-3 text-on-primary">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-black/10">
            <Building2 className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <span className="text-2xl font-bold tracking-tight">SiteMargin</span>
        </div>
        <div className="relative max-w-sm text-on-primary">
          <h2 className="mb-3 text-3xl font-semibold leading-tight tracking-tight">
            Project cost control that stays ahead of the jobsite.
          </h2>
          <p className="text-sm leading-relaxed text-on-primary/80">
            Budgets, commitments, and actuals in one workspace — so every dollar on the project is accounted for.
          </p>
        </div>
        <p className="relative text-xs text-on-primary/60">© {new Date().getFullYear()} SiteMargin</p>
      </aside>

      <main className="flex flex-1 items-center justify-center bg-page px-4 py-10 sm:px-8">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <Building2 className="h-8 w-8 text-primary" strokeWidth={2} />
            <span className="text-2xl font-bold tracking-tight text-heading">SiteMargin</span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-8 shadow-xl dark:shadow-none">
            <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
            <div className="relative mb-8 text-center sm:text-left">
              <h1 className="text-2xl font-bold tracking-tight text-heading">{title}</h1>
              <p className="mt-2 text-sm text-body/90">{subtitle}</p>
            </div>
            <div className="relative">{children}</div>
          </div>

          {footer && <div className="mt-6 text-center text-sm text-body">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
