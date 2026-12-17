import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Tags,
  Truck,
  Users,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  KeyRound,
  LogOut,
  ChevronUp,
  Moon,
  Sun,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { cn, initials } from "../../lib/utils";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ChangePasswordModal } from "../ChangePasswordModal";
import { SiteMarginLogo } from "../BrandLogo";
import { DemoCard } from "../subscription/DemoCard";
import { TrialCard } from "../subscription/TrialCard";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Portfolio" },
  { to: "/projects", icon: Building2, label: "Projects" },
  { to: "/cost-codes", icon: Tags, label: "Cost Codes" },
  { to: "/vendors", icon: Truck, label: "Vendors" },
  { to: "/employees", icon: Users, label: "Employees" },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user, workspaceSlug, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <aside
      className={cn(
        "relative z-20 flex h-full shrink-0 flex-col border-r border-border bg-surface transition-all duration-300",
        collapsed ? "w-[68px]" : "w-60",
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
        {!collapsed ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-page text-heading">
              <SiteMarginLogo className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold tracking-tight text-heading leading-tight">
                SiteMargin
              </div>
              {workspaceSlug && (
                <div className="truncate text-[11px] font-mono text-muted leading-tight mt-0.5">
                  {workspaceSlug}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-page text-heading">
            <SiteMarginLogo className="h-5 w-5" />
          </div>
        )}

        {!collapsed && (
          <button
            type="button"
            onClick={onToggle}
            title="Collapse sidebar"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-page hover:text-heading"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggle}
            title="Expand sidebar"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-page hover:text-heading"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="custom-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
            Cost Control
          </div>
        )}
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-150",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-primary-subtle text-primary shadow-[inset_0_0_0_1px_rgba(164,230,56,0.22)]"
                  : "text-body hover:bg-page hover:text-heading",
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && <DemoCard />}
      {!collapsed && <TrialCard />}

      {/* Account Footer */}
      <div className="relative mt-auto border-t border-border p-3" ref={menuRef}>
        <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />

        {menuOpen && (
          <div
            className={cn(
              "absolute bottom-full left-3 mb-2 overflow-hidden rounded-2xl border border-border bg-surface shadow-lg",
              collapsed ? "w-56" : "w-[calc(100%-24px)]",
            )}
          >
            <div className="border-b border-border px-3.5 py-3">
              <p className="truncate text-[13.5px] font-semibold text-heading" title={user?.full_name}>
                {user?.full_name}
              </p>
              <p className="mt-0.5 truncate text-[11.5px] text-muted" title={user?.email}>
                {user?.email}
              </p>
            </div>

            <div className="flex flex-col gap-0.5 p-1.5">
              <NavLink
                to="/settings"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-primary-subtle text-primary"
                      : "text-body hover:bg-page hover:text-heading",
                  )
                }
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span>Settings</span>
              </NavLink>

              <NavLink
                to="/plan"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-primary-subtle text-primary"
                      : "text-body hover:bg-page hover:text-heading",
                  )
                }
              >
                <CreditCard className="h-4 w-4 shrink-0" />
                <span>Plan &amp; billing</span>
              </NavLink>

              {user?.is_operator && (
                <NavLink
                  to="/operator"
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                      isActive
                        ? "bg-primary-subtle text-primary"
                        : "text-body hover:bg-page hover:text-heading",
                    )
                  }
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Operator console</span>
                </NavLink>
              )}

              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-body transition-colors hover:bg-page hover:text-heading"
                onClick={() => {
                  setMenuOpen(false);
                  setPasswordModalOpen(true);
                }}
              >
                <KeyRound className="h-4 w-4 shrink-0" />
                <span>Change Password</span>
              </button>

              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-body transition-colors hover:bg-page hover:text-heading"
                onClick={() => {
                  setTheme(theme === "dark" ? "light" : "dark");
                }}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 shrink-0" />
                ) : (
                  <Moon className="h-4 w-4 shrink-0" />
                )}
                <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
              </button>

              <div className="my-1 h-px bg-border" />

              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-danger transition-colors hover:bg-danger-subtle"
                onClick={signOut}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className={cn(
            "flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-transparent text-left transition-colors hover:border-border hover:bg-page",
            collapsed ? "justify-center p-1.5" : "px-2.5 py-2",
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary-subtle text-[11.5px] font-semibold text-primary">
            {user ? initials(user.full_name) : ""}
          </div>
          {!collapsed && (
            <>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[13px] font-semibold text-heading leading-tight">
                  {user?.full_name}
                </span>
                <span className="mt-0.5 truncate text-[11px] text-muted leading-tight">
                  {user?.email}
                </span>
              </div>
              <ChevronUp
                className={cn(
                  "h-4 w-4 shrink-0 text-muted transition-transform duration-200",
                  menuOpen && "rotate-180",
                )}
              />
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
