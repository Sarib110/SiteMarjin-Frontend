import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, Building2, Tags, Truck, Users, Settings, 
  PanelLeftClose, PanelLeftOpen, KeyRound, LogOut, ChevronUp, Moon, Sun
} from "lucide-react";
import { cn, initials } from "../../lib/utils";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ChangePasswordModal } from "../ChangePasswordModal";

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
  const { user, signOut } = useAuth();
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
        "flex h-full shrink-0 flex-col border-r border-border bg-surface transition-all duration-300 relative z-20",
        collapsed ? "w-16" : "w-56",
      )}
    >
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        {!collapsed && <span className="text-sm font-semibold tracking-tight text-heading">SiteMargin</span>}
        <button onClick={onToggle} className="cursor-pointer text-muted hover:text-heading">
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2 overflow-y-auto custom-scrollbar">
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

      {/* Account Section at Bottom */}
      <div className="mt-auto p-3 border-t border-border relative" ref={menuRef}>
        <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />
        {menuOpen && (
          <div 
            className={cn(
              "absolute bottom-full left-3 mb-2 bg-surface border border-border shadow-lg rounded-xl py-1 overflow-hidden animate-in fade-in slide-in-from-bottom-2",
              collapsed ? "w-48" : "w-[calc(100%-24px)]"
            )}
          >
            <div className="px-3 py-2 border-b border-border mb-1">
              <p className="text-sm font-medium text-heading truncate" title={user?.full_name}>{user?.full_name}</p>
              <p className="text-xs text-muted truncate" title={user?.email}>{user?.email}</p>
            </div>
            
            <NavLink 
              to="/settings" 
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-2 px-3 py-2 text-sm text-body hover:bg-page hover:text-heading transition-colors mx-1 rounded-md",
                isActive && "bg-primary-subtle text-primary"
              )}
            >
              <Settings className="h-4 w-4 shrink-0" />
              <span>Settings</span>
            </NavLink>
            
            <button 
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-body hover:bg-page hover:text-heading transition-colors mx-1 rounded-md cursor-pointer"
              onClick={() => {
                setMenuOpen(false);
                setPasswordModalOpen(true);
              }}
            >
              <KeyRound className="h-4 w-4 shrink-0" />
              <span>Change Password</span>
            </button>

            <button 
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-body hover:bg-page hover:text-heading transition-colors mx-1 rounded-md cursor-pointer"
              onClick={() => {
                setTheme(theme === "dark" ? "light" : "dark");
              }}
            >
              {theme === "dark" ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>
            
            <div className="h-px bg-border my-1 mx-2" />
            
            <button 
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-danger-subtle transition-colors mx-1 rounded-md cursor-pointer"
              onClick={signOut}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        )}

        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          className={cn(
            "flex items-center gap-3 w-full rounded-lg hover:bg-page transition-colors cursor-pointer text-left",
            collapsed ? "justify-center p-1" : "p-2"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-xs font-semibold text-primary">
            {user ? initials(user.full_name) : ""}
          </div>
          {!collapsed && (
            <>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium text-heading truncate">{user?.full_name}</span>
                <span className="text-xs text-muted truncate">Account</span>
              </div>
              <ChevronUp className="h-4 w-4 text-muted ml-auto shrink-0" />
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
