import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { SiteMarginLogo } from "../../components/BrandLogo";
import { CONTACT_EMAIL } from "../../lib/company";

const LEGAL_LINKS = [
  { to: "/terms", label: "Terms of Service" },
  { to: "/privacy", label: "Privacy Policy" },
];

/** The frame of SiteMargin's legal pages, readable without signing in. */
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F12] text-[#F4F6F9]">
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#0B0F12]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-4 px-6">
          <Link to="/login" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
              <SiteMarginLogo className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">SiteMargin</span>
          </Link>
          <nav className="flex items-center gap-1 whitespace-nowrap text-[13px]">
            <Link to="/login" className="rounded-lg px-3 py-1.5 text-[#9aa3b2] transition-colors hover:text-white">
              Sign in
            </Link>
            <Link
              to="/signup"
              className="ml-1 rounded-lg bg-[#A4E638] px-3.5 py-1.5 font-semibold text-[#0B0F12] transition-colors hover:bg-[#b5f052]"
            >
              Create workspace
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-4 px-6 py-8 text-[12.5px] text-[#7c8596] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} NSM Labs. SiteMargin is a product of NSM Labs.{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#9aa3b2] hover:text-white">
              {CONTACT_EMAIL}
            </a>
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
