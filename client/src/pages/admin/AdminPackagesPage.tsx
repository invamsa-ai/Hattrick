/**
 * AdminPackagesPage - Hattrick Admin Dashboard
 * Manage investment packages
 */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase";
import type { Package } from "@/lib/supabase";
import { toast } from "sonner";
import { Plus, Edit2, Power, Package as PackageIcon } from "lucide-react";

const MOCK_PACKAGES: Package[] = [
  { id: 1, title: "الباقة البرونزية", daily_profit_percentage: 1.0, min_deposit: 100, status: "active", created_at: "", updated_at: "" },
  { id: 2, title: "الباقة الفضية", daily_profit_percentage: 1.25, min_deposit: 500, status: "active", created_at: "", updated_at: "" },
  { id: 3, title: "الباقة الذهبية", daily_profit_percentage: 1.5, min_deposit: 1000, status: "active", created_at: "", updated_at: "" },
  { id: 4, title: "الباقة البلاتينية", daily_profit_percentage: 2.0, min_deposit: 5000, status: "inactive", created_at: "", updated_at: "" },
];

export default function AdminPackagesPage() {
  const { t } = useTranslation();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  const [form, setForm] = useState({ title: "", daily_profit_percentage: "", min_deposit: "", status: "active" as "active" | "inactive" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase.from("packages").select("*").order("min_deposit");
        setPackages(data?.length ? data : MOCK_PACKAGES);
      } catch {
        setPackages(MOCK_PACKAGES);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openEdit = (pkg: Package) => {
    setEditingPackage(pkg);
    setForm({ title: pkg.title, daily_profit_percentage: pkg.daily_profit_percentage.toString(), min_deposit: pkg.min_deposit.toString(), status: pkg.status });
    setShowForm(true);
  };

  const openAdd = () => {
    setEditingPackage(null);
    setForm({ title: "", daily_profit_percentage: "", min_deposit: "", status: "active" });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        daily_profit_percentage: Number(form.daily_profit_percentage),
        min_deposit: Number(form.min_deposit),
        status: form.status,
        updated_at: new Date().toISOString(),
      };
      if (editingPackage) {
        await supabase.from("packages").update(payload).eq("id", editingPackage.id);
        setPackages((prev) => prev.map((p) => p.id === editingPackage.id ? { ...p, ...payload } : p));
        toast.success("تم تحديث الباقة بنجاح");
      } else {
        const { data } = await supabase.from("packages").insert({ ...payload, created_at: new Date().toISOString() }).select().single();
        if (data) setPackages((prev) => [...prev, data]);
        toast.success("تم إضافة الباقة بنجاح");
      }
      setShowForm(false);
    } catch {
      toast.error("حدث خطأ");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (pkg: Package) => {
    const newStatus = pkg.status === "active" ? "inactive" : "active";
    try {
      await supabase.from("packages").update({ status: newStatus }).eq("id", pkg.id);
      setPackages((prev) => prev.map((p) => p.id === pkg.id ? { ...p, status: newStatus } : p));
      toast.success(`تم ${newStatus === "active" ? "تفعيل" : "تجميد"} الباقة`);
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";
  const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#EAECEF" };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("managePackages")}</h1>
          <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>إدارة باقات الاستثمار ونسب الأرباح</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm"
          style={{ background: "#F3BA2F", color: "#0B0E11" }}>
          <Plus className="w-4 h-4" />
          {t("addPackage")}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="rounded-2xl p-6" style={{ background: cardBg, border: "1px solid rgba(243,186,47,0.3)" }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>
            {editingPackage ? t("editPackage") : t("addPackage")}
          </h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("packageName")}</label>
              <input type="text" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required
                className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("dailyProfitRate")}</label>
              <input type="number" value={form.daily_profit_percentage} onChange={(e) => setForm((p) => ({ ...p, daily_profit_percentage: e.target.value }))} required step="0.01" min="0"
                className="w-full rounded-xl px-4 py-3 text-sm outline-none font-mono" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("minDeposit")} (USDT)</label>
              <input type="number" value={form.min_deposit} onChange={(e) => setForm((p) => ({ ...p, min_deposit: e.target.value }))} required min="0"
                className="w-full rounded-xl px-4 py-3 text-sm outline-none font-mono" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("packageStatus")}</label>
              <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as "active" | "inactive" }))}
                className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}>
                <option value="active">نشطة</option>
                <option value="inactive">متوقفة</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={saving}
                className="px-6 py-2.5 rounded-xl font-bold text-sm"
                style={{ background: "#F3BA2F", color: "#0B0E11" }}>
                {saving ? t("loading") : t("save")}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="px-6 py-2.5 rounded-xl text-sm"
                style={{ background: "rgba(255,255,255,0.05)", color: "#848E9C" }}>
                {t("cancel")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Packages Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{[1,2,3,4].map(i => <div key={i} className="h-36 rounded-xl skeleton" />)}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {packages.map((pkg) => (
            <div key={pkg.id} className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${borderColor}`, opacity: pkg.status === "inactive" ? 0.6 : 1 }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F" }}>
                  <PackageIcon className="w-5 h-5" />
                </div>
                <span className={pkg.status === "active" ? "status-active" : "status-inactive"}>
                  {pkg.status === "active" ? "نشطة" : "متوقفة"}
                </span>
              </div>
              <h3 className="font-semibold mb-2" style={{ color: "#EAECEF" }}>{pkg.title}</h3>
              <div className="space-y-1 mb-4">
                <div className="flex justify-between text-sm">
                  <span style={{ color: "#848E9C" }}>الربح اليومي</span>
                  <span className="font-mono font-bold" style={{ color: "#0ECB81" }}>{pkg.daily_profit_percentage}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: "#848E9C" }}>الحد الأدنى</span>
                  <span className="font-mono" style={{ color: "#F3BA2F" }}>{Number(pkg.min_deposit).toFixed(0)} USDT</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(pkg)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium"
                  style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F", border: "1px solid rgba(243,186,47,0.2)" }}>
                  <Edit2 className="w-3.5 h-3.5" />
                  تعديل
                </button>
                <button onClick={() => toggleStatus(pkg)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium"
                  style={{
                    background: pkg.status === "active" ? "rgba(246,70,93,0.1)" : "rgba(14,203,129,0.1)",
                    color: pkg.status === "active" ? "#F6465D" : "#0ECB81",
                    border: `1px solid ${pkg.status === "active" ? "rgba(246,70,93,0.2)" : "rgba(14,203,129,0.2)"}`,
                  }}>
                  <Power className="w-3.5 h-3.5" />
                  {pkg.status === "active" ? "تجميد" : "تفعيل"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
