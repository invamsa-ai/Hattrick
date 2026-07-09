/**
 * LoginPage - Hattrick Investment Platform
 * Design: Dark premium auth screen with golden brand elements
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, Mail, TrendingUp } from "lucide-react";

export default function LoginPage() {
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      toast.error(error);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "#0B0E11" }}
    >
      {/* Background image */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `url(/manus-storage/auth-bg_8f8d691a.png)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-transparent to-black/60" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo & Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 gold-glow"
            style={{ background: "rgba(243,186,47,0.1)", border: "1px solid rgba(243,186,47,0.3)" }}>
            <img src="/manus-storage/logo-icon_9c572e88.png" alt="Hattrick" className="w-10 h-10 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-gold mb-1" style={{ color: "#F3BA2F", fontFamily: "Cairo, sans-serif" }}>
            Hattrick
          </h1>
          <p className="text-sm" style={{ color: "#848E9C" }}>{t("tagline")}</p>
        </div>

        {/* Login Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: "rgba(22, 26, 30, 0.95)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
          }}
        >
          <h2 className="text-xl font-bold text-white mb-6">{t("login")}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#848E9C" }}>
                {t("email")}
              </label>
              <div className="relative">
                <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg px-4 py-3 ps-10 text-sm outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#EAECEF",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                  placeholder="example@email.com"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#848E9C" }}>
                {t("password")}
              </label>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg px-4 py-3 ps-10 pe-10 text-sm outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#EAECEF",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#848E9C" }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex justify-end mt-1.5">
                <button type="button" className="text-xs" style={{ color: "#F3BA2F" }}>
                  {t("forgotPassword")}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg py-3 font-bold text-sm transition-all duration-200 mt-2"
              style={{
                background: loading ? "rgba(243,186,47,0.5)" : "#F3BA2F",
                color: "#0B0E11",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  {t("loading")}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  {t("loginBtn")}
                </span>
              )}
            </button>
          </form>

          {/* Register link */}
          <p className="text-center text-sm mt-6" style={{ color: "#848E9C" }}>
            {t("noAccount")}{" "}
            <button
              onClick={() => navigate("/register")}
              className="font-medium"
              style={{ color: "#F3BA2F" }}
            >
              {t("register")}
            </button>
          </p>
        </div>

        {/* Demo credentials hint */}
        <p className="text-center text-xs mt-4" style={{ color: "#4a5568" }}>
        </p>
      </div>
    </div>
  );
}
