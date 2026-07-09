/**
 * AdminLayout - Hattrick Admin Dashboard
 * Design: Dark premium admin panel with gold accents
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  BarChart3,
  ArrowDownUp,
  Package,
  CheckSquare,
  Bell,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Shield,
  ChevronRight,
} from "lucide-react";

interface NavItem {
  icon: React.ReactNode;
  labelKey: string;
  path: string;
}

const adminNavItems: NavItem[] = [
  { icon: <BarChart3 className="w-5 h-5" />, labelKey: "adminOverview", path: "/admin" },
  { icon: <ArrowDownUp className="w-5 h-5" />, labelKey: "manageWithdrawals", path: "/admin/withdrawals" },
  { icon: <Package className="w-5 h-5" />, labelKey: "managePackages", path: "/admin/packages" },
  { icon: <CheckSquare className="w-5 h-5" />, labelKey: "manageTasks", path: "/admin/tasks" },
  { icon: <Bell className="w-5 h-5" />, labelKey: "notifications", path: "/admin/notifications" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t, i18n } = useTranslation();
  const { signOut, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [location, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isRTL = i18n.language === "ar";
  const sidebarBg = theme === "dark" ? "#161A1E" : "#FFFFFF";
  const borderColor = theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const mainBg = theme === "dark" ? "#0B0E11" : "#F0F2F5";
  const textColor = theme === "dark" ? "#EAECEF" : "#1E2329";
  const mutedColor = theme === "dark" ? "#848E9C" : "#707A8A";

  return (
    <div className="flex min-h-screen" style={{ background: mainBg, direction: isRTL ? "rtl" : "ltr" }}>
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 ${isRTL ? "right-0" : "left-0"} h-full z-30 flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : isRTL ? "translate-x-full" : "-translate-x-full"} lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:z-auto lg:flex-shrink-0`}
        style={{
          width: "240px",
          background: sidebarBg,
          borderInlineEnd: `1px solid ${borderColor}`,
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: `1px solid ${borderColor}` }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(246,70,93,0.15)", border: "1px solid rgba(246,70,93,0.3)" }}>
            <Shield className="w-5 h-5" style={{ color: "#F6465D" }} />
          </div>
          <div>
            <p className="font-bold text-sm" style={{ color: "#F3BA2F" }}>Hattrick</p>
            <p className="text-xs font-medium" style={{ color: "#F6465D" }}>{t("adminPanel")}</p>
          </div>
          <button className="ms-auto lg:hidden" onClick={() => setSidebarOpen(false)} style={{ color: mutedColor }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin badge */}
        <div className="px-4 py-3 mx-3 my-3 rounded-xl" style={{ background: "rgba(246,70,93,0.08)", border: "1px solid rgba(246,70,93,0.15)" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: "rgba(246,70,93,0.2)", color: "#F6465D" }}>
              A
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium" style={{ color: textColor }}>Administrator</p>
              <p className="text-xs truncate" style={{ color: mutedColor }}>{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {adminNavItems.map((item) => {
            const isActive = location === item.path || (item.path === "/admin" && location === "/");
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-start"
                style={{
                  background: isActive ? "rgba(243,186,47,0.1)" : "transparent",
                  color: isActive ? "#F3BA2F" : mutedColor,
                  borderInlineStart: isActive ? "2px solid #F3BA2F" : "2px solid transparent",
                }}
              >
                {item.icon}
                <span>{t(item.labelKey)}</span>
                {isActive && <ChevronRight className="w-4 h-4 ms-auto opacity-60" style={{ transform: isRTL ? "rotate(180deg)" : "none" }} />}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 space-y-1" style={{ borderTop: `1px solid ${borderColor}` }}>
          <button onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150"
            style={{ color: mutedColor }}>
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span>{theme === "dark" ? t("lightMode") : t("darkMode")}</span>
          </button>
          <button onClick={signOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150"
            style={{ color: "#F6465D" }}>
            <LogOut className="w-5 h-5" />
            <span>{t("logout")}</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-10"
          style={{ background: sidebarBg, borderBottom: `1px solid ${borderColor}` }}>
          <button onClick={() => setSidebarOpen(true)} style={{ color: mutedColor }}>
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-sm" style={{ color: "#F3BA2F" }}>Admin Panel</span>
        </header>
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
