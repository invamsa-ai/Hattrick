/**
 * AdminNotificationsPage - Hattrick Admin Dashboard
 * Send system notifications to all users or specific users
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Bell, Send, Users, User, Info, AlertTriangle, CheckCircle2 } from "lucide-react";

type NotifType = "info" | "warning" | "success";

const TYPE_ICONS = {
  info: <Info className="w-4 h-4" />,
  warning: <AlertTriangle className="w-4 h-4" />,
  success: <CheckCircle2 className="w-4 h-4" />,
};

const TYPE_COLORS = {
  info: "#6B8AFF",
  warning: "#F3BA2F",
  success: "#0ECB81",
};

const SENT_HISTORY = [
  { id: 1, title: "تحديث النظام", message: "تم تحديث المنصة إلى الإصدار 2.0", type: "info" as NotifType, target: "all", sent_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 2, title: "تحذير أمني", message: "يرجى تفعيل المصادقة الثنائية لحماية حسابك", type: "warning" as NotifType, target: "all", sent_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 3, title: "مكافأة خاصة", message: "تهانينا! حصلت على مكافأة إحالة", type: "success" as NotifType, target: "user", sent_at: new Date(Date.now() - 172800000).toISOString() },
];

export default function AdminNotificationsPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ title: "", message: "", type: "info" as NotifType, target: "all", userId: "" });
  const [sending, setSending] = useState(false);
  const [history] = useState(SENT_HISTORY);

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";
  const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#EAECEF" };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    setSending(true);
    try {
      if (form.target === "all") {
        // Insert notification for all users
        const { data: users } = await supabase.from("users").select("id");
        if (users && users.length > 0) {
          await supabase.from("notifications").insert(
            users.map((u) => ({
              user_id: u.id,
              title: form.title,
              message: form.message,
              type: form.type,
              is_read: false,
              created_at: new Date().toISOString(),
            }))
          );
        }
        toast.success(`تم إرسال الإشعار لجميع المستخدمين`);
      } else {
        if (!form.userId) { toast.error("يرجى إدخال معرف المستخدم"); return; }
        await supabase.from("notifications").insert({
          user_id: Number(form.userId),
          title: form.title,
          message: form.message,
          type: form.type,
          is_read: false,
          created_at: new Date().toISOString(),
        });
        toast.success(`تم إرسال الإشعار للمستخدم #${form.userId}`);
      }
      setForm({ title: "", message: "", type: "info", target: "all", userId: "" });
    } catch {
      toast.error("حدث خطأ أثناء الإرسال");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("notifications")}</h1>
        <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>إرسال إشعارات للمستخدمين</p>
      </div>

      {/* Send Form */}
      <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center gap-2 mb-5">
          <Bell className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>إرسال إشعار جديد</h3>
        </div>

        <form onSubmit={handleSend} className="space-y-4">
          {/* Target selector */}
          <div className="flex gap-3">
            <button type="button" onClick={() => setForm((p) => ({ ...p, target: "all" }))}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: form.target === "all" ? "rgba(243,186,47,0.15)" : "rgba(255,255,255,0.03)",
                color: form.target === "all" ? "#F3BA2F" : "#848E9C",
                border: `1px solid ${form.target === "all" ? "rgba(243,186,47,0.3)" : "rgba(255,255,255,0.06)"}`,
              }}>
              <Users className="w-4 h-4" />
              جميع المستخدمين
            </button>
            <button type="button" onClick={() => setForm((p) => ({ ...p, target: "user" }))}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: form.target === "user" ? "rgba(243,186,47,0.15)" : "rgba(255,255,255,0.03)",
                color: form.target === "user" ? "#F3BA2F" : "#848E9C",
                border: `1px solid ${form.target === "user" ? "rgba(243,186,47,0.3)" : "rgba(255,255,255,0.06)"}`,
              }}>
              <User className="w-4 h-4" />
              مستخدم محدد
            </button>
          </div>

          {form.target === "user" && (
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>معرف المستخدم (User ID)</label>
              <input type="number" value={form.userId} onChange={(e) => setForm((p) => ({ ...p, userId: e.target.value }))}
                placeholder="أدخل رقم معرف المستخدم..."
                className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
            </div>
          )}

          {/* Notification type */}
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: "#848E9C" }}>نوع الإشعار</label>
            <div className="flex gap-2">
              {(["info", "warning", "success"] as NotifType[]).map((type) => (
                <button key={type} type="button" onClick={() => setForm((p) => ({ ...p, type }))}
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: form.type === type ? `${TYPE_COLORS[type]}20` : "rgba(255,255,255,0.03)",
                    color: form.type === type ? TYPE_COLORS[type] : "#848E9C",
                    border: `1px solid ${form.type === type ? TYPE_COLORS[type] + "40" : "rgba(255,255,255,0.06)"}`,
                  }}>
                  {TYPE_ICONS[type]}
                  {type === "info" ? "معلومة" : type === "warning" ? "تحذير" : "نجاح"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>عنوان الإشعار</label>
            <input type="text" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required
              placeholder="أدخل عنوان الإشعار..."
              className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>نص الإشعار</label>
            <textarea value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} required
              placeholder="أدخل نص الإشعار..."
              rows={3}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none" style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
          </div>

          <button type="submit" disabled={sending || !form.title || !form.message}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all"
            style={{ background: "#F3BA2F", color: "#0B0E11", opacity: sending || !form.title || !form.message ? 0.5 : 1 }}>
            <Send className="w-4 h-4" />
            {sending ? "جاري الإرسال..." : "إرسال الإشعار"}
          </button>
        </form>
      </div>

      {/* History */}
      <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>سجل الإشعارات المرسلة</h3>
        <div className="space-y-3">
          {history.map((notif) => (
            <div key={notif.id} className="flex items-start gap-3 p-3 rounded-xl"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${TYPE_COLORS[notif.type]}20`, color: TYPE_COLORS[notif.type] }}>
                {TYPE_ICONS[notif.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-medium" style={{ color: "#EAECEF" }}>{notif.title}</p>
                  <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.05)", color: "#848E9C" }}>
                    {notif.target === "all" ? "الكل" : "مستخدم"}
                  </span>
                </div>
                <p className="text-xs" style={{ color: "#848E9C" }}>{notif.message}</p>
                <p className="text-xs mt-1" style={{ color: "#848E9C" }}>{new Date(notif.sent_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
