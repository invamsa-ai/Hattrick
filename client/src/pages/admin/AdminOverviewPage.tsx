/**
 * AdminOverviewPage - Hattrick Admin Dashboard
 * System statistics and liquidity monitoring
 */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { TrendingUp, Users, ArrowDownUp, Gift, Activity } from "lucide-react";

const MOCK_STATS = {
  totalInvestment: 125750.50,
  pendingWithdrawals: 8,
  totalBonuses: 3420.00,
  activeUsersToday: 47,
};

const MOCK_CHART_DATA = [
  { name: "الإثنين", deposits: 4200, withdrawals: 1800 },
  { name: "الثلاثاء", deposits: 3800, withdrawals: 2100 },
  { name: "الأربعاء", deposits: 5600, withdrawals: 1500 },
  { name: "الخميس", deposits: 4900, withdrawals: 2800 },
  { name: "الجمعة", deposits: 6200, withdrawals: 3200 },
  { name: "السبت", deposits: 3100, withdrawals: 1200 },
  { name: "الأحد", deposits: 4500, withdrawals: 2000 },
];

const MOCK_PIE_DATA = [
  { name: "إيداعات", value: 125750 },
  { name: "سحوبات", value: 14600 },
  { name: "أرباح موزعة", value: 3420 },
];

const PIE_COLORS = ["#F3BA2F", "#F6465D", "#0ECB81"];

function StatCard({ icon, label, value, color, subtitle }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl p-5 relative overflow-hidden"
      style={{ background: "rgba(22, 26, 30, 0.9)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <div className="absolute top-0 inset-x-0 h-0.5" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium mb-2" style={{ color: "#848E9C" }}>{label}</p>
          <p className="font-mono text-2xl font-bold" style={{ color }}>{value}</p>
          {subtitle && <p className="text-xs mt-1" style={{ color: "#848E9C" }}>{subtitle}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20`, color }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(MOCK_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // Try to load real stats from Supabase
        const { data: wallets } = await supabase.from("wallets").select("investment_balance");
        const { data: pending } = await supabase.from("withdrawals").select("id").eq("status", "pending");
        const { data: bonuses } = await supabase.from("transactions_log").select("amount").in("type", ["referral_bonus", "rank_bonus"]);

        if (wallets) {
          setStats({
            totalInvestment: wallets.reduce((s, w) => s + Number(w.investment_balance), 0),
            pendingWithdrawals: pending?.length || 0,
            totalBonuses: bonuses?.reduce((s, b) => s + Number(b.amount), 0) || 0,
            activeUsersToday: 47,
          });
        }
      } catch {
        // Use mock data
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg px-3 py-2 text-xs" style={{ background: "#1E2329", border: "1px solid rgba(255,255,255,0.1)" }}>
          <p style={{ color: "#848E9C" }}>{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} className="font-mono" style={{ color: p.color }}>
              {p.name}: {p.value.toFixed(0)} USDT
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return <div className="space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-24 rounded-xl skeleton" />)}</div>;
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("adminOverview")}</h1>
        <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>مراقبة النظام والسيولة المالية</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          label={t("totalInvestment")}
          value={`$${stats.totalInvestment.toLocaleString("en", { minimumFractionDigits: 2 })}`}
          color="#F3BA2F"
          subtitle="USDT"
        />
        <StatCard
          icon={<ArrowDownUp className="w-5 h-5" />}
          label={t("pendingWithdrawals")}
          value={stats.pendingWithdrawals.toString()}
          color="#F6465D"
          subtitle="طلبات معلقة"
        />
        <StatCard
          icon={<Gift className="w-5 h-5" />}
          label={t("totalBonuses")}
          value={`$${stats.totalBonuses.toLocaleString("en", { minimumFractionDigits: 2 })}`}
          color="#0ECB81"
          subtitle="USDT موزعة"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          label={t("activeUsersToday")}
          value={stats.activeUsersToday.toString()}
          color="#6B8AFF"
          subtitle="مستخدم نشط"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Bar Chart */}
        <div className="xl:col-span-2 rounded-2xl p-5"
          style={{ background: "rgba(22, 26, 30, 0.9)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4" style={{ color: "#F3BA2F" }} />
            <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>الإيداعات مقابل السحوبات (آخر 7 أيام)</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_CHART_DATA} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: "#848E9C", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#848E9C", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#848E9C", fontSize: "12px" }} />
              <Bar dataKey="deposits" name="إيداعات" fill="#F3BA2F" radius={[4, 4, 0, 0]} />
              <Bar dataKey="withdrawals" name="سحوبات" fill="#F6465D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="rounded-2xl p-5"
          style={{ background: "rgba(22, 26, 30, 0.9)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>توزيع رأس المال</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={MOCK_PIE_DATA} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {MOCK_PIE_DATA.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [`${value.toLocaleString()} USDT`]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {MOCK_PIE_DATA.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                  <span style={{ color: "#848E9C" }}>{item.name}</span>
                </div>
                <span className="font-mono font-medium" style={{ color: "#EAECEF" }}>
                  {item.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
