/**
 * TasksPage - Hattrick Investment Platform
 * Daily tasks with countdown timers and completion tracking
 */
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { DailyTask } from "@/lib/supabase";
import { toast } from "sonner";
import { Link2, Play, Eye, Share2, CheckCircle2, Clock } from "lucide-react";

const MOCK_TASKS: DailyTask[] = [
  { id: 1, title: "زيارة الموقع الرسمي للمنصة", task_type: "click", url: "https://yieldvault.com", status: "active", created_at: new Date().toISOString() },
  { id: 2, title: "مشاهدة فيديو تعريفي بالمنصة", task_type: "watch", url: "https://youtube.com/watch?v=example", status: "active", created_at: new Date().toISOString() },
  { id: 3, title: "مشاركة رابط الإحالة على وسائل التواصل", task_type: "share", url: null, status: "active", created_at: new Date().toISOString() },
];

const TASK_DURATIONS: Record<string, number> = {
  click: 15,
  watch: 30,
  share: 10,
};

const TASK_ICONS = {
  click: <Link2 className="w-5 h-5" />,
  watch: <Eye className="w-5 h-5" />,
  share: <Share2 className="w-5 h-5" />,
};

const TASK_TYPE_LABELS: Record<string, string> = {
  click: "taskTypeClick",
  watch: "taskTypeWatch",
  share: "taskTypeShare",
};

interface TaskCardProps {
  task: DailyTask;
  isCompleted: boolean;
  onComplete: (taskId: number) => void;
}

function TaskCard({ task, isCompleted, onComplete }: TaskCardProps) {
  const { t } = useTranslation();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (countdown === null || countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => (c ?? 1) - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    if (countdown === 0 && running) {
      setRunning(false);
      onComplete(task.id);
    }
  }, [countdown, running, onComplete, task.id]);

  const handleExecute = () => {
    if (isCompleted || running) return;
    if (task.url) {
      window.open(task.url, "_blank");
    }
    const duration = TASK_DURATIONS[task.task_type] || 15;
    setCountdown(duration);
    setRunning(true);
  };

  const borderColor = isCompleted
    ? "rgba(14,203,129,0.2)"
    : running
    ? "rgba(243,186,47,0.3)"
    : "rgba(255,255,255,0.08)";

  const bgColor = isCompleted
    ? "rgba(14,203,129,0.05)"
    : "rgba(22, 26, 30, 0.9)";

  return (
    <div
      className="rounded-xl p-5 transition-all duration-300"
      style={{ background: bgColor, border: `1px solid ${borderColor}` }}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{
            background: isCompleted ? "rgba(14,203,129,0.15)" : "rgba(243,186,47,0.1)",
            color: isCompleted ? "#0ECB81" : "#F3BA2F",
          }}
        >
          {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : TASK_ICONS[task.task_type]}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: "rgba(255,255,255,0.05)", color: "#848E9C" }}
            >
              {t(TASK_TYPE_LABELS[task.task_type])}
            </span>
          </div>
          <p className="text-sm font-medium" style={{ color: "#EAECEF" }}>{task.title}</p>

          {/* Countdown */}
          {running && countdown !== null && countdown > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <Clock className="w-3.5 h-3.5" style={{ color: "#F3BA2F" }} />
              <span className="font-mono text-sm font-bold" style={{ color: "#F3BA2F" }}>
                {countdown}s
              </span>
              <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    background: "#F3BA2F",
                    width: `${(countdown / (TASK_DURATIONS[task.task_type] || 15)) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action button */}
        <button
          onClick={handleExecute}
          disabled={isCompleted || running}
          className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200"
          style={{
            background: isCompleted
              ? "rgba(14,203,129,0.1)"
              : running
              ? "rgba(243,186,47,0.1)"
              : "#F3BA2F",
            color: isCompleted ? "#0ECB81" : running ? "#F3BA2F" : "#0B0E11",
            border: isCompleted ? "1px solid rgba(14,203,129,0.3)" : running ? "1px solid rgba(243,186,47,0.3)" : "none",
            opacity: (isCompleted || running) ? 0.8 : 1,
          }}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              {t("taskDone")}
            </>
          ) : running ? (
            <>
              <Clock className="w-4 h-4 animate-spin" />
              {countdown}s
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              {t("executeTask")}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const { data } = await supabase.from("daily_tasks").select("*").eq("status", "active");
        setTasks(data?.length ? data : MOCK_TASKS);
      } catch {
        setTasks(MOCK_TASKS);
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, []);

  const handleComplete = useCallback(async (taskId: number) => {
    setCompletedTaskIds((prev) => {
      const next = new Set(prev);
      next.add(taskId);

      // Check if all tasks completed
      if (next.size >= tasks.length && tasks.length > 0) {
        toast.success(t("taskCompleted"), { duration: 5000 });
        // Mark day as completed in Supabase
        if (user) {
          const today = new Date().toISOString().split("T")[0];
          supabase.from("user_task_completions").upsert({
            user_id: user.id,
            task_date: today,
            is_completed: true,
            completed_at: new Date().toISOString(),
          }).then(() => {});
        }
      } else {
        toast.success(`✅ تم إتمام المهمة بنجاح!`);
      }
      return next;
    });
  }, [tasks.length, user, t]);

  const completedCount = completedTaskIds.size;
  const totalCount = tasks.length;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("dailyTasks")}</h1>
        <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>
          {t("completedTasks")} {completedCount} {t("of")} {totalCount}
        </p>
      </div>

      {/* Progress bar */}
      <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium" style={{ color: "#EAECEF" }}>{t("taskProgress")}</span>
          <span className="font-mono text-sm font-bold" style={{ color: progressPct === 100 ? "#0ECB81" : "#F3BA2F" }}>
            {progressPct.toFixed(0)}%
          </span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${progressPct}%`,
              background: progressPct === 100
                ? "linear-gradient(90deg, #0ECB81, #00ff9d)"
                : "linear-gradient(90deg, #F3BA2F, #FFD700)",
              boxShadow: progressPct === 100 ? "0 0 10px rgba(14,203,129,0.5)" : "0 0 10px rgba(243,186,47,0.5)",
            }}
          />
        </div>
        {progressPct === 100 && (
          <p className="text-center text-sm font-medium mt-3" style={{ color: "#0ECB81" }}>
            {t("taskCompleted")}
          </p>
        )}
      </div>

      {/* Task cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-xl skeleton" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isCompleted={completedTaskIds.has(task.id)}
              onComplete={handleComplete}
            />
          ))}
        </div>
      )}

      {/* Info card */}
      <div className="rounded-xl p-4" style={{ background: "rgba(243,186,47,0.05)", border: "1px solid rgba(243,186,47,0.15)" }}>
        <p className="text-xs" style={{ color: "#848E9C" }}>
          💡 أكمل جميع المهام اليومية للحصول على نسبة الربح اليومية 1% من إجمالي استثماراتك. تتجدد المهام كل 24 ساعة.
        </p>
      </div>
    </div>
  );
}
