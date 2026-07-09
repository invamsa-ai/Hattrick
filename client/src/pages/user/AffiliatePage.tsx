/**
 * AffiliatePage - Hattrick Investment Platform
 * Referral codes, rank tracker, and team network with enhanced progress visualization
 * Design: Digital Gold in the Dark - Premium affiliate dashboard
 */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { User, MarketingRank } from "@/lib/supabase";
import { toast } from "sonner";
import { Copy, Share2, Users, Trophy, TrendingUp, Star, Zap, Target, Award } from "lucide-react";

const MOCK_RANKS: MarketingRank[] = [
  { id: 1, rank_name: "برونزي", required_active_referrals: 3, required_team_turnover: 1000, bonus_amount: 50, created_at: "" },
  { id: 2, rank_name: "فضي", required_active_referrals: 10, required_team_turnover: 5000, bonus_amount: 200, created_at: "" },
  { id: 3, rank_name: "ذهبي", required_active_referrals: 25, required_team_turnover: 15000, bonus_amount: 500, created_at: "" },
  { id: 4, rank_name: "بلاتيني", required_active_referrals: 50, required_team_turnover: 50000, bonus_amount: 2000, created_at: "" },
];

const MOCK_REFERRALS: User[] = [
  { id: 2, name: "أحمد محمد", email: "ahmed@example.com", referral_code: "REF002", referred_by: 1, is_referral_paid: true, created_at: new Date(Date.now() - 7 * 86400000).toISOString() },
  { id: 3, name: "سارة علي", email: "sara@example.com", referral_code: "REF003", referred_by: 1, is_referral_paid: true, created_at: new Date(Date.now() - 14 * 86400000).toISOString() },
  { id: 4, name: "محمد خالد", email: "moh@example.com", referral_code: "REF004", referred_by: 1, is_referral_paid: false, created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
];

const RANK_COLORS = ["#CD7F32", "#C0C0C0", "#F3BA2F", "#E5E4E2"];
const RANK_ICONS = ["🥉", "🥈", "🥇", "💎"];

interface ProgressItem {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
  icon: React.ReactNode;
  percentage: number;
}

export default function AffiliatePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [referralCode, setReferralCode] = useState("HATTRICK" + Math.random().toString(36).substring(2, 8).toUpperCase());
  const [ranks, setRanks] = useState<MarketingRank[]>([]);
  const [referrals, setReferrals] = useState<User[]>([]);
  const [currentRankIndex, setCurrentRankIndex] = useState(0);
  const [activeReferrals] = useState(3);
  const [teamTurnover] = useState(2500);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: ranksData } = await supabase.from("marketing_ranks").select("*").order("required_active_referrals");
        setRanks(ranksData?.length ? ranksData : MOCK_RANKS);

        if (user) {
          const { data: userData } = await supabase.from("users").select("referral_code").eq("id", user.id).single();
          if (userData?.referral_code) setReferralCode(userData.referral_code);

          const { data: refData } = await supabase.from("users").select("*").eq("referred_by", user.id);
          setReferrals(refData?.length ? refData : MOCK_REFERRALS);
        } else {
          setReferrals(MOCK_REFERRALS);
        }
      } catch {
        setRanks(MOCK_RANKS);
        setReferrals(MOCK_REFERRALS);
      }
    };
    load();
  }, [user]);

  useEffect(() => {
    const idx = ranks.reduce((best, rank, i) => {
      if (activeReferrals >= rank.required_active_referrals && teamTurnover >= rank.required_team_turnover) return i;
      return best;
    }, -1);
    setCurrentRankIndex(idx);
  }, [ranks, activeReferrals, teamTurnover]);

  const inviteLink = `${window.location.origin}/register?ref=${referralCode}`;
  const nextRank = ranks[currentRankIndex + 1];
  const currentRank = ranks[currentRankIndex];

  const copyCode = () => {
    navigator.clipboard.writeText(referralCode);
    toast.success(t("copied"));
  };

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    toast.success(t("copied"));
  };

  const shareLink = () => {
    if (navigator.share) {
      navigator.share({ title: "Hattrick", url: inviteLink });
    } else {
      copyLink();
    }
  };

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";

  // Progress items for next rank
  const progressItems: ProgressItem[] = nextRank ? [
    {
      label: t("activeReferrals"),
      current: activeReferrals,
      target: nextRank.required_active_referrals,
      unit: "عضو",
      color: "#F3BA2F",
      icon: <Users className="w-4 h-4" />,
      percentage: Math.min(100, (activeReferrals / nextRank.required_active_referrals) * 100),
    },
    {
      label: t("teamTurnover"),
      current: teamTurnover,
      target: nextRank.required_team_turnover,
      unit: "USDT",
      color: "#0ECB81",
      icon: <TrendingUp className="w-4 h-4" />,
      percentage: Math.min(100, (teamTurnover / nextRank.required_team_turnover) * 100),
    },
  ] : [];

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("affiliate")}</h1>
        <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>شارك وأكسب مع كل إحالة ناجحة</p>
      </div>

      {/* Referral Code Box */}
      <div
        className="rounded-2xl p-6 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, rgba(243,186,47,0.15) 0%, rgba(243,186,47,0.05) 100%)", border: "1px solid rgba(243,186,47,0.3)" }}
      >
        <div className="absolute top-0 inset-x-0 h-0.5" style={{ background: "linear-gradient(90deg, transparent, #F3BA2F, transparent)" }} />
        <p className="text-xs font-medium mb-2" style={{ color: "#848E9C" }}>{t("myReferralCode")}</p>
        <div className="flex items-center gap-3 mb-4">
          <p className="font-mono text-3xl font-bold tracking-widest" style={{ color: "#F3BA2F" }}>{referralCode}</p>
          <button onClick={copyCode} className="p-2 rounded-lg transition-all" style={{ background: "rgba(243,186,47,0.15)", color: "#F3BA2F" }}>
            <Copy className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs mb-2" style={{ color: "#848E9C" }}>{t("inviteLink")}</p>
        <div className="flex items-center gap-2 p-3 rounded-xl mb-4" style={{ background: "rgba(0,0,0,0.3)" }}>
          <p className="flex-1 font-mono text-xs truncate" style={{ color: "#EAECEF" }} dir="ltr">{inviteLink}</p>
          <button onClick={copyLink} className="flex-shrink-0 p-1.5 rounded-lg" style={{ background: "rgba(243,186,47,0.15)", color: "#F3BA2F" }}>
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={shareLink}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-3 font-bold text-sm transition-all hover:shadow-lg"
          style={{ background: "#F3BA2F", color: "#0B0E11" }}
        >
          <Share2 className="w-4 h-4" />
          {t("shareLink")}
        </button>
      </div>

      {/* Rank Progress Tracker */}
      <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center gap-2 mb-5">
          <Trophy className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>{t("myRank")}</h3>
        </div>

        {/* Current Rank Display */}
        <div className="flex items-center gap-4 mb-6 p-4 rounded-xl" style={{ background: "rgba(243,186,47,0.08)", border: "1px solid rgba(243,186,47,0.2)" }}>
          <div className="text-5xl">{currentRankIndex >= 0 ? RANK_ICONS[currentRankIndex] : "🔰"}</div>
          <div className="flex-1">
            <p className="text-lg font-bold" style={{ color: currentRankIndex >= 0 ? RANK_COLORS[currentRankIndex] : "#848E9C" }}>
              {currentRankIndex >= 0 ? currentRank?.rank_name : "مبتدئ"}
            </p>
            {currentRankIndex >= 0 && (
              <p className="text-xs mt-1" style={{ color: "#848E9C" }}>
                مكافأة الترقية: <span className="font-mono font-bold" style={{ color: "#0ECB81" }}>+{currentRank?.bonus_amount} USDT</span>
              </p>
            )}
          </div>
          {currentRankIndex < ranks.length - 1 && (
            <Zap className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          )}
        </div>

        {/* Progress to Next Rank */}
        {nextRank && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: "rgba(255,255,255,0.03)" }}>
              <Target className="w-4 h-4" style={{ color: "#F3BA2F" }} />
              <p className="text-xs font-medium" style={{ color: "#EAECEF" }}>
                الخطوة التالية: <span style={{ color: RANK_COLORS[currentRankIndex + 1] }}>{nextRank.rank_name} {RANK_ICONS[currentRankIndex + 1]}</span>
              </p>
            </div>

            {/* Progress Bars */}
            <div className="space-y-4">
              {progressItems.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div style={{ color: item.color }}>{item.icon}</div>
                      <span className="text-xs font-medium" style={{ color: "#EAECEF" }}>{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold" style={{ color: item.color }}>
                        {item.current} / {item.target}
                      </span>
                      <span className="text-xs" style={{ color: "#848E9C" }}>{item.unit}</span>
                    </div>
                  </div>

                  {/* Progress Bar with Gradient */}
                  <div className="relative h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                    <div
                      className="h-full rounded-full transition-all duration-700 relative"
                      style={{
                        width: `${item.percentage}%`,
                        background: `linear-gradient(90deg, ${item.color}, ${item.color}dd)`,
                        boxShadow: `0 0 12px ${item.color}40`,
                      }}
                    >
                      {item.percentage > 10 && (
                        <div className="absolute inset-0 opacity-50" style={{
                          background: `linear-gradient(90deg, transparent, white, transparent)`,
                          animation: "shimmer 2s infinite",
                        }} />
                      )}
                    </div>
                  </div>

                  {/* Percentage Display */}
                  <div className="flex justify-between text-xs">
                    <span style={{ color: "#848E9C" }}>التقدم</span>
                    <span className="font-mono font-bold" style={{ color: item.color }}>
                      {item.percentage.toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Milestone Info */}
            <div className="mt-4 p-3 rounded-lg" style={{ background: "rgba(14,203,129,0.08)", border: "1px solid rgba(14,203,129,0.2)" }}>
              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 mt-0.5" style={{ color: "#0ECB81" }} />
                <div className="text-xs" style={{ color: "#EAECEF" }}>
                  <p className="font-semibold mb-1">مكافأة الترقية:</p>
                  <p style={{ color: "#0ECB81" }} className="font-mono font-bold">+{nextRank.bonus_amount} USDT</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Ranks Overview */}
        <div className="mt-6 grid grid-cols-2 gap-2">
          {ranks.map((rank, i) => {
            const isAchieved = i <= currentRankIndex;
            return (
              <div key={rank.id} className="rounded-xl p-3 text-center transition-all"
                style={{
                  background: isAchieved ? `rgba(${i === 0 ? "205,127,50" : i === 1 ? "192,192,192" : i === 2 ? "243,186,47" : "229,228,226"},0.1)` : "rgba(255,255,255,0.03)",
                  border: `1px solid ${isAchieved ? RANK_COLORS[i] + "40" : "rgba(255,255,255,0.06)"}`,
                  boxShadow: isAchieved ? `0 0 12px ${RANK_COLORS[i]}20` : "none",
                }}>
                <p className="text-2xl mb-1">{RANK_ICONS[i]}</p>
                <p className="text-xs font-medium" style={{ color: isAchieved ? RANK_COLORS[i] : "#848E9C" }}>{rank.rank_name}</p>
                <p className="font-mono text-xs mt-1" style={{ color: "#0ECB81" }}>+{rank.bonus_amount}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Network Table */}
      <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5" style={{ color: "#F3BA2F" }} />
          <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>{t("myNetwork")}</h3>
          <span className="ms-auto text-xs px-2 py-0.5 rounded-full font-mono" style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F" }}>
            {referrals.length}
          </span>
        </div>

        {referrals.length === 0 ? (
          <div className="text-center py-8">
            <Users className="w-10 h-10 mx-auto mb-2" style={{ color: "#848E9C" }} />
            <p className="text-sm" style={{ color: "#848E9C" }}>لا يوجد أعضاء في شبكتك بعد</p>
            <p className="text-xs mt-1" style={{ color: "#848E9C" }}>شارك كود الإحالة لبناء فريقك</p>
          </div>
        ) : (
          <div className="space-y-2">
            {referrals.map((ref) => (
              <div key={ref.id} className="flex items-center justify-between py-3"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F" }}>
                    {ref.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: "#EAECEF" }}>{ref.name}</p>
                    <p className="text-xs" style={{ color: "#848E9C" }}>
                      {new Date(ref.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={ref.is_referral_paid ? "status-active" : "status-inactive"}>
                  {ref.is_referral_paid ? (
                    <><TrendingUp className="w-3 h-3" />{t("active")}</>
                  ) : (
                    <><Star className="w-3 h-3" />{t("inactive")}</>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
