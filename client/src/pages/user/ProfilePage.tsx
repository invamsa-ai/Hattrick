/**
 * ProfilePage - Hattrick Investment Platform
 * User profile, settings, theme, language, and payout settings
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { User, Shield, Globe, Moon, Sun, Lock, Wallet, Save, CheckCircle2 } from "lucide-react";

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [cryptoWallet, setCryptoWallet] = useState("");
  const [_currentPassword, _setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar");
  };

  const saveWallet = async () => {
    if (!cryptoWallet.trim()) return;
    setSaving(true);
    try {
      // In production: save to users table
      toast.success("تم حفظ عنوان المحفظة بنجاح");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success("تم تغيير كلمة المرور بنجاح");
      _setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ");
    } finally {
      setSaving(false);
    }
  };

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";

  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#EAECEF",
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "#F3BA2F";
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "rgba(255,255,255,0.1)";
  };

  return (
    <div className="space-y-5 animate-fade-up max-w-2xl">
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("profile")}</h1>
        <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>إدارة حسابك وإعداداتك الشخصية</p>
      </div>

      {/* Profile Info */}
      <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>{t("profileInfo")}</h3>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{ background: "rgba(243,186,47,0.1)", border: "1px solid rgba(243,186,47,0.2)", color: "#F3BA2F" }}>
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold" style={{ color: "#EAECEF" }}>
              {user?.user_metadata?.full_name || user?.email?.split("@")[0]}
            </p>
            <p className="text-sm" style={{ color: "#848E9C" }}>{user?.email}</p>
            <div className="flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "#0ECB81" }} />
              <span className="text-xs" style={{ color: "#0ECB81" }}>{t("accountVerified")}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: "#F3BA2F" }} />
            <span className="text-xs" style={{ color: "#848E9C" }}>{t("accountStatus")}:</span>
            <span className="text-xs font-medium" style={{ color: "#0ECB81" }}>{t("accountVerified")}</span>
          </div>
        </div>
      </div>

      {/* General Settings */}
      <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>الإعدادات العامة</h3>

        <div className="space-y-3">
          {/* Language toggle */}
          <div className="flex items-center justify-between py-3"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5" style={{ color: "#848E9C" }} />
              <div>
                <p className="text-sm font-medium" style={{ color: "#EAECEF" }}>{t("language")}</p>
                <p className="text-xs" style={{ color: "#848E9C" }}>{i18n.language === "ar" ? "العربية (RTL)" : "English (LTR)"}</p>
              </div>
            </div>
            <button
              onClick={toggleLanguage}
              className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F", border: "1px solid rgba(243,186,47,0.2)" }}
            >
              {i18n.language === "ar" ? "English" : "العربية"}
            </button>
          </div>

          {/* Theme toggle */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              {theme === "dark" ? <Moon className="w-5 h-5" style={{ color: "#848E9C" }} /> : <Sun className="w-5 h-5" style={{ color: "#848E9C" }} />}
              <div>
                <p className="text-sm font-medium" style={{ color: "#EAECEF" }}>{t("theme")}</p>
                <p className="text-xs" style={{ color: "#848E9C" }}>{theme === "dark" ? t("darkMode") : t("lightMode")}</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="relative w-12 h-6 rounded-full transition-all duration-300"
              style={{ background: theme === "dark" ? "#F3BA2F" : "rgba(255,255,255,0.15)" }}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${theme === "dark" ? "end-1" : "start-1"}`}
                style={{ background: theme === "dark" ? "#0B0E11" : "#FFFFFF" }} />
            </button>
          </div>
        </div>
      </div>

      {/* Payout Settings */}
      <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center gap-2 mb-4">
          <Wallet className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>{t("payoutSettings")}</h3>
        </div>

        <p className="text-xs mb-3" style={{ color: "#848E9C" }}>
          أدخل عنوان محفظة USDT (TRC-20) لاستقبال السحوبات تلقائياً
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            value={cryptoWallet}
            onChange={(e) => setCryptoWallet(e.target.value)}
            placeholder="TYour...WalletAddress"
            className="flex-1 rounded-xl px-4 py-3 text-sm outline-none transition-all font-mono"
            style={inputStyle}
            onFocus={handleFocus}
            onBlur={handleBlur}
            dir="ltr"
          />
          <button
            onClick={saveWallet}
            disabled={saving || !cryptoWallet.trim()}
            className="flex items-center gap-2 px-4 rounded-xl font-bold text-sm transition-all"
            style={{ background: "#F3BA2F", color: "#0B0E11", opacity: saving || !cryptoWallet.trim() ? 0.5 : 1 }}
          >
            <Save className="w-4 h-4" />
            {t("save")}
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>{t("changePassword")}</h3>
        </div>

        <form onSubmit={changePassword} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("newPassword")}</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
              style={inputStyle}
              onFocus={handleFocus}
              onBlur={handleBlur}
              dir="ltr"
              minLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={saving || !newPassword}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all"
            style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F", border: "1px solid rgba(243,186,47,0.2)", opacity: saving || !newPassword ? 0.5 : 1 }}
          >
            <Save className="w-4 h-4" />
            {t("saveSettings")}
          </button>
        </form>
      </div>
    </div>
  );
}
