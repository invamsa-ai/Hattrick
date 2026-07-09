/**
 * AdminWithdrawalsPage - Hattrick Admin Dashboard
 * Manage pending withdrawals with approve/reject actions
 */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase";
import type { Withdrawal } from "@/lib/supabase";
import { toast } from "sonner";
import { CheckCircle2, XCircle, ExternalLink, Search, Clock } from "lucide-react";

const MOCK_WITHDRAWALS: Withdrawal[] = [
  { id: 1, user_id: 1, amount: 210, fee_deducted: 1, crypto_address: "TXxxx1234567890abcdef", status: "pending", tx_hash: null, admin_notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), users: { id: 1, name: "أحمد محمد", email: "ahmed@example.com", referral_code: "REF001", referred_by: null, is_referral_paid: true, created_at: "" } },
  { id: 2, user_id: 2, amount: 150, fee_deducted: 1, crypto_address: "TYyyy9876543210fedcba", status: "pending", tx_hash: null, admin_notes: null, created_at: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date().toISOString(), users: { id: 2, name: "سارة علي", email: "sara@example.com", referral_code: "REF002", referred_by: null, is_referral_paid: true, created_at: "" } },
  { id: 3, user_id: 3, amount: 500, fee_deducted: 1, crypto_address: "TZzzz1111222233334444", status: "pending", tx_hash: null, admin_notes: null, created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date().toISOString(), users: { id: 3, name: "محمد خالد", email: "moh@example.com", referral_code: "REF003", referred_by: null, is_referral_paid: false, created_at: "" } },
];

export default function AdminWithdrawalsPage() {
  const { t } = useTranslation();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [txHashInputs, setTxHashInputs] = useState<Record<number, string>>({});
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({});
  const [showApproveForm, setShowApproveForm] = useState<number | null>(null);
  const [showRejectForm, setShowRejectForm] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase
          .from("withdrawals")
          .select("*, users(name, email)")
          .eq("status", "pending")
          .order("created_at", { ascending: true });
        setWithdrawals(data?.length ? data : MOCK_WITHDRAWALS);
      } catch {
        setWithdrawals(MOCK_WITHDRAWALS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleApprove = async (id: number) => {
    const txHash = txHashInputs[id];
    if (!txHash?.trim()) {
      toast.error("يرجى إدخال رقم المعاملة (TxHash)");
      return;
    }
    setApprovingId(id);
    try {
      await supabase.from("withdrawals").update({
        status: "approved",
        tx_hash: txHash,
        updated_at: new Date().toISOString(),
      }).eq("id", id);

      setWithdrawals((prev) => prev.filter((w) => w.id !== id));
      setShowApproveForm(null);
      toast.success("تم قبول طلب السحب وتسجيل المعاملة بنجاح ✅");
    } catch {
      toast.error("حدث خطأ أثناء المعالجة");
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (id: number) => {
    const reason = rejectReasons[id];
    if (!reason?.trim()) {
      toast.error("يرجى إدخال سبب الرفض");
      return;
    }
    setRejectingId(id);
    try {
      await supabase.from("withdrawals").update({
        status: "rejected",
        admin_notes: reason,
        updated_at: new Date().toISOString(),
      }).eq("id", id);

      setWithdrawals((prev) => prev.filter((w) => w.id !== id));
      setShowRejectForm(null);
      toast.success("تم رفض طلب السحب وإشعار المستخدم");
    } catch {
      toast.error("حدث خطأ");
    } finally {
      setRejectingId(null);
    }
  };

  const filtered = withdrawals.filter((w) =>
    !search || w.users?.name?.toLowerCase().includes(search.toLowerCase()) ||
    w.users?.email?.toLowerCase().includes(search.toLowerCase()) ||
    w.crypto_address.toLowerCase().includes(search.toLowerCase())
  );

  const cardBg = "rgba(22, 26, 30, 0.9)";
  const borderColor = "rgba(255,255,255,0.08)";

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#EAECEF" }}>{t("manageWithdrawals")}</h1>
          <p className="text-sm mt-0.5" style={{ color: "#848E9C" }}>
            <span className="font-mono font-bold" style={{ color: "#F6465D" }}>{withdrawals.length}</span> طلب معلق
          </p>
        </div>
        <div className="relative">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#848E9C" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search")}
            className="rounded-xl ps-9 pe-4 py-2 text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#EAECEF", width: "220px" }}
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-32 rounded-xl skeleton" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-12 text-center" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
          <CheckCircle2 className="w-12 h-12 mx-auto mb-3" style={{ color: "#0ECB81" }} />
          <p style={{ color: "#848E9C" }}>لا توجد طلبات سحب معلقة</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((w) => (
            <div key={w.id} className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${borderColor}` }}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                    style={{ background: "rgba(243,186,47,0.1)", color: "#F3BA2F" }}>
                    {(w.users?.name || "U").charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: "#EAECEF" }}>{w.users?.name || "Unknown"}</p>
                    <p className="text-xs" style={{ color: "#848E9C" }}>{w.users?.email}</p>
                  </div>
                </div>
                <div className="text-end">
                  <p className="font-mono text-xl font-bold" style={{ color: "#F3BA2F" }}>
                    {Number(w.amount).toFixed(2)} USDT
                  </p>
                  <div className="flex items-center gap-1 justify-end mt-0.5">
                    <Clock className="w-3 h-3" style={{ color: "#848E9C" }} />
                    <p className="text-xs" style={{ color: "#848E9C" }}>{new Date(w.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Wallet address */}
              <div className="flex items-center gap-2 p-3 rounded-xl mb-4"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <p className="flex-1 font-mono text-xs break-all" style={{ color: "#EAECEF" }} dir="ltr">{w.crypto_address}</p>
                <a href={`https://tronscan.org/#/address/${w.crypto_address}`} target="_blank" rel="noopener noreferrer"
                  style={{ color: "#F3BA2F" }}>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Action buttons */}
              {!showApproveForm && !showRejectForm ? (
                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowApproveForm(w.id); setShowRejectForm(null); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition-all"
                    style={{ background: "rgba(14,203,129,0.15)", color: "#0ECB81", border: "1px solid rgba(14,203,129,0.3)" }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {t("approve")}
                  </button>
                  <button
                    onClick={() => { setShowRejectForm(w.id); setShowApproveForm(null); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition-all"
                    style={{ background: "rgba(246,70,93,0.15)", color: "#F6465D", border: "1px solid rgba(246,70,93,0.3)" }}
                  >
                    <XCircle className="w-4 h-4" />
                    {t("reject")}
                  </button>
                </div>
              ) : null}

              {/* Approve form */}
              {showApproveForm === w.id && (
                <div className="mt-3 space-y-3">
                  <input
                    type="text"
                    value={txHashInputs[w.id] || ""}
                    onChange={(e) => setTxHashInputs((prev) => ({ ...prev, [w.id]: e.target.value }))}
                    placeholder={t("enterTxHash")}
                    className="w-full rounded-xl px-4 py-3 text-sm outline-none font-mono"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(14,203,129,0.3)", color: "#EAECEF" }}
                    dir="ltr"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(w.id)}
                      disabled={approvingId === w.id}
                      className="flex-1 py-2.5 rounded-xl font-bold text-sm"
                      style={{ background: "#0ECB81", color: "#0B0E11" }}
                    >
                      {approvingId === w.id ? "جاري المعالجة..." : "تأكيد الموافقة ✅"}
                    </button>
                    <button onClick={() => setShowApproveForm(null)}
                      className="px-4 py-2.5 rounded-xl text-sm"
                      style={{ background: "rgba(255,255,255,0.05)", color: "#848E9C" }}>
                      إلغاء
                    </button>
                  </div>
                </div>
              )}

              {/* Reject form */}
              {showRejectForm === w.id && (
                <div className="mt-3 space-y-3">
                  <textarea
                    value={rejectReasons[w.id] || ""}
                    onChange={(e) => setRejectReasons((prev) => ({ ...prev, [w.id]: e.target.value }))}
                    placeholder={t("rejectionReason")}
                    rows={2}
                    className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(246,70,93,0.3)", color: "#EAECEF" }}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(w.id)}
                      disabled={rejectingId === w.id}
                      className="flex-1 py-2.5 rounded-xl font-bold text-sm"
                      style={{ background: "#F6465D", color: "#FFFFFF" }}
                    >
                      {rejectingId === w.id ? "جاري المعالجة..." : "تأكيد الرفض ❌"}
                    </button>
                    <button onClick={() => setShowRejectForm(null)}
                      className="px-4 py-2.5 rounded-xl text-sm"
                      style={{ background: "rgba(255,255,255,0.05)", color: "#848E9C" }}>
                      إلغاء
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
