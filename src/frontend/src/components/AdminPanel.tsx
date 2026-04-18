import {
  AlertTriangle,
  CheckCircle,
  Edit3,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ActionType, NotifType } from "../backend";
import type {
  ConsumerProfile,
  NotifStatus,
  NotificationRecord,
} from "../backend";
import {
  useConsumerProfiles,
  useGetActionLog,
  useGetNotificationLog,
  useIssueAction,
  useSendNotification,
  useUpdateConsumerProfile,
} from "../hooks/useConsumerData";
import { useGridStore } from "../store/grid";
import {
  getActionTypeLabel,
  getNotifStatusLabel,
  getNotifTypeLabel,
} from "../types/consumer";

/* ─── SMS Toast ─────────────────────────────────────────── */
function SmsDeliveredToast({ name, mobile }: { name: string; mobile: string }) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.8, opacity: 0, y: 20 }}
      className="flex items-start gap-3 p-4 rounded-xl font-mono"
      style={{
        background: "rgba(2, 6, 23, 0.96)",
        border: "1.5px solid rgba(34, 197, 94, 0.7)",
        boxShadow:
          "0 0 30px rgba(34, 197, 94, 0.4), 0 0 60px rgba(34, 197, 94, 0.15)",
        minWidth: 280,
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ duration: 0.6, repeat: 2 }}
        className="text-2xl"
      >
        📱
      </motion.div>
      <div>
        <p
          className="text-sm font-bold tracking-wider uppercase"
          style={{
            color: "#22c55e",
            textShadow: "0 0 10px rgba(34,197,94,0.6)",
          }}
        >
          SMS DELIVERED ✓
        </p>
        <p
          className="text-xs mt-0.5"
          style={{ color: "rgba(148,163,184,0.9)" }}
        >
          {name}
        </p>
        <p className="text-xs" style={{ color: "#22d3ee" }}>
          {mobile}
        </p>
        <p className="text-xs mt-1" style={{ color: "rgba(148,163,184,0.55)" }}>
          {new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
          IST
        </p>
      </div>
    </motion.div>
  );
}

function fireSmsToast(name: string, mobile: string) {
  toast.custom(() => <SmsDeliveredToast name={name} mobile={mobile} />, {
    duration: 5000,
    position: "top-right",
  });
}

/* ─── shared input style ─────────────────────────────── */
const inputSt = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(34,211,238,0.25)",
  borderRadius: 6,
  color: "#e2e8f0",
  padding: "5px 10px",
  fontSize: 12,
  fontFamily: "var(--font-mono, monospace)",
  outline: "none",
  width: "100%",
} as const;

/* ─── Edit Row Inline Form ─────────────────────────────── */
interface EditRowFormProps {
  profile: ConsumerProfile;
  onClose: () => void;
}
function EditRowForm({ profile, onClose }: EditRowFormProps) {
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [mobileNumber, setMobileNumber] = useState(profile.mobileNumber);
  const [email, setEmail] = useState(profile.email);
  const updateProfile = useUpdateConsumerProfile();
  const sendNotif = useSendNotification();

  function handleSave() {
    const changed = mobileNumber !== profile.mobileNumber;
    updateProfile.mutate(
      {
        meterId: profile.meterId,
        ownerName,
        mobileNumber,
        email,
        billId: profile.billId,
      },
      {
        onSuccess: async () => {
          if (changed && mobileNumber.trim()) {
            await sendNotif.mutateAsync({
              meterId: profile.meterId,
              notifType: NotifType.SmsOnRegister,
              message: `Welcome to AuraGrid! Your meter (${profile.billId}) is now registered. Mobile: ${mobileNumber}`,
            });
            fireSmsToast(ownerName, mobileNumber);
          }
          onClose();
        },
        onError: () => toast.error("Update failed. Please try again."),
      },
    );
  }

  const labelSt = {
    color: "rgba(148,163,184,0.6)",
    fontSize: 10,
    textTransform: "uppercase" as const,
    letterSpacing: "0.1em",
  };

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        background: "rgba(34,211,238,0.05)",
        borderTop: "1px solid rgba(34,211,238,0.2)",
        borderBottom: "1px solid rgba(34,211,238,0.2)",
      }}
    >
      <td
        colSpan={6}
        style={{ padding: "12px 16px" }}
        data-ocid="admin.edit_row"
      >
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
            <label htmlFor="edit-owner" style={labelSt}>
              Owner
            </label>
            <input
              id="edit-owner"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              style={inputSt}
              data-ocid="admin.owner_input"
            />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
            <label htmlFor="edit-mobile" style={labelSt}>
              Mobile (SMS triggers on change)
            </label>
            <input
              id="edit-mobile"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="+91-XXXXXXXXXX"
              style={inputSt}
              data-ocid="admin.mobile_input"
            />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
            <label htmlFor="edit-email" style={labelSt}>
              Email
            </label>
            <input
              id="edit-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputSt}
              data-ocid="admin.email_input"
            />
          </div>
          <div className="flex gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleSave}
              disabled={updateProfile.isPending}
              data-ocid="admin.save_button"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold font-mono uppercase"
              style={{
                background: "rgba(34,197,94,0.2)",
                border: "1px solid rgba(34,197,94,0.5)",
                color: "#22c55e",
                cursor: updateProfile.isPending ? "not-allowed" : "pointer",
                opacity: updateProfile.isPending ? 0.7 : 1,
              }}
            >
              <Send size={11} />
              {updateProfile.isPending ? "Saving..." : "Save & SMS"}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              data-ocid="admin.cancel_button"
              className="flex items-center gap-1 px-2 py-2 rounded-lg text-xs font-mono"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "rgba(148,163,184,0.7)",
                cursor: "pointer",
              }}
            >
              <X size={11} />
            </motion.button>
          </div>
        </div>
      </td>
    </motion.tr>
  );
}

/* ─── Action Modal ─────────────────────────────────────── */
interface ActionModalProps {
  profile: ConsumerProfile;
  onClose: () => void;
}
function ActionModal({ profile, onClose }: ActionModalProps) {
  const [actionType, setActionType] = useState<ActionType>(ActionType.Fine);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const issueAction = useIssueAction();
  const sendNotif = useSendNotification();

  const actionColors = {
    Fine: {
      bg: "rgba(234,179,8,0.15)",
      border: "rgba(234,179,8,0.5)",
      text: "#facc15",
    },
    Warning: {
      bg: "rgba(249,115,22,0.15)",
      border: "rgba(249,115,22,0.5)",
      text: "#fb923c",
    },
    Cutoff: {
      bg: "rgba(239,68,68,0.18)",
      border: "rgba(239,68,68,0.55)",
      text: "#f87171",
    },
  };
  const ac = actionColors[actionType];

  async function handleSubmit() {
    const amtNum: number | null =
      actionType === ActionType.Fine && amount
        ? Number.parseFloat(amount)
        : null;
    const msg =
      actionType === ActionType.Fine
        ? `NOTICE: A fine of ₹${amount} has been issued for meter ${profile.billId}. Reason: ${reason}`
        : actionType === ActionType.Warning
          ? `WARNING: Unusual consumption detected on meter ${profile.billId}. Reason: ${reason}`
          : `CUTOFF NOTICE: Power supply to meter ${profile.billId} has been disconnected. Reason: ${reason}`;

    await issueAction.mutateAsync({
      meterId: profile.meterId,
      actionType: actionType,
      amount: amtNum,
      reason,
    });
    await sendNotif.mutateAsync({
      meterId: profile.meterId,
      notifType: actionType as unknown as NotifType,
      message: msg,
    });
    fireSmsToast(profile.ownerName, profile.mobileNumber);
    onClose();
  }

  const modalInputSt = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 8,
    color: "#e2e8f0",
    padding: "8px 12px",
    fontSize: 13,
    fontFamily: "var(--font-mono, monospace)",
    outline: "none",
    width: "100%",
  } as const;

  const labelSt2 = { color: "rgba(148,163,184,0.55)" };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-ocid="action.dialog"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(8px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.88, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.88, y: 30 }}
        className="rounded-2xl p-6 w-full max-w-md mx-4"
        style={{
          background: "rgba(2,6,23,0.97)",
          border: `1.5px solid ${ac.border}`,
          boxShadow: `0 0 40px ${ac.bg}, 0 20px 60px rgba(0,0,0,0.5)`,
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p
              className="text-base font-display font-bold"
              style={{ color: ac.text }}
            >
              Issue Enforcement Action
            </p>
            <p
              className="text-xs font-mono mt-0.5"
              style={{ color: "rgba(148,163,184,0.6)" }}
            >
              {profile.ownerName} · {profile.billId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-ocid="action.close_button"
            style={{
              color: "rgba(148,163,184,0.5)",
              cursor: "pointer",
              background: "none",
              border: "none",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Action type selector */}
        <div className="flex gap-2 mb-4">
          {(
            [ActionType.Fine, ActionType.Warning, ActionType.Cutoff] as const
          ).map((t) => {
            const c = actionColors[t];
            return (
              <button
                type="button"
                key={t}
                data-ocid={`action.type_${t.toLowerCase()}`}
                onClick={() => setActionType(t)}
                className="flex-1 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition-smooth"
                style={{
                  background:
                    actionType === t ? c.bg : "rgba(255,255,255,0.03)",
                  border: `1px solid ${actionType === t ? c.border : "rgba(255,255,255,0.08)"}`,
                  color: actionType === t ? c.text : "rgba(148,163,184,0.5)",
                  cursor: "pointer",
                }}
              >
                {t}
              </button>
            );
          })}
        </div>

        {actionType === ActionType.Fine && (
          <div className="mb-3">
            <label
              htmlFor="fine-amount"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5"
              style={labelSt2}
            >
              Fine Amount (₹)
            </label>
            <input
              id="fine-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 5000"
              style={modalInputSt}
              data-ocid="action.amount_input"
            />
          </div>
        )}

        <div className="mb-5">
          <label
            htmlFor="action-reason"
            className="block text-xs font-mono uppercase tracking-wider mb-1.5"
            style={labelSt2}
          >
            Reason
          </label>
          <textarea
            id="action-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Enter reason for enforcement action..."
            style={{ ...modalInputSt, resize: "none" }}
            data-ocid="action.reason_textarea"
          />
        </div>

        <div className="flex gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            disabled={issueAction.isPending || !reason.trim()}
            data-ocid="action.confirm_button"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold font-mono text-sm uppercase tracking-wider"
            style={{
              background: ac.bg,
              border: `1px solid ${ac.border}`,
              color: ac.text,
              boxShadow: `0 0 16px ${ac.bg}`,
              cursor:
                issueAction.isPending || !reason.trim()
                  ? "not-allowed"
                  : "pointer",
              opacity: issueAction.isPending || !reason.trim() ? 0.6 : 1,
            }}
          >
            <Send size={14} />
            {issueAction.isPending ? "Sending..." : `Issue ${actionType} + SMS`}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            data-ocid="action.cancel_button"
            className="px-4 py-3 rounded-xl font-mono text-sm"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(148,163,184,0.6)",
              cursor: "pointer",
            }}
          >
            Cancel
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Consumer Registry Table ──────────────────────────── */
function ConsumerRegistry() {
  const { data: profiles = [], isLoading } = useConsumerProfiles();
  const { gridStatus } = useGridStore();
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [actionTarget, setActionTarget] = useState<ConsumerProfile | null>(
    null,
  );

  const theftMeterIds = new Set(
    gridStatus?.meters.filter((m) => m.theftDetected).map((m) => m.id) ?? [],
  );

  return (
    <>
      <AnimatePresence>
        {actionTarget && (
          <ActionModal
            profile={actionTarget}
            onClose={() => setActionTarget(null)}
          />
        )}
      </AnimatePresence>

      <div
        className="rounded-xl overflow-hidden"
        style={{
          border: "1px solid rgba(34,211,238,0.18)",
          background: "rgba(2,6,23,0.7)",
        }}
      >
        <div
          className="flex items-center gap-2 px-4 py-3"
          style={{ borderBottom: "1px solid rgba(34,211,238,0.12)" }}
        >
          <ShieldCheck size={14} style={{ color: "#22d3ee" }} />
          <span
            className="font-display font-bold text-sm"
            style={{ color: "#22d3ee" }}
          >
            Consumer Registry
          </span>
          <span
            className="ml-auto font-mono text-xs px-2 py-0.5 rounded-full"
            style={{
              background: "rgba(34,211,238,0.1)",
              border: "1px solid rgba(34,211,238,0.25)",
              color: "#22d3ee",
            }}
          >
            {profiles.length} consumers
          </span>
        </div>

        {isLoading ? (
          <div
            className="flex items-center justify-center py-10"
            data-ocid="admin.registry.loading_state"
          >
            <div
              className="w-5 h-5 rounded-full border-2 border-transparent animate-spin"
              style={{ borderTopColor: "#22d3ee" }}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table
              className="w-full text-xs font-mono"
              data-ocid="admin.registry.table"
            >
              <thead>
                <tr
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                >
                  {[
                    "Bill ID",
                    "Owner",
                    "Mobile",
                    "Email",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-2.5 uppercase tracking-wider"
                      style={{
                        color: "rgba(148,163,184,0.5)",
                        fontWeight: 600,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {profiles.map((p, i) => {
                  const isTheft = theftMeterIds.has(p.meterId);
                  const isEditing = editingId === p.meterId;
                  return (
                    <tr key={String(p.meterId)}>
                      <td colSpan={6} style={{ padding: 0 }}>
                        <table
                          style={{ width: "100%", borderCollapse: "collapse" }}
                        >
                          <tbody>
                            <motion.tr
                              data-ocid={`admin.registry.item.${i + 1}`}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.04 }}
                              style={{
                                borderBottom:
                                  "1px solid rgba(255,255,255,0.04)",
                                background: isTheft
                                  ? "rgba(239,68,68,0.07)"
                                  : "transparent",
                              }}
                            >
                              <td
                                className="px-4 py-3"
                                style={{ color: "#22d3ee", minWidth: 80 }}
                              >
                                {p.billId}
                              </td>
                              <td
                                className="px-4 py-3"
                                style={{ color: "#e2e8f0", minWidth: 100 }}
                              >
                                {p.ownerName}
                              </td>
                              <td
                                className="px-4 py-3"
                                style={{ minWidth: 120 }}
                              >
                                <span
                                  className="flex items-center gap-1.5"
                                  style={{ color: "#94a3b8" }}
                                >
                                  <Phone size={10} />
                                  {p.mobileNumber || "—"}
                                </span>
                              </td>
                              <td
                                className="px-4 py-3"
                                style={{ minWidth: 140 }}
                              >
                                <span
                                  className="flex items-center gap-1.5"
                                  style={{ color: "#94a3b8" }}
                                >
                                  <Mail size={10} />
                                  {p.email || "—"}
                                </span>
                              </td>
                              <td
                                className="px-4 py-3"
                                style={{ minWidth: 80 }}
                              >
                                {isTheft ? (
                                  <motion.span
                                    animate={{ opacity: [1, 0.6, 1] }}
                                    transition={{
                                      duration: 1.2,
                                      repeat: Number.POSITIVE_INFINITY,
                                    }}
                                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                                    style={{
                                      background: "rgba(239,68,68,0.15)",
                                      border: "1px solid rgba(239,68,68,0.4)",
                                      color: "#f87171",
                                    }}
                                  >
                                    <AlertTriangle size={9} />
                                    THEFT
                                  </motion.span>
                                ) : (
                                  <span
                                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                                    style={{
                                      background: "rgba(34,197,94,0.1)",
                                      border: "1px solid rgba(34,197,94,0.3)",
                                      color: "#4ade80",
                                    }}
                                  >
                                    <CheckCircle size={9} />
                                    Normal
                                  </span>
                                )}
                              </td>
                              <td
                                className="px-4 py-3"
                                style={{ minWidth: 120 }}
                              >
                                <div className="flex items-center gap-2">
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.92 }}
                                    data-ocid={`admin.edit_button.${i + 1}`}
                                    onClick={() =>
                                      setEditingId(isEditing ? null : p.meterId)
                                    }
                                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs"
                                    style={{
                                      background: "rgba(34,211,238,0.08)",
                                      border: "1px solid rgba(34,211,238,0.3)",
                                      color: "#22d3ee",
                                      cursor: "pointer",
                                    }}
                                  >
                                    <Edit3 size={10} />
                                    Edit
                                  </motion.button>
                                  {isTheft && (
                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.92 }}
                                      data-ocid={`admin.action_button.${i + 1}`}
                                      onClick={() => setActionTarget(p)}
                                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold"
                                      style={{
                                        background: "rgba(239,68,68,0.15)",
                                        border: "1px solid rgba(239,68,68,0.4)",
                                        color: "#f87171",
                                        cursor: "pointer",
                                      }}
                                    >
                                      <Zap size={10} />
                                      Enforce
                                    </motion.button>
                                  )}
                                </div>
                              </td>
                            </motion.tr>
                            <AnimatePresence>
                              {isEditing && (
                                <EditRowForm
                                  key={`edit-${String(p.meterId)}`}
                                  profile={p}
                                  onClose={() => setEditingId(null)}
                                />
                              )}
                            </AnimatePresence>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

/* ─── Notification History ─────────────────────────────── */
function NotificationHistory() {
  const { data: notifs = [], isLoading } = useGetNotificationLog();
  const sorted = [...notifs].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp),
  );

  function formatTs(ts: bigint) {
    return new Date(Number(ts / 1_000_000n)).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour12: false,
    });
  }

  const statusColors = {
    Delivered: {
      bg: "rgba(34,197,94,0.12)",
      border: "rgba(34,197,94,0.4)",
      text: "#4ade80",
      glow: "0 0 12px rgba(34,197,94,0.3)",
    },
    Pending: {
      bg: "rgba(234,179,8,0.1)",
      border: "rgba(234,179,8,0.35)",
      text: "#facc15",
      glow: "none",
    },
    Failed: {
      bg: "rgba(239,68,68,0.1)",
      border: "rgba(239,68,68,0.35)",
      text: "#f87171",
      glow: "none",
    },
  };

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        border: "1px solid rgba(139,92,246,0.2)",
        background: "rgba(2,6,23,0.7)",
      }}
    >
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ borderBottom: "1px solid rgba(139,92,246,0.12)" }}
      >
        <Phone size={14} style={{ color: "#a78bfa" }} />
        <span
          className="font-display font-bold text-sm"
          style={{ color: "#a78bfa" }}
        >
          Notification History
        </span>
        <span
          className="ml-auto font-mono text-xs px-2 py-0.5 rounded-full"
          style={{
            background: "rgba(139,92,246,0.1)",
            border: "1px solid rgba(139,92,246,0.25)",
            color: "#a78bfa",
          }}
        >
          {notifs.length} sent
        </span>
      </div>

      <div
        className="overflow-y-auto"
        style={{ maxHeight: 420 }}
        data-ocid="admin.notif.list"
      >
        {isLoading ? (
          <div
            className="flex items-center justify-center py-8"
            data-ocid="admin.notif.loading_state"
          >
            <div
              className="w-5 h-5 rounded-full border-2 border-transparent animate-spin"
              style={{ borderTopColor: "#a78bfa" }}
            />
          </div>
        ) : sorted.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-10 gap-2"
            data-ocid="admin.notif.empty_state"
          >
            <Send size={24} style={{ color: "rgba(148,163,184,0.25)" }} />
            <p
              className="font-mono text-xs"
              style={{ color: "rgba(148,163,184,0.4)" }}
            >
              No notifications sent yet
            </p>
          </div>
        ) : (
          <div
            className="flex flex-col"
            style={{ borderColor: "rgba(255,255,255,0.04)" }}
          >
            {sorted.map((n, i) => {
              const status = getNotifStatusLabel(n.status);
              const type = getNotifTypeLabel(n.notifType);
              const sc = statusColors[status];
              return (
                <motion.div
                  key={String(n.id)}
                  data-ocid={`admin.notif.item.${i + 1}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  className="flex items-start gap-3 px-4 py-3"
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    boxShadow: status === "Delivered" ? sc.glow : "none",
                  }}
                >
                  <div
                    className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5"
                    style={{
                      background: sc.bg,
                      border: `1px solid ${sc.border}`,
                    }}
                  >
                    <Phone size={12} style={{ color: sc.text }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="font-mono text-xs font-bold"
                        style={{ color: "#e2e8f0" }}
                      >
                        {n.ownerName}
                      </span>
                      <span
                        className="px-1.5 py-0.5 rounded text-xs font-mono font-semibold"
                        style={{
                          background: sc.bg,
                          color: sc.text,
                          border: `1px solid ${sc.border}`,
                        }}
                      >
                        {type}
                      </span>
                    </div>
                    <p
                      className="font-mono text-xs mt-0.5 truncate"
                      style={{ color: "#22d3ee" }}
                    >
                      {n.mobileNumber}
                    </p>
                    <p
                      className="text-xs mt-0.5 line-clamp-2"
                      style={{ color: "rgba(148,163,184,0.6)" }}
                    >
                      {n.message}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span
                        className="font-mono text-xs"
                        style={{ color: "rgba(148,163,184,0.4)" }}
                      >
                        {formatTs(n.timestamp)}
                      </span>
                      <span
                        className="flex items-center gap-1 text-xs font-mono font-semibold"
                        style={{ color: sc.text }}
                      >
                        {status === "Delivered" && <CheckCircle size={9} />}
                        {status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main AdminPanel ───────────────────────────────────── */
interface AdminPanelProps {
  onClose: () => void;
}

export function AdminPanel({ onClose }: AdminPanelProps) {
  const [tab, setTab] = useState<"registry" | "history">("registry");
  const { data: actions = [] } = useGetActionLog();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // suppress unused import warning
  void getActionTypeLabel;

  return (
    <motion.div
      data-ocid="admin.panel"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        zIndex: 90,
        width: "min(900px, 95vw)",
        overflowY: "auto",
        background: "rgba(2, 6, 23, 0.97)",
        borderLeft: "1px solid rgba(139, 92, 246, 0.3)",
        boxShadow: "-20px 0 80px rgba(0,0,0,0.6)",
        backdropFilter: "blur(24px)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-6 py-4 sticky top-0"
        style={{
          background: "rgba(2,6,23,0.95)",
          borderBottom: "1px solid rgba(139,92,246,0.2)",
          zIndex: 10,
          backdropFilter: "blur(20px)",
        }}
      >
        <div className="flex items-center gap-2.5 flex-1">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: "rgba(139,92,246,0.18)",
              border: "1px solid rgba(139,92,246,0.45)",
              boxShadow: "0 0 14px rgba(139,92,246,0.25)",
            }}
          >
            <ShieldCheck size={16} style={{ color: "#a78bfa" }} />
          </div>
          <div>
            <p
              className="font-display font-black text-base tracking-wider uppercase"
              style={{
                color: "#a78bfa",
                textShadow: "0 0 16px rgba(139,92,246,0.5)",
              }}
            >
              Admin Control Panel
            </p>
            <p
              className="font-mono text-xs"
              style={{ color: "rgba(148,163,184,0.5)" }}
            >
              AuraGrid 3D · Enforcement & Consumer Management
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <span
            className="font-mono text-xs px-2.5 py-1 rounded-full"
            style={{
              background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(239,68,68,0.3)",
              color: "#f87171",
            }}
          >
            {actions.length} actions issued
          </span>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          data-ocid="admin.close_button"
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(148,163,184,0.6)",
            cursor: "pointer",
          }}
        >
          <X size={16} />
        </motion.button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-6 pt-4 pb-0" data-ocid="admin.tabs">
        {(["registry", "history"] as const).map((t) => (
          <button
            type="button"
            key={t}
            data-ocid={`admin.tab.${t}`}
            onClick={() => setTab(t)}
            className="px-4 py-2 rounded-t-lg font-mono text-xs uppercase tracking-wider font-bold transition-smooth"
            style={{
              background:
                tab === t ? "rgba(139,92,246,0.15)" : "rgba(255,255,255,0.03)",
              border: `1px solid ${tab === t ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.06)"}`,
              borderBottom: "none",
              color: tab === t ? "#a78bfa" : "rgba(148,163,184,0.5)",
              cursor: "pointer",
            }}
          >
            {t === "registry" ? "Consumer Registry" : "Notification History"}
          </button>
        ))}
      </div>

      <div
        className="p-6 pt-4"
        style={{ borderTop: "1px solid rgba(139,92,246,0.15)", marginTop: -1 }}
      >
        <AnimatePresence mode="wait">
          {tab === "registry" ? (
            <motion.div
              key="registry"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ConsumerRegistry />
            </motion.div>
          ) : (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <NotificationHistory />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
