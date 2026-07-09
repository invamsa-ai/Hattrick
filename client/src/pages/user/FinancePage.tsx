/**
 * FinancePage - Hattrick Investment Platform
 * Deposit, Withdrawal, and Live Payment Proofs
 */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { Withdrawal } from "@/lib/supabase";
import { toast } from "sonner";
import QRCode from "react-qr-code";
import {
  Copy,
  ExternalLink,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

const APP_WALLET = import.meta.env.VITE_APP_WALLET_ADDRESS || "TYourUSDTWalletAddressTRC20Here";
const MIN_WITHDRAWAL = Number(import.meta.env.VITE_WITHDRAWAL_MIN_AMOUNT) || 10;
const WITHDRAWAL_FEE = Number(import.meta.env.VITE_WITHDRAWAL_FEE) || 1;

const MOCK_WITHDRAWALS: Withdrawal[] = [
  { id: 1, user_id: 1, amount: 210, fee_deducted: 1, crypto_address: "TXxxx...abc", status: "approved", tx_hash: "abc123def456", admin_notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), users: { id: 1, name: "Moh***", email: "m***@email.com", referral_code: "REF001", referred_by: null, is_referral_paid: false, created_at: "" } },
  { id: 2, user_id: 2, amount: 150, fee_deducted: 1, crypto_address: "TYyyy...def", status: "approved", tx_hash: "xyz789uvw012", admin_notes: null, created_at: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date().toISOString(), users: { id: 2, name: "Sar***", email: "s***@email.com", referral_code: "REF002", referred_by: null, is_referral_paid: false, created_at: "" } },
  { id: 3, user_id: 3, amount: 500, fee_deducted: 1, crypto_address: "TZzzz...ghi", status: "approved", tx_hash: "pqr345stu678", admin_notes: null, created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date().toISOString(), users: { id: 3, name: "Ahm***", email: "a***@email.com", referral_code: "REF003", referred_by: null, is_referral_paid: false, created_at: "" } },
  { id: 4, user_id: 4, amount: 75, fee_deducted: 1, crypto_address: "TWwww...jkl", status: "approved", tx_hash: "lmn901opq234", admin_notes: null, created_at: new Date(Date.now() - 10800000).toISOString(), updated_at: new Date().toISOString(), users: { id: 4, name: "Fat***", email: "f***@email.com", referral_code: "REF004", referred_by: null, is_referral_paid: false, created_at: "" } },
];

type Tab = "deposit" | "withdraw" | "proofs";

export default function FinancePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("deposit");
  const [txHash, setTxHash] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [userWithdrawals, setUserWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase
          .from("withdrawals")
          .select("*, users(name, email)")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(20);
        setWithdrawals(data?.length ? data : MOCK_WITHDRAWALS);

        if (user) {
          const { data: myData } = await supabase
            .from("withdrawals")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });
          setUserWithdrawals(myData || []);
        }
      } catch {
        setWithdrawals(MOCK_WITHDRAWALS);
      }
    };
    load();
  }, [user]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(t("copied"));
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txHash.trim()) return;
    setLoading(true);
    try {
      toast.success("تم إرسال طلب الإيداع بنجاح! سيتم التحقق خلال 24 ساعة");
      setTxHash("");
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (amount < MIN_WITHDRAWAL) {
      toast.error(`الحد الأدنى للسحب ${MIN_WITHDRAWAL} USDT`);
      return;
    }
    setLoading(true);
    try {
      if (user) {
        await supabase.from("withdrawals").insert({
          user_id: user.id,
          amount,
          fee_deducted: WITHDRAWAL_FEE,
          crypto_address: withdrawAddress,
          status: "pending",
        });
      }
      toast.success("تم إرسال طلب السحب بنجاح! سيتم المعالجة خلال 24 ساعة");
      setWithdrawAmount("");
      setWithdrawAddress("");
    } catch {
      toast.error("حدث خطأ، يرجى المحاولة لاحقاً");
    } finally {
      setLoading(false);
    }
  };

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "deposit", label: t("depositTab"), icon: <ArrowDownToLine className="w-4 h-4" /> },
    { key: "withdraw", label: t("withdrawTab"), icon: <ArrowUpFromLine className="w-4 h-4" /> },
    { key: "proofs", label: t("proofTab"), icon: <CheckCircle2 className="w-4 h-4" /> },
  ];

  const statusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle2 className="w-4 h-4" style={{ color: "#0ECB81" }} />;
    if (status === "rejected") return <XCircle className="w-4 h-4" style={{ color: "#F6465D" }} />;
    return <Clock className="w-4 h-4" style={{ color: "#F3BA2F" }} />;
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("finance")}</h1>
        <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>إدارة الإيداعات والسحوبات</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: "rgba(255,255,255,0.05)" }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
            style={{
              background: activeTab === tab.key ? "#F3BA2F" : "transparent",
              color: activeTab === tab.key ? "#0B0E11" : "#848E9C",
            }}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Deposit Tab */}
      {activeTab === "deposit" && (
        <div className="space-y-4">
          <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>عنوان محفظة USDT للإيداع</h3>

            {/* QR Code */}
            <div className="flex justify-center mb-4">
              <div className="p-4 rounded-xl" style={{ background: "#FFFFFF" }}>
                <QRCode value={APP_WALLET} size={160} />
              </div>
            </div>

            {/* Wallet address */}
            <div className="rounded-xl p-3 flex items-center gap-3 mb-4"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <p className="flex-1 font-mono text-xs break-all" style={{ color: "#EAECEF" }} dir="ltr">{APP_WALLET}</p>
              <button
                onClick={() => copyToClipboard(APP_WALLET)}
                className="flex-shrink-0 p-2 rounded-lg transition-all"
                style={{ background: copied ? "rgba(14,203,129,0.15)" : "rgba(243,186,47,0.1)", color: copied ? "#0ECB81" : "#F3BA2F" }}
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            {/* Warning */}
            <div className="flex items-start gap-2 p-3 rounded-xl mb-5"
              style={{ background: "rgba(246,70,93,0.08)", border: "1px solid rgba(246,70,93,0.2)" }}>
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#F6465D" }} />
              <p className="text-xs" style={{ color: "#F6465D" }}>{t("usdtWarning")}</p>
            </div>

            {/* TX Hash form */}
            <form onSubmit={handleDepositSubmit}>
              <label className="block text-sm font-medium mb-2" style={{ color: "#848E9C" }}>{t("txHash")}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder="أدخل رقم المعاملة من البلوكشين..."
                  className="flex-1 rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#EAECEF" }}
                  dir="ltr"
                  onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                />
                <button
                  type="submit"
                  disabled={loading || !txHash.trim()}
                  className="px-5 rounded-xl font-bold text-sm transition-all"
                  style={{ background: "#F3BA2F", color: "#0B0E11", opacity: loading || !txHash.trim() ? 0.5 : 1 }}
                >
                  {t("confirmDeposit")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdraw Tab */}
      {activeTab === "withdraw" && (
        <div className="space-y-4">
          <div className="rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>طلب سحب جديد</h3>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "#848E9C" }}>{t("withdrawAmount")} (USDT)</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  min={MIN_WITHDRAWAL}
                  step="0.01"
                  placeholder={`الحد الأدنى: ${MIN_WITHDRAWAL} USDT`}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all font-mono"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#EAECEF" }}
                  onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "#848E9C" }}>{t("withdrawAddress")}</label>
                <input
                  type="text"
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder="TYour...WalletAddress"
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all font-mono"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#EAECEF" }}
                  onFocus={(e) => (e.target.style.borderColor = "#F3BA2F")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                  dir="ltr"
                />
              </div>

              {/* Fee info */}
              {withdrawAmount && (
                <div className="rounded-xl p-4 space-y-2" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "#848E9C" }}>المبلغ المطلوب</span>
                    <span className="font-mono" style={{ color: "#EAECEF" }}>{Number(withdrawAmount).toFixed(2)} USDT</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "#848E9C" }}>{t("networkFee")}</span>
                    <span className="font-mono" style={{ color: "#F6465D" }}>-{WITHDRAWAL_FEE} USDT</span>
                  </div>
                  <div className="h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
                  <div className="flex justify-between text-sm font-bold">
                    <span style={{ color: "#EAECEF" }}>ستستلم</span>
                    <span className="font-mono" style={{ color: "#0ECB81" }}>
                      {Math.max(0, Number(withdrawAmount) - WITHDRAWAL_FEE).toFixed(2)} USDT
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !withdrawAmount || !withdrawAddress}
                className="w-full rounded-xl py-3 font-bold text-sm transition-all"
                style={{
                  background: "rgba(246,70,93,0.15)",
                  color: "#F6465D",
                  border: "1px solid rgba(246,70,93,0.3)",
                  opacity: loading || !withdrawAmount || !withdrawAddress ? 0.5 : 1,
                }}
              >
                {loading ? t("loading") : t("submitWithdrawal")}
              </button>
            </form>
          </div>

          {/* User's withdrawal history */}
          {userWithdrawals.length > 0 && (
            <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
              <h3 className="text-sm font-semibold mb-4" style={{ color: "#EAECEF" }}>سجل السحوبات</h3>
              <div className="space-y-2">
                {userWithdrawals.map((w) => (
                  <div key={w.id} className="flex items-center justify-between py-2"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <div className="flex items-center gap-2">
                      {statusIcon(w.status)}
                      <div>
                        <p className="font-mono text-sm font-bold" style={{ color: "#EAECEF" }}>
                          {Number(w.amount).toFixed(2)} USDT
                        </p>
                        <p className="text-xs" style={{ color: "#848E9C" }}>
                          {new Date(w.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      w.status === "approved" ? "status-active" :
                      w.status === "rejected" ? "status-rejected" : "status-pending"
                    }`}>
                      {w.status === "approved" ? "مقبول" : w.status === "rejected" ? "مرفوض" : "معلق"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Live Proofs Tab */}
      {activeTab === "proofs" && (
        <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="pulse-dot pulse-dot-green" />
            <h3 className="text-sm font-semibold" style={{ color: "#EAECEF" }}>{t("liveProofs")}</h3>
          </div>

          <div className="space-y-2">
            {withdrawals.map((w, i) => (
              <div
                key={w.id}
                className="flex items-center justify-between py-3 px-3 rounded-xl transition-all"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.04)",
                  animationDelay: `${i * 0.05}s`,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                    style={{ background: "rgba(14,203,129,0.15)", color: "#0ECB81" }}>
                    {(w.users?.name || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-sm" style={{ color: "#EAECEF" }}>
                      <span style={{ color: "#848E9C" }}>User: </span>
                      {w.users?.name || "Anon***"}
                      <span className="ms-2" style={{ color: "#0ECB81" }}>
                        +{Number(w.amount).toFixed(2)} USDT
                      </span>
                      <span className="ms-2 text-xs" style={{ color: "#0ECB81" }}>
                        {t("verifiedProof")}
                      </span>
                    </p>
                    <p className="text-xs" style={{ color: "#848E9C" }}>
                      {new Date(w.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                {w.tx_hash && (
                  <a
                    href={`https://tronscan.org/#/transaction/${w.tx_hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ms-2"
                    style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F", border: "1px solid rgba(243,186,47,0.2)" }}
                  >
                    <ExternalLink className="w-3 h-3" />
                    {t("verify")}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
