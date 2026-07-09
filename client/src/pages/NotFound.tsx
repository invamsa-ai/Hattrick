/**
 * NotFound - Hattrick Investment Platform
 * 404 page with brand design
 */
import { useLocation } from "wouter";
import { Home, ArrowRight } from "lucide-react";

export default function NotFound() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "#0B0E11" }}>
      <div className="text-center max-w-md">
        <div className="text-8xl font-bold mb-4 font-mono"
          style={{ color: "#F3BA2F", textShadow: "0 0 40px rgba(243,186,47,0.3)" }}>
          404
        </div>
        <h1 className="text-xl font-bold mb-2" style={{ color: "#EAECEF" }}>
          الصفحة غير موجودة
        </h1>
        <p className="text-sm mb-6" style={{ color: "#848E9C" }}>
          الصفحة التي تبحث عنها لا توجد أو تم نقلها
        </p>
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all"
          style={{ background: "#F3BA2F", color: "#0B0E11" }}
        >
          <Home className="w-4 h-4" />
          العودة للرئيسية
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
