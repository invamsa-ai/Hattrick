/**
 * AdminTasksPage - Hattrick Admin Dashboard
 * Manage daily tasks for users
 */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase";
import type { DailyTask } from "@/lib/supabase";
import { toast } from "sonner";
import { Plus, Edit2, Power, Link2, Eye, Share2 } from "lucide-react";

const MOCK_TASKS: DailyTask[] = [
  { id: 1, title: "زيارة الموقع الرسمي", task_type: "click", url: "https://yieldvault.com", status: "active", created_at: "" },
  { id: 2, title: "مشاهدة فيديو تعريفي", task_type: "watch", url: "https://youtube.com/watch?v=example", status: "active", created_at: "" },
  { id: 3, title: "مشاركة رابط الإحالة", task_type: "share", url: null, status: "active", created_at: "" },
];

const TASK_ICONS = { click: <Link2 className="w-4 h-4" />, watch: <Eye className="w-4 h-4" />, share: <Share2 className="w-4 h-4" /> };

export default function AdminTasksPage() {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<DailyTask | null>(null);
  const [form, setForm] = useState({ title: "", task_type: "click" as "click" | "watch" | "share", url: "", status: "active" as "active" | "inactive" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase.from("daily_tasks").select("*").order("created_at");
        setTasks(data?.length ? data : MOCK_TASKS);
      } catch { setTasks(MOCK_TASKS); } finally { setLoading(false); }
    };
    load();
  }, []);

  const openEdit = (task: DailyTask) => {
    setEditingTask(task);
    setForm({ title: task.title, task_type: task.task_type, url: task.url || "", status: task.status });
    setShowForm(true);
  };

  const openAdd = () => {
    setEditingTask(null);
    setForm({ title: "", task_type: "click", url: "", status: "active" });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title: form.title, task_type: form.task_type, url: form.url || null, status: form.status };
      if (editingTask) {
        await supabase.from("daily_tasks").update(payload).eq("id", editingTask.id);
        setTasks((prev) => prev.map((t) => t.id === editingTask.id ? { ...t, ...payload } : t));
        toast.success("تم تحديث المهمة");
      } else {
        const { data } = await supabase.from("daily_tasks").insert({ ...payload, created_at: new Date().toISOString() }).select().single();
        if (data) setTasks((prev) => [...prev, data]);
        toast.success("تم إضافة المهمة");
      }
      setShowForm(false);
    } catch { toast.error("حدث خطأ"); } finally { setSaving(false); }
  };

  const toggleStatus = async (task: DailyTask) => {
    const newStatus = task.status === "active" ? "inactive" : "active";
    try {
      await supabase.from("daily_tasks").update({ status: newStatus }).eq("id", task.id);
      setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: newStatus } : t));
      toast.success(`تم ${newStatus === "active" ? "تفعيل" : "إيقاف"} المهمة`);
    } catch { toast.error("حدث خطأ"); }
  };

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";
  const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#EAECEF" };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("manageTasks")}</h1>
          <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>إدارة المهام اليومية للمستخدمين</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm" style={{ background: "#F3BA2F", color: "#0B0E11" }}>
          <Plus className="w-4 h-4" />{t("addTask")}
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl p-6" style={{ background: cardBg, border: "1px solid rgba(243,186,47,0.3)" }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>{editingTask ? "تعديل المهمة" : t("addTask")}</h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("taskTitle")}</label>
              <input type="text" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required
                className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("taskType")}</label>
              <select value={form.task_type} onChange={(e) => setForm((p) => ({ ...p, task_type: e.target.value as "click" | "watch" | "share" }))}
                className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}>
                <option value="click">زيارة رابط (click)</option>
                <option value="watch">مشاهدة فيديو (watch)</option>
                <option value="share">مشاركة (share)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "#848E9C" }}>{t("taskUrl")}</label>
              <input type="url" value={form.url} onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                placeholder="https://..."
                className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle} dir="ltr"
                onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl font-bold text-sm" style={{ background: "#F3BA2F", color: "#0B0E11" }}>
                {saving ? t("loading") : t("save")}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-xl text-sm" style={{ background: "rgba(255,255,255,0.05)", color: "#848E9C" }}>
                {t("cancel")}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 rounded-xl skeleton" />)}</div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
          {tasks.map((task, i) => (
            <div key={task.id} className="flex items-center gap-4 px-5 py-4"
              style={{ borderBottom: i < tasks.length - 1 ? `1px solid ${borderColor}` : "none", opacity: task.status === "inactive" ? 0.6 : 1 }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F" }}>
                {TASK_ICONS[task.task_type]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium" style={{ color: "#EAECEF" }}>{task.title}</p>
                {task.url && <p className="text-xs truncate font-mono" style={{ color: "#848E9C" }} dir="ltr">{task.url}</p>}
              </div>
              <span className={task.status === "active" ? "status-active" : "status-inactive"}>
                {task.status === "active" ? "نشطة" : "متوقفة"}
              </span>
              <div className="flex gap-2">
                <button onClick={() => openEdit(task)} className="p-2 rounded-lg" style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F" }}>
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => toggleStatus(task)} className="p-2 rounded-lg"
                  style={{ background: task.status === "active" ? "rgba(246,70,93,0.1)" : "rgba(14,203,129,0.1)", color: task.status === "active" ? "#F6465D" : "#0ECB81" }}>
                  <Power className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
