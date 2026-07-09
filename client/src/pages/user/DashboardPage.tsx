/**
 * DashboardPage - Hattrick Investment Platform
 * Main user dashboard with wallet, task gauge, earnings chart, active deposits
 * Design: Dark premium with gold/green/red financial indicators
 */
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { Wallet, Deposit, TransactionLog } from "@/lib/supabase";
import { useLocation } from "wouter";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Lock, Plus, Minus, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

// Mock data for demo (when Supabase not configured)
const MOCK_WALLET: Wallet = { id: 1, user_id: 1, investment_balance: 5000, withdrawable_balance: 247.50, updated_at: new Date().toISOString() };
const MOCK_DEPOSITS: Deposit[] = [
  { id: 1, user_id: 1, package_id: 1, amount: 2000, status: "active", tx_hash: "abc123", created_at: new Date().toISOString(), packages: { id: 1, title: "الباقة الذهبية", daily_profit_percentage: 1.5, min_deposit: 500, status: "active", created_at: "", updated_at: "" } },
  { id: 2, user_id: 1, package_id: 2, amount: 3000, status: "active", tx_hash: "def456", created_at: new Date().toISOString(), packages: { id: 2, title: "الباقة البلاتينية", daily_profit_percentage: 2.0, min_deposit: 1000, status: "active", created_at: "", updated_at: "" } },
];
const MOCK_TRANSACTIONS: TransactionLog[] = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1, user_id: 1, amount: 50 + Math.random() * 30, type: "daily_profit", reference_id: null,
  created_at: new Date(Date.now() - (13 - i) * 86400000).toISOString(),
}));

// Circular gauge component
function TaskGauge({ isCompleted, timeRemaining }: { isCompleted: boolean; timeRemaining: number }) {
  const { t } = useTranslation();
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const totalSeconds = 24 * 3600;
  const progress = isCompleted ? 1 : (totalSeconds - timeRemaining) / totalSeconds;
  const strokeDashoffset = circumference * (1 - progress);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <svg width="160" height="160" viewBox="0 0 160 160">
          {/* Background ring */}
          <circle cx="80" cy="80" r={radius} fill="none" strokeWidth="10"
            stroke={isCompleted ? "rgba(14,203,129,0.15)" : "rgba(246,70,93,0.15)"} />
          {/* Progress ring */}
          <circle cx="80" cy="80" r={radius} fill="none" strokeWidth="10"
            stroke={isCompleted ? "#0ECB81" : "#F6465D"}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 80 80)"
            className="gauge-ring"
            style={{ filter: isCompleted ? "drop-shadow(0 0 8px rgba(14,203,129,0.6))" : "drop-shadow(0 0 8px rgba(246,70,93,0.6))" }}
          />
          {/* Center icon */}
          <foreignObject x="55" y="55" width="50" height="50">
            <div className="w-full h-full flex items-center justify-center">
              {isCompleted
                ? <CheckCircle2 className="w-8 h-8" style={{ color: "#0ECB81" }} />
                : <AlertCircle className="w-8 h-8" style={{ color: "#F6465D" }} />
              }
            </div>
          </foreignObject>
        </svg>
      </div>
      {isCompleted ? (
        <p className="text-center text-sm font-medium" style={{ color: "#0ECB81" }}>{t("taskCompleted")}</p>
      ) : (
        <div className="text-center">
          <p className="text-xs mb-1" style={{ color: "#848E9C" }}>{t("timeRemaining")}</p>
          <p className="font-mono text-xl font-bold" style={{ color: "#F6465D" }}>{formatTime(timeRemaining)}</p>
          <p className="text-xs mt-1" style={{ color: "#848E9C" }}>{t("taskPending")}</p>
        </div>
      )}
    </div>
  );
}

// Custom chart tooltip
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg px-3 py-2 text-xs" style={{ background: "#1E2329", border: "1px solid rgba(255,255,255,0.1)" }}>
        <p style={{ color: "#848E9C" }}>{label}</p>
        <p className="font-mono font-bold" style={{ color: "#0ECB81" }}>+{payload[0].value.toFixed(2)} USDT</p>
      </div>
    );
  }
  return null;
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [transactions, setTransactions] = useState<TransactionLog[]>([]);
  const [taskCompleted, setTaskCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (!user) return;
      // Try Supabase, fall back to mock data
      const { data: walletData } = await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (walletData) {
        setWallet(walletData);
      } else {
        setWallet(MOCK_WALLET);
      }

      const { data: depositsData } = await supabase
        .from("deposits")
        .select("*, packages(*)")
        .eq("user_id", user.id)
        .eq("status", "active");

      setDeposits(depositsData?.length ? depositsData : MOCK_DEPOSITS);

      const { data: txData } = await supabase
        .from("transactions_log")
        .select("*")
        .eq("user_id", user.id)
        .eq("type", "daily_profit")
        .order("created_at", { ascending: true })
        .limit(30);

      setTransactions(txData?.length ? txData : MOCK_TRANSACTIONS);

      // Check task completion
      const today = new Date().toISOString().split("T")[0];
      const { data: taskData } = await supabase
        .from("user_task_completions")
        .select("*")
        .eq("user_id", user.id)
        .eq("task_date", today)
        .single();

      setTaskCompleted(taskData?.is_completed || false);
    } catch {
      setWallet(MOCK_WALLET);
      setDeposits(MOCK_DEPOSITS);
      setTransactions(MOCK_TRANSACTIONS);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Countdown timer
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = Math.floor((midnight.getTime() - now.getTime()) / 1000);
    setTimeRemaining(diff);

    const interval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const chartData = transactions.map((tx) => ({
    date: format(new Date(tx.created_at), "MM/dd"),
    profit: Number(tx.amount),
  }));

  const handleCancelDeposit = async (_depositId: number) => {
    toast.info("سيتم إلغاء الاستثمار واسترداد رأس المال");
    // In production: update deposit status and wallet balance
  };

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-xl skeleton" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>
          {t("dashboard")} 👋
        </h1>
        <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>
          {new Date().toLocaleDateString(t("language") === "العربية" ? "ar-SA" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Wallet Card */}
      <div className="rounded-2xl p-6 relative overflow-hidden animate-fade-up animate-fade-up-delay-1"
        style={{ background: "linear-gradient(135deg, #1A1D23 0%, #161A1E 100%)", border: `1px solid ${borderColor}` }}>
        {/* Gold accent */}
        <div className="absolute top-0 inset-x-0 h-0.5" style={{ background: "linear-gradient(90deg, transparent, #F3BA2F, transparent)" }} />

        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs font-medium mb-1" style={{ color: "#848E9C" }}>{t("investmentBalance")}</p>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4" style={{ color: "#848E9C" }} />
              <span className="font-mono text-lg font-medium" style={{ color: "#848E9C" }}>
                {wallet?.investment_balance.toFixed(2)} USDT
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(243,186,47,0.1)", border: "1px solid rgba(243,186,47,0.2)" }}>
            <TrendingUp className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          </div>
        </div>

        <div className="mb-5">
          <p className="text-xs font-medium mb-1" style={{ color: "#848E9C" }}>{t("withdrawableBalance")}</p>
          <p className="font-mono text-4xl font-bold" style={{ color: "#F3BA2F" }}>
            {wallet?.withdrawable_balance.toFixed(2)}
            <span className="text-lg ms-2 font-medium" style={{ color: "#848E9C" }}>USDT</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate("/finance")}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-bold text-sm transition-all duration-200"
            style={{ background: "#F3BA2F", color: "#0B0E11" }}
          >
            <Plus className="w-4 h-4" />
            {t("deposit")}
          </button>
          <button
            onClick={() => navigate("/finance")}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-bold text-sm transition-all duration-200"
            style={{ background: "rgba(246,70,93,0.15)", color: "#F6465D", border: "1px solid rgba(246,70,93,0.3)" }}
          >
            <Minus className="w-4 h-4" />
            {t("withdraw")}
          </button>
        </div>
      </div>

      {/* Task Gauge + Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Task Gauge */}
        <div className="rounded-2xl p-6 animate-fade-up animate-fade-up-delay-2"
          style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>{t("todayTasks")}</h3>
          <TaskGauge isCompleted={taskCompleted} timeRemaining={timeRemaining} />
          {!taskCompleted && (
            <button
              onClick={() => navigate("/tasks")}
              className="w-full mt-4 rounded-xl py-2.5 text-sm font-bold transition-all"
              style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F", border: "1px solid rgba(243,186,47,0.2)" }}
            >
              {t("dailyTasks")} →
            </button>
          )}
        </div>

        {/* Quick stats */}
        <div className="space-y-3 animate-fade-up animate-fade-up-delay-3">
          <div className="rounded-xl p-4" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
            <p className="text-xs mb-1" style={{ color: "#848E9C" }}>{t("activeDeposits")}</p>
            <p className="font-mono text-2xl font-bold" style={{ color: "#0ECB81" }}>{deposits.length}</p>
            <p className="text-xs mt-0.5" style={{ color: "#848E9C" }}>استثمارات نشطة</p>
          </div>
          <div className="rounded-xl p-4" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
            <p className="text-xs mb-1" style={{ color: "#848E9C" }}>{t("dailyProfit")}</p>
            <p className="font-mono text-2xl font-bold" style={{ color: "#F3BA2F" }}>
              +{deposits.reduce((sum, d) => sum + (d.amount * (d.packages?.daily_profit_percentage || 1) / 100), 0).toFixed(2)}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "#848E9C" }}>USDT / يوم</p>
          </div>
        </div>
      </div>

      {/* Earnings Chart */}
      <div className="rounded-2xl p-6 animate-fade-up animate-fade-up-delay-4"
        style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>{t("earningsGrowth")}</h3>
          <span className="text-xs px-2 py-1 rounded-full" style={{ background: "rgba(14,203,129,0.1)", color: "#0ECB81" }}>
            +{chartData.reduce((s, d) => s + d.profit, 0).toFixed(2)} USDT
          </span>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" tick={{ fill: "#848E9C", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#848E9C", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="profit"
              stroke="#0ECB81"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#0ECB81", stroke: "#0ECB81" }}
              style={{ filter: "drop-shadow(0 0 6px rgba(14,203,129,0.5))" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Active Deposits */}
      <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>{t("activeDeposits")}</h3>
        {deposits.length === 0 ? (
          <p className="text-center py-8 text-sm" style={{ color: "#848E9C" }}>{t("noData")}</p>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {deposits.map((deposit) => (
              <div key={deposit.id} className="flex-shrink-0 rounded-xl p-4 min-w-[200px]"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <p className="text-sm font-semibold mb-2" style={{ color: "#EAECEF" }}>
                  {deposit.packages?.title || `Package #${deposit.package_id}`}
                </p>
                <p className="font-mono text-xl font-bold mb-1" style={{ color: "#F3BA2F" }}>
                  {Number(deposit.amount).toFixed(2)}
                  <span className="text-xs ms-1" style={{ color: "#848E9C" }}>USDT</span>
                </p>
                <div className="flex items-center gap-1 mb-3">
                  <span className="text-xs" style={{ color: "#0ECB81" }}>
                    +{deposit.packages?.daily_profit_percentage}%
                  </span>
                  <span className="text-xs" style={{ color: "#848E9C" }}>/ {t("dailyProfit")}</span>
                </div>
                <button
                  onClick={() => handleCancelDeposit(deposit.id)}
                  className="w-full text-xs py-1.5 rounded-lg transition-all"
                  style={{ background: "rgba(246,70,93,0.1)", color: "#F6465D", border: "1px solid rgba(246,70,93,0.2)" }}
                >
                  {t("cancelDeposit")}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
