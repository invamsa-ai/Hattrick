/**
 * RegisterPage - Hattrick Investment Platform
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, Mail, User, Hash } from "lucide-react";

export default function RegisterPage() {
  const { t } = useTranslation();
  const { signUp } = useAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("كلمتا المرور غير متطابقتين");
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, name, referralCode || undefined);
    setLoading(false);
    if (error) {
      toast.error(error);
    } else {
      toast.success("تم إنشاء الحساب بنجاح! يرجى تأكيد بريدك الإلكتروني");
    }
  };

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
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden py-8"
      style={{ background: "#0B0E11" }}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `url(/manus-storage/auth-bg_8f8d691a.png)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-transparent to-black/60" />

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3 gold-glow"
            style={{ background: "rgba(243,186,47,0.1)", border: "1px solid rgba(243,186,47,0.3)" }}>
            <img src="/manus-storage/logo-icon_9c572e88.png" alt="Hattrick" className="w-9 h-9 object-contain" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "#F3BA2F", fontFamily: "Cairo, sans-serif" }}>Hattrick</h1>
        </div>

        <div
          className="rounded-2xl p-8"
          style={{
            background: "rgba(22, 26, 30, 0.95)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
          }}
        >
          <h2 className="text-xl font-bold text-white mb-6">{t("register")}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("fullName")}</label>
              <div className="relative">
                <User className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                  className="w-full rounded-lg px-4 py-3 ps-10 text-sm outline-none transition-all"
                  style={inputStyle} onFocus={handleFocus} onBlur={handleBlur} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("email")}</label>
              <div className="relative">
                <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full rounded-lg px-4 py-3 ps-10 text-sm outline-none transition-all"
                  style={inputStyle} onFocus={handleFocus} onBlur={handleBlur} dir="ltr" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("password")}</label>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full rounded-lg px-4 py-3 ps-10 pe-10 text-sm outline-none transition-all"
                  style={inputStyle} onFocus={handleFocus} onBlur={handleBlur} dir="ltr" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2" style={{ color: "#848E9C" }}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("confirmPassword")}</label>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
                <input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
                  className="w-full rounded-lg px-4 py-3 ps-10 text-sm outline-none transition-all"
                  style={inputStyle} onFocus={handleFocus} onBlur={handleBlur} dir="ltr" />
              </div>
            </div>

            {/* Referral Code */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("referralCode")}</label>
              <div className="relative">
                <Hash className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
                <input type="text" value={referralCode} onChange={(e) => setReferralCode(e.target.value)}
                  className="w-full rounded-lg px-4 py-3 ps-10 text-sm outline-none transition-all"
                  style={inputStyle} onFocus={handleFocus} onBlur={handleBlur} dir="ltr" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full rounded-lg py-3 font-bold text-sm transition-all duration-200 mt-2"
              style={{ background: loading ? "rgba(243,186,47,0.5)" : "#F3BA2F", color: "#0B0E11" }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  {t("loading")}
                </span>
              ) : t("registerBtn")}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "#848E9C" }}>
            {t("haveAccount")}{" "}
            <button onClick={() => navigate("/")} className="font-medium" style={{ color: "#F3BA2F" }}>
              {t("login")}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
