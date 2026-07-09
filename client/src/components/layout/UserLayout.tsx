/**
 * UserLayout - Hattrick Investment Platform
 * Persistent sidebar navigation for user dashboard
 * Design: Dark premium with gold accents
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  LayoutDashboard,
  CheckSquare,
  Wallet,
  Users,
  User,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  ChevronRight,
} from "lucide-react";

interface NavItem {
  icon: React.ReactNode;
  labelKey: string;
  path: string;
}

const navItems: NavItem[] = [
  { icon: <LayoutDashboard className="w-5 h-5" />, labelKey: "dashboard", path: "/" },
  { icon: <CheckSquare className="w-5 h-5" />, labelKey: "tasks", path: "/tasks" },
  { icon: <Wallet className="w-5 h-5" />, labelKey: "finance", path: "/finance" },
  { icon: <Users className="w-5 h-5" />, labelKey: "affiliate", path: "/affiliate" },
  { icon: <User className="w-5 h-5" />, labelKey: "profile", path: "/profile" },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const { t, i18n } = useTranslation();
  const { signOut, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [location, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isRTL = i18n.language === "ar";

  const toggleLanguage = () => {
    const newLang = i18n.language === "ar" ? "en" : "ar";
    i18n.changeLanguage(newLang);
  };

  const sidebarBg = theme === "dark" ? "#161A1E" : "#FFFFFF";
  const borderColor = theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const mainBg = theme === "dark" ? "#0B0E11" : "#F0F2F5";
  const textColor = theme === "dark" ? "#EAECEF" : "#1E2329";
  const mutedColor = theme === "dark" ? "#848E9C" : "#707A8A";

  return (
    <div className="flex min-h-screen" style={{ background: mainBg, direction: isRTL ? "rtl" : "ltr" }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 ${isRTL ? "right-0" : "left-0"} h-full z-30 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto`}
        style={{
          width: "240px",
          background: sidebarBg,
          borderInlineEnd: `1px solid ${borderColor}`,
          transform: sidebarOpen ? "translateX(0)" : isRTL ? "translateX(100%)" : "translateX(-100%)",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: `1px solid ${borderColor}` }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center gold-glow flex-shrink-0"
            style={{ background: "rgba(243,186,47,0.1)", border: "1px solid rgba(243,186,47,0.3)" }}>
            <img src="/manus-storage/logo-icon_9c572e88.png" alt="" className="w-6 h-6 object-contain" />
          </div>
          <div>
            <p className="font-bold text-sm" style={{ color: "#F3BA2F" }}>Hattrick</p>
            <p className="text-xs" style={{ color: mutedColor }}>{t("tagline")}</p>
          </div>
          <button className="ms-auto lg:hidden" onClick={() => setSidebarOpen(false)} style={{ color: mutedColor }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User info */}
        <div className="px-4 py-3 mx-3 my-3 rounded-xl" style={{ background: theme === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: "rgba(243,186,47,0.2)", color: "#F3BA2F" }}>
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium truncate" style={{ color: textColor }}>
                {user?.user_metadata?.full_name || user?.email?.split("@")[0]}
              </p>
              <p className="text-xs truncate" style={{ color: mutedColor }}>{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.path;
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

        {/* Bottom controls */}
        <div className="px-3 py-4 space-y-1" style={{ borderTop: `1px solid ${borderColor}` }}>
          <button onClick={toggleLanguage}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150"
            style={{ color: mutedColor }}>
            <Globe className="w-5 h-5" />
            <span>{i18n.language === "ar" ? "English" : "العربية"}</span>
          </button>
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
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-10"
          style={{ background: sidebarBg, borderBottom: `1px solid ${borderColor}` }}>
          <button onClick={() => setSidebarOpen(true)} style={{ color: mutedColor }}>
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-sm" style={{ color: "#F3BA2F" }}>Hattrick</span>
          <div className="ms-auto flex items-center gap-2">
            <button onClick={toggleTheme} style={{ color: mutedColor }}>
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
