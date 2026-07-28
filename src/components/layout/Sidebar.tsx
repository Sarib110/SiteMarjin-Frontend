import { NavLink } from "react-router-dom";
import { LayoutDashboard, Building2, Tags, Truck, Users, Settings, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "../../lib/utils";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Portfolio" },
  { to: "/projects", icon: Building2, label: "Projects" },
  { to: "/cost-codes", icon: Tags, label: "Cost Codes" },
  { to: "/vendors", icon: Truck, label: "Vendors" },
  { to: "/employees", icon: Users, label: "Employees" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-border bg-surface transition-all duration-300",
        collapsed ? "w-16" : "w-56",
      )}
    >
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        {!collapsed && <span className="text-sm font-semibold tracking-tight text-heading">SiteMargin</span>}
        <button onClick={onToggle} className="cursor-pointer text-muted hover:text-heading">
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center",
                isActive ? "bg-primary-subtle text-primary" : "text-body hover:bg-page hover:text-heading",
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
