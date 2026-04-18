import {
  AlertTriangle,
  CheckCircle,
  ClipboardCopy,
  CreditCard,
  Edit3,
  ExternalLink,
  Key,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ActionType, NotifType } from "../backend";
import type { ConsumerProfile } from "../backend";
import {
  useConsumerProfiles,
  useCreatePaymentSession,
  useGetActionLog,
  useGetNotificationLog,
  useGetPaymentSessions,
  useIssueAction,
  useSendNotification,
  useSetFast2SmsApiKey,
  useSetStripeSecretKey,
  useUpdateConsumerProfile,
} from "../hooks/useConsumerData";
import { useGridStore } from "../store/grid";
import type { PaymentSession } from "../types/consumer";
import { getNotifStatusLabel, getNotifTypeLabel } from "../types/consumer";

/* ─── SMS Delivered Toast ────────────────────────────────── */
function SmsToast({ name, mobile }: { name: string; mobile: string }) {
  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0, y: 16 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.85, opacity: 0 }}
      className="flex items-start gap-3 p-4 rounded-2xl font-mono"
      style={{
        background: "oklch(var(--card))",
        border: "1.5px solid oklch(0.82 0.12 142)",
        boxShadow:
          "0 8px 32px rgba(34,197,94,0.18), 0 2px 8px rgba(0,0,0,0.07)",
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
          style={{ color: "oklch(0.48 0.18 142)" }}
        >
          SMS DELIVERED ✓
        </p>
        <p className="text-xs mt-0.5 text-foreground">{name}</p>
        <p className="text-xs" style={{ color: "oklch(0.62 0.23 262)" }}>
          {mobile}
        </p>
        <p className="text-xs mt-1 text-muted-foreground">
          {new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
          IST
        </p>
      </div>
    </motion.div>
  );
}

function fireSmsToast(name: string, mobile: string) {
  toast.custom(() => <SmsToast name={name} mobile={mobile} />, {
    duration: 5000,
    position: "top-right",
  });
}

/* ─── API Config Section ──────────────────────────────────── */
function ApiConfigSection() {
  const [smsKey, setSmsKey] = useState("");
  const [stripeKey, setStripeKey] = useState("");
  const [smsSaved, setSmsSaved] = useState(false);
  const [stripeSaved, setStripeSaved] = useState(false);
  const setSmsApiKey = useSetFast2SmsApiKey();
  const setStripeSecretKey = useSetStripeSecretKey();

  function saveSmsKey() {
    if (!smsKey.trim()) {
      toast.error("Enter a valid Fast2SMS API key");
      return;
    }
    setSmsApiKey.mutate(smsKey, {
      onSuccess: () => {
        setSmsSaved(true);
        toast.success(
          "Fast2SMS API key saved! SMS notifications are now live.",
        );
        setTimeout(() => setSmsSaved(false), 3000);
      },
      onError: () => toast.error("Failed to save Fast2SMS key."),
    });
  }

  function saveStripeKey() {
    if (!stripeKey.trim()) {
      toast.error("Enter a valid Stripe Secret key");
      return;
    }
    setStripeSecretKey.mutate(stripeKey, {
      onSuccess: () => {
        setStripeSaved(true);
        toast.success(
          "Stripe key saved! GPay/UPI payment links are now active.",
        );
        setTimeout(() => setStripeSaved(false), 3000);
      },
      onError: () => toast.error("Failed to save Stripe key."),
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      data-ocid="consumers.config.section"
      className="rounded-2xl border p-5 mb-6"
      style={{
        background: "oklch(var(--card))",
        borderColor: "oklch(0.85 0.08 262)",
        borderLeftWidth: 3,
        borderLeftColor: "oklch(0.62 0.23 262)",
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: "oklch(0.95 0.04 262)",
            border: "1px solid oklch(0.85 0.08 262)",
          }}
        >
          <Key size={14} style={{ color: "oklch(0.62 0.23 262)" }} />
        </div>
        <div>
          <p className="font-display font-bold text-sm text-foreground">
            Live Integration Config
          </p>
          <p className="text-xs text-muted-foreground font-mono">
            Configure Fast2SMS + Stripe for live demo
          </p>
        </div>
        <span
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold"
          style={{
            background: "oklch(0.96 0.06 142)",
            border: "1px solid oklch(0.85 0.12 142)",
            color: "oklch(0.48 0.18 142)",
          }}
        >
          <motion.div
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: "oklch(0.48 0.18 142)" }}
          />
          Live Ready
        </span>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {/* SMS Key */}
        <div>
          <label
            htmlFor="sms-api-key"
            className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
          >
            Fast2SMS API Key
          </label>
          <div className="flex gap-2">
            <input
              id="sms-api-key"
              type="password"
              value={smsKey}
              onChange={(e) => setSmsKey(e.target.value)}
              placeholder="Fast2SMS API key..."
              data-ocid="consumers.config.sms_key_input"
              className="flex-1 px-3 py-2 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={saveSmsKey}
              data-ocid="consumers.config.sms_save_button"
              className="px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase border transition-smooth"
              style={{
                background: smsSaved
                  ? "oklch(0.96 0.06 142)"
                  : "oklch(0.95 0.04 262)",
                borderColor: smsSaved
                  ? "oklch(0.82 0.12 142)"
                  : "oklch(0.85 0.08 262)",
                color: smsSaved
                  ? "oklch(0.48 0.18 142)"
                  : "oklch(0.62 0.23 262)",
                cursor: "pointer",
              }}
            >
              {smsSaved ? "✓ Saved" : "Save"}
            </motion.button>
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-mono">
            Powers live SMS on fine/warning/cutoff actions
          </p>
        </div>

        {/* Stripe Key */}
        <div>
          <label
            htmlFor="stripe-secret-key"
            className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
          >
            Stripe Secret Key
          </label>
          <div className="flex gap-2">
            <input
              id="stripe-secret-key"
              type="password"
              value={stripeKey}
              onChange={(e) => setStripeKey(e.target.value)}
              placeholder="sk_live_... or sk_test_..."
              data-ocid="consumers.config.stripe_key_input"
              className="flex-1 px-3 py-2 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={saveStripeKey}
              data-ocid="consumers.config.stripe_save_button"
              className="px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase border transition-smooth"
              style={{
                background: stripeSaved
                  ? "oklch(0.96 0.06 142)"
                  : "oklch(0.95 0.04 78)",
                borderColor: stripeSaved
                  ? "oklch(0.82 0.12 142)"
                  : "oklch(0.85 0.1 78)",
                color: stripeSaved
                  ? "oklch(0.48 0.18 142)"
                  : "oklch(0.55 0.2 78)",
                cursor: "pointer",
              }}
            >
              {stripeSaved ? "✓ Saved" : "Save"}
            </motion.button>
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-mono">
            Enables GPay/UPI/Card payment collection
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Edit Consumer Modal ─────────────────────────────────── */
function EditModal({
  profile,
  onClose,
}: { profile: ConsumerProfile; onClose: () => void }) {
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [mobileNumber, setMobileNumber] = useState(profile.mobileNumber);
  const [email, setEmail] = useState(profile.email);
  const updateProfile = useUpdateConsumerProfile();
  const sendNotif = useSendNotification();

  async function handleSave() {
    const mobileChanged = mobileNumber !== profile.mobileNumber;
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
          if (mobileChanged && mobileNumber.trim()) {
            await sendNotif.mutateAsync({
              meterId: profile.meterId,
              notifType: NotifType.SmsOnRegister,
              message: `Welcome to AuraGrid! Your meter (${profile.billId}) is now registered. Mobile: ${mobileNumber}`,
            });
            fireSmsToast(ownerName, mobileNumber);
          } else {
            toast.success("Consumer profile updated.");
          }
          onClose();
        },
        onError: () => toast.error("Update failed. Please try again."),
      },
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-ocid="consumers.edit.dialog"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.3)",
        backdropFilter: "blur(6px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        className="rounded-2xl p-6 w-full max-w-md mx-4 bg-card border shadow-xl"
        style={{ borderColor: "oklch(0.85 0.08 262)" }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-display font-bold text-base text-foreground">
              Edit Consumer
            </p>
            <p className="text-xs font-mono text-muted-foreground mt-0.5">
              {profile.billId} · Meter #{String(profile.meterId)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-ocid="consumers.edit.close_button"
            className="p-1.5 rounded-lg hover:bg-muted transition-smooth text-muted-foreground"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-3 mb-5">
          <div>
            <label
              htmlFor="edit-name"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Owner Name
            </label>
            <input
              id="edit-name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              data-ocid="consumers.edit.owner_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
          </div>
          <div>
            <label
              htmlFor="edit-mobile"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Mobile Number{" "}
              <span style={{ color: "oklch(0.48 0.18 142)" }}>
                (SMS sent on change)
              </span>
            </label>
            <input
              id="edit-mobile"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="+91-XXXXXXXXXX"
              data-ocid="consumers.edit.mobile_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
          </div>
          <div>
            <label
              htmlFor="edit-email"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Email
            </label>
            <input
              id="edit-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-ocid="consumers.edit.email_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleSave}
            disabled={updateProfile.isPending}
            data-ocid="consumers.edit.save_button"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold font-mono text-xs uppercase tracking-wider border transition-smooth"
            style={{
              background: "oklch(0.96 0.06 142)",
              borderColor: "oklch(0.82 0.12 142)",
              color: "oklch(0.48 0.18 142)",
              cursor: updateProfile.isPending ? "not-allowed" : "pointer",
              opacity: updateProfile.isPending ? 0.7 : 1,
            }}
          >
            <Send size={13} />
            {updateProfile.isPending ? "Saving..." : "Save & Send SMS"}
          </motion.button>
          <button
            type="button"
            onClick={onClose}
            data-ocid="consumers.edit.cancel_button"
            className="px-4 py-3 rounded-xl font-mono text-xs border hover:bg-muted transition-smooth text-muted-foreground"
            style={{ borderColor: "oklch(var(--border))" }}
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Action Modal (Fine / Warning / Cutoff) ──────────────── */
const ACTION_COLORS = {
  Fine: {
    bg: "oklch(0.96 0.05 78)",
    border: "oklch(0.80 0.12 78)",
    text: "oklch(0.52 0.22 78)",
    label: "Fine",
  },
  Warning: {
    bg: "oklch(0.96 0.04 48)",
    border: "oklch(0.80 0.12 48)",
    text: "oklch(0.52 0.20 48)",
    label: "Warning",
  },
  Cutoff: {
    bg: "oklch(0.97 0.03 25)",
    border: "oklch(0.82 0.10 25)",
    text: "oklch(0.50 0.20 25)",
    label: "Cutoff",
  },
} as const;

function ActionModal({
  profile,
  initialAction,
  onClose,
}: {
  profile: ConsumerProfile;
  initialAction: ActionType;
  onClose: () => void;
}) {
  const [actionType, setActionType] = useState<ActionType>(initialAction);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [smsStatus, setSmsStatus] = useState<
    "idle" | "sending" | "sent" | "failed"
  >("idle");
  const issueAction = useIssueAction();
  const sendNotif = useSendNotification();

  const c = ACTION_COLORS[actionType];

  async function handleSubmit() {
    if (!reason.trim()) return;
    setSmsStatus("sending");
    const amtNum =
      actionType === ActionType.Fine && amount
        ? Number.parseFloat(amount)
        : null;
    const msg =
      actionType === ActionType.Fine
        ? `NOTICE: Fine of ₹${amount} issued for meter ${profile.billId}. Reason: ${reason}`
        : actionType === ActionType.Warning
          ? `WARNING: Anomaly detected on meter ${profile.billId}. Reason: ${reason}`
          : `CUTOFF NOTICE: Power to meter ${profile.billId} disconnected. Reason: ${reason}`;

    try {
      await issueAction.mutateAsync({
        meterId: profile.meterId,
        actionType,
        amount: amtNum,
        reason,
      });
      await sendNotif.mutateAsync({
        meterId: profile.meterId,
        notifType: actionType as unknown as NotifType,
        message: msg,
      });
      setSmsStatus("sent");
      fireSmsToast(profile.ownerName, profile.mobileNumber);
      setTimeout(onClose, 1200);
    } catch {
      setSmsStatus("failed");
      toast.error("Action failed. Please retry.");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-ocid="consumers.action.dialog"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.3)",
        backdropFilter: "blur(6px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 24 }}
        className="rounded-2xl p-6 w-full max-w-md mx-4 bg-card border shadow-xl"
        style={{ borderColor: c.border }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-display font-bold text-base text-foreground">
              Issue Enforcement
            </p>
            <p className="text-xs font-mono text-muted-foreground mt-0.5">
              {profile.ownerName} · {profile.billId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-ocid="consumers.action.close_button"
            className="p-1.5 rounded-lg hover:bg-muted transition-smooth text-muted-foreground"
          >
            <X size={16} />
          </button>
        </div>

        {/* Action type selector */}
        <div className="flex gap-2 mb-4">
          {(
            [ActionType.Fine, ActionType.Warning, ActionType.Cutoff] as const
          ).map((t) => {
            const tc = ACTION_COLORS[t];
            return (
              <button
                type="button"
                key={t}
                data-ocid={`consumers.action.type_${t.toLowerCase()}`}
                onClick={() => setActionType(t)}
                className="flex-1 py-2 rounded-xl text-xs font-bold font-mono uppercase tracking-wider border transition-smooth"
                style={{
                  background: actionType === t ? tc.bg : "oklch(var(--muted))",
                  borderColor:
                    actionType === t ? tc.border : "oklch(var(--border))",
                  color:
                    actionType === t
                      ? tc.text
                      : "oklch(var(--muted-foreground))",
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
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Fine Amount (₹)
            </label>
            <input
              id="fine-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 5000"
              data-ocid="consumers.action.amount_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
          </div>
        )}

        <div className="mb-5">
          <label
            htmlFor="action-reason"
            className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
          >
            Reason
          </label>
          <textarea
            id="action-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Enter reason for enforcement action..."
            data-ocid="consumers.action.reason_textarea"
            className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono resize-none"
            style={{ borderColor: "oklch(var(--border))", outline: "none" }}
          />
        </div>

        {/* SMS status badge */}
        <AnimatePresence>
          {smsStatus === "sent" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl mb-3 text-xs font-mono font-semibold"
              style={{
                background: "oklch(0.96 0.06 142)",
                border: "1px solid oklch(0.82 0.12 142)",
                color: "oklch(0.48 0.18 142)",
              }}
              data-ocid="consumers.action.success_state"
            >
              <CheckCircle size={13} /> Live SMS Sent ✓
            </motion.div>
          )}
          {smsStatus === "failed" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl mb-3 text-xs font-mono font-semibold"
              style={{
                background: "oklch(0.97 0.03 25)",
                border: "1px solid oklch(0.82 0.1 25)",
                color: "oklch(0.50 0.20 25)",
              }}
              data-ocid="consumers.action.error_state"
            >
              <AlertTriangle size={13} /> SMS Failed — check API key
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleSubmit}
            disabled={issueAction.isPending || !reason.trim()}
            data-ocid="consumers.action.confirm_button"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold font-mono text-sm uppercase tracking-wider border transition-smooth"
            style={{
              background: c.bg,
              borderColor: c.border,
              color: c.text,
              cursor:
                issueAction.isPending || !reason.trim()
                  ? "not-allowed"
                  : "pointer",
              opacity: issueAction.isPending || !reason.trim() ? 0.6 : 1,
            }}
          >
            <Send size={14} />
            {issueAction.isPending
              ? "Sending..."
              : smsStatus === "sending"
                ? "Sending SMS..."
                : `Issue ${actionType} + SMS`}
          </motion.button>
          <button
            type="button"
            onClick={onClose}
            data-ocid="consumers.action.cancel_button"
            className="px-4 py-3 rounded-xl font-mono text-sm border hover:bg-muted transition-smooth text-muted-foreground"
            style={{ borderColor: "oklch(var(--border))" }}
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Consumer Registry Table ─────────────────────────────── */
function ConsumerTable({
  profiles,
  theftIds,
  isLoading,
}: { profiles: ConsumerProfile[]; theftIds: Set<bigint>; isLoading: boolean }) {
  const [editTarget, setEditTarget] = useState<ConsumerProfile | null>(null);
  const [actionTarget, setActionTarget] = useState<{
    profile: ConsumerProfile;
    type: ActionType;
  } | null>(null);

  if (isLoading) {
    return (
      <div
        className="flex justify-center py-12"
        data-ocid="consumers.table.loading_state"
      >
        <div
          className="w-7 h-7 rounded-full border-2 border-transparent animate-spin"
          style={{ borderTopColor: "oklch(0.62 0.23 262)" }}
        />
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div
        className="flex flex-col items-center py-16 rounded-2xl border"
        data-ocid="consumers.table.empty_state"
        style={{
          background: "oklch(var(--card))",
          borderColor: "oklch(var(--border))",
        }}
      >
        <Users size={36} className="text-muted-foreground opacity-30 mb-3" />
        <p className="font-display font-semibold text-muted-foreground">
          No consumers registered yet
        </p>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {editTarget && (
          <EditModal profile={editTarget} onClose={() => setEditTarget(null)} />
        )}
        {actionTarget && (
          <ActionModal
            profile={actionTarget.profile}
            initialAction={actionTarget.type}
            onClose={() => setActionTarget(null)}
          />
        )}
      </AnimatePresence>

      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          background: "oklch(var(--card))",
          borderColor: "oklch(var(--border))",
        }}
      >
        <div className="overflow-x-auto">
          <table
            className="w-full text-xs"
            data-ocid="consumers.registry.table"
          >
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid oklch(var(--border))",
                  background: "oklch(0.97 0.02 262)",
                }}
              >
                {[
                  "Bill ID",
                  "Owner Name",
                  "Mobile",
                  "Email",
                  "Meter",
                  "Status",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 font-mono uppercase tracking-wider text-muted-foreground font-semibold whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {profiles.map((p, i) => {
                const isTheft = theftIds.has(p.meterId);
                return (
                  <motion.tr
                    key={String(p.meterId)}
                    data-ocid={`consumers.registry.item.${i + 1}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.4) }}
                    style={{
                      borderBottom: "1px solid oklch(var(--border))",
                      background: isTheft
                        ? "oklch(0.985 0.015 25)"
                        : "transparent",
                    }}
                    className="hover:bg-muted/40 transition-smooth"
                  >
                    <td
                      className="px-4 py-3 font-mono font-semibold whitespace-nowrap"
                      style={{ color: "oklch(0.62 0.23 262)" }}
                    >
                      {p.billId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                      {p.ownerName || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 font-mono text-muted-foreground">
                        <Phone
                          size={10}
                          style={{
                            color: "oklch(0.62 0.23 262)",
                            flexShrink: 0,
                          }}
                        />
                        {p.mobileNumber || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 font-mono text-muted-foreground">
                        <Mail
                          size={10}
                          style={{
                            color: "oklch(0.62 0.23 262)",
                            flexShrink: 0,
                          }}
                        />
                        <span className="truncate max-w-[140px]">
                          {p.email || "—"}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">
                      #{String(p.meterId)}
                    </td>
                    <td className="px-4 py-3">
                      {isTheft ? (
                        <motion.span
                          animate={{ opacity: [1, 0.6, 1] }}
                          transition={{
                            duration: 1.2,
                            repeat: Number.POSITIVE_INFINITY,
                          }}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-semibold whitespace-nowrap"
                          style={{
                            background: "oklch(0.96 0.04 25)",
                            border: "1px solid oklch(0.82 0.1 25)",
                            color: "oklch(0.50 0.20 25)",
                          }}
                        >
                          <AlertTriangle size={9} /> THEFT
                        </motion.span>
                      ) : (
                        <span
                          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono whitespace-nowrap"
                          style={{
                            background: "oklch(0.96 0.04 142)",
                            border: "1px solid oklch(0.85 0.1 142)",
                            color: "oklch(0.48 0.18 142)",
                          }}
                        >
                          <CheckCircle size={9} /> Normal
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setEditTarget(p)}
                          data-ocid={`consumers.registry.edit_button.${i + 1}`}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-smooth hover:bg-muted whitespace-nowrap"
                          style={{
                            borderColor: "oklch(0.85 0.08 262)",
                            color: "oklch(0.62 0.23 262)",
                            background: "oklch(0.97 0.02 262)",
                            cursor: "pointer",
                          }}
                        >
                          <Edit3 size={10} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActionTarget({
                              profile: p,
                              type: ActionType.Fine,
                            })
                          }
                          data-ocid={`consumers.registry.fine_button.${i + 1}`}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-smooth whitespace-nowrap"
                          style={{
                            background: "oklch(0.96 0.05 78)",
                            borderColor: "oklch(0.80 0.12 78)",
                            color: "oklch(0.52 0.22 78)",
                            cursor: "pointer",
                          }}
                        >
                          <Zap size={10} /> Fine
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActionTarget({
                              profile: p,
                              type: ActionType.Warning,
                            })
                          }
                          data-ocid={`consumers.registry.warning_button.${i + 1}`}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-smooth whitespace-nowrap"
                          style={{
                            background: "oklch(0.96 0.04 48)",
                            borderColor: "oklch(0.80 0.12 48)",
                            color: "oklch(0.52 0.20 48)",
                            cursor: "pointer",
                          }}
                        >
                          <AlertTriangle size={10} /> Warn
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActionTarget({
                              profile: p,
                              type: ActionType.Cutoff,
                            })
                          }
                          data-ocid={`consumers.registry.cutoff_button.${i + 1}`}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-smooth whitespace-nowrap"
                          style={{
                            background: "oklch(0.97 0.03 25)",
                            borderColor: "oklch(0.82 0.10 25)",
                            color: "oklch(0.50 0.20 25)",
                            cursor: "pointer",
                          }}
                        >
                          <X size={10} /> Cutoff
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ─── Payment Collection Section ─────────────────────────── */
function PaymentSection({ profiles }: { profiles: ConsumerProfile[] }) {
  const [selectedBillId, setSelectedBillId] = useState("");
  const [amountINR, setAmountINR] = useState("");
  const [generatedSession, setGeneratedSession] =
    useState<PaymentSession | null>(null);
  const createPayment = useCreatePaymentSession();

  async function handleGenerate() {
    const profile = profiles.find((p) => p.billId === selectedBillId);
    if (!profile) {
      toast.error("Select a consumer");
      return;
    }
    if (!amountINR || Number(amountINR) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    const session = await createPayment.mutateAsync({
      meterId: String(profile.meterId),
      amountINR: Number(amountINR),
      billId: profile.billId,
      consumerName: profile.ownerName,
    });
    setGeneratedSession(session);
  }

  function copyLink() {
    if (generatedSession) {
      void navigator.clipboard.writeText(generatedSession.checkoutUrl);
      toast.success("Payment link copied!");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="rounded-2xl border p-5"
      style={{
        background: "oklch(var(--card))",
        borderColor: "oklch(0.85 0.1 78)",
        borderLeftWidth: 3,
        borderLeftColor: "oklch(0.55 0.2 78)",
      }}
      data-ocid="consumers.payment.section"
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: "oklch(0.96 0.05 78)",
            border: "1px solid oklch(0.82 0.1 78)",
          }}
        >
          <CreditCard size={14} style={{ color: "oklch(0.52 0.22 78)" }} />
        </div>
        <div>
          <p className="font-display font-bold text-sm text-foreground">
            Collect Fine Payment
          </p>
          <p className="text-xs text-muted-foreground font-mono">
            GPay / UPI / Card via Stripe Checkout
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <div>
          <label
            htmlFor="payment-consumer"
            className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
          >
            Select Consumer
          </label>
          <select
            id="payment-consumer"
            value={selectedBillId}
            onChange={(e) => setSelectedBillId(e.target.value)}
            data-ocid="consumers.payment.consumer_select"
            className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
            style={{ borderColor: "oklch(var(--border))", outline: "none" }}
          >
            <option value="">— Select consumer —</option>
            {profiles.map((p) => (
              <option key={String(p.meterId)} value={p.billId}>
                {p.ownerName} ({p.billId})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="payment-amount"
            className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
          >
            Fine Amount (₹)
          </label>
          <input
            id="payment-amount"
            type="number"
            value={amountINR}
            onChange={(e) => setAmountINR(e.target.value)}
            placeholder="e.g. 5000"
            data-ocid="consumers.payment.amount_input"
            className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
            style={{ borderColor: "oklch(var(--border))", outline: "none" }}
          />
        </div>
        <div className="flex items-end">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleGenerate}
            disabled={createPayment.isPending || !selectedBillId || !amountINR}
            data-ocid="consumers.payment.generate_button"
            className="w-full py-2.5 rounded-xl font-bold font-mono text-xs uppercase tracking-wider border transition-smooth"
            style={{
              background: "oklch(0.96 0.05 78)",
              borderColor: "oklch(0.80 0.12 78)",
              color: "oklch(0.52 0.22 78)",
              cursor: !selectedBillId || !amountINR ? "not-allowed" : "pointer",
              opacity: !selectedBillId || !amountINR ? 0.6 : 1,
            }}
          >
            {createPayment.isPending
              ? "Generating..."
              : "Generate Payment Link"}
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {generatedSession && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-xl border"
            style={{
              background: "oklch(0.97 0.02 142)",
              borderColor: "oklch(0.85 0.1 142)",
            }}
            data-ocid="consumers.payment.success_state"
          >
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle
                size={14}
                style={{ color: "oklch(0.48 0.18 142)" }}
              />
              <p
                className="font-bold text-sm font-mono"
                style={{ color: "oklch(0.48 0.18 142)" }}
              >
                GPay / UPI / Card Payment Link Ready
              </p>
            </div>
            <p className="text-xs font-mono text-muted-foreground mb-1">
              {generatedSession.consumerName} · ₹
              {generatedSession.amountINR.toLocaleString("en-IN")}
            </p>
            <div
              className="flex items-center gap-2 p-2.5 rounded-lg border bg-card"
              style={{ borderColor: "oklch(var(--border))" }}
            >
              <span className="text-xs font-mono text-muted-foreground flex-1 truncate">
                {generatedSession.checkoutUrl}
              </span>
              <button
                type="button"
                onClick={copyLink}
                data-ocid="consumers.payment.copy_button"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-smooth whitespace-nowrap"
                style={{
                  background: "oklch(0.95 0.04 262)",
                  borderColor: "oklch(0.85 0.08 262)",
                  color: "oklch(0.62 0.23 262)",
                  cursor: "pointer",
                }}
              >
                <ClipboardCopy size={11} /> Copy
              </button>
              <a
                href={generatedSession.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-ocid="consumers.payment.open_link"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-smooth whitespace-nowrap"
                style={{
                  background: "oklch(0.96 0.05 78)",
                  borderColor: "oklch(0.80 0.12 78)",
                  color: "oklch(0.52 0.22 78)",
                  textDecoration: "none",
                }}
              >
                <ExternalLink size={11} /> Open
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── Notification History ────────────────────────────────── */
function NotificationHistory() {
  const { data: notifs = [], isLoading } = useGetNotificationLog();
  const sorted = [...notifs].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp),
  );

  const statusColors = {
    Delivered: {
      bg: "oklch(0.96 0.04 142)",
      border: "oklch(0.85 0.1 142)",
      text: "oklch(0.48 0.18 142)",
    },
    Pending: {
      bg: "oklch(0.97 0.03 78)",
      border: "oklch(0.85 0.08 78)",
      text: "oklch(0.6 0.18 78)",
    },
    Failed: {
      bg: "oklch(0.97 0.02 25)",
      border: "oklch(0.85 0.06 25)",
      text: "oklch(0.55 0.18 25)",
    },
  };

  function formatTs(ts: bigint) {
    return new Date(Number(ts / 1_000_000n)).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour12: false,
    });
  }

  if (isLoading)
    return (
      <div
        className="flex justify-center py-12"
        data-ocid="consumers.notif.loading_state"
      >
        <div
          className="w-7 h-7 rounded-full border-2 border-transparent animate-spin"
          style={{ borderTopColor: "oklch(0.62 0.23 262)" }}
        />
      </div>
    );

  if (sorted.length === 0)
    return (
      <div
        className="flex flex-col items-center py-16 rounded-2xl border"
        data-ocid="consumers.notif.empty_state"
        style={{
          background: "oklch(var(--card))",
          borderColor: "oklch(var(--border))",
        }}
      >
        <Phone size={36} className="text-muted-foreground opacity-30 mb-3" />
        <p className="font-display font-semibold text-muted-foreground">
          No notifications sent yet
        </p>
        <p className="text-sm text-muted-foreground mt-1 opacity-60">
          Send a Fine, Warning, or Cutoff to generate SMS log
        </p>
      </div>
    );

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: "oklch(var(--card))",
        borderColor: "oklch(var(--border))",
      }}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-xs" data-ocid="consumers.notif.table">
          <thead>
            <tr
              style={{
                borderBottom: "1px solid oklch(var(--border))",
                background: "oklch(0.97 0.02 262)",
              }}
            >
              {["Time", "Consumer", "Mobile", "Type", "Message", "Status"].map(
                (h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 font-mono uppercase tracking-wider text-muted-foreground font-semibold whitespace-nowrap"
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {sorted.map((n, i) => {
              const status = getNotifStatusLabel(n.status);
              const type = getNotifTypeLabel(n.notifType);
              const sc = statusColors[status];
              return (
                <motion.tr
                  key={String(n.id)}
                  data-ocid={`consumers.notif.item.${i + 1}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  style={{ borderBottom: "1px solid oklch(var(--border))" }}
                  className="hover:bg-muted/30 transition-smooth"
                >
                  <td className="px-4 py-3 font-mono text-muted-foreground whitespace-nowrap">
                    {formatTs(n.timestamp)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                    {n.ownerName}
                  </td>
                  <td
                    className="px-4 py-3 font-mono"
                    style={{ color: "oklch(0.62 0.23 262)" }}
                  >
                    {n.mobileNumber}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold whitespace-nowrap"
                      style={{
                        background: "oklch(0.95 0.04 262)",
                        color: "oklch(0.62 0.23 262)",
                        border: "1px solid oklch(0.85 0.08 262)",
                      }}
                    >
                      {type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[260px]">
                    <span className="line-clamp-2">{n.message}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-semibold whitespace-nowrap w-fit"
                      style={{
                        background: sc.bg,
                        border: `1px solid ${sc.border}`,
                        color: sc.text,
                      }}
                    >
                      {status === "Delivered" && <CheckCircle size={9} />}
                      {status === "Failed" && <AlertTriangle size={9} />}
                      {status}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Payment History ─────────────────────────────────────── */
function PaymentHistory() {
  const { data: sessions = [] } = useGetPaymentSessions();
  const sorted = [...sessions].sort((a, b) => b.createdAt - a.createdAt);

  function copyLink(url: string) {
    void navigator.clipboard.writeText(url);
    toast.success("Link copied!");
  }

  if (sorted.length === 0)
    return (
      <div
        className="flex flex-col items-center py-16 rounded-2xl border"
        data-ocid="consumers.payment_history.empty_state"
        style={{
          background: "oklch(var(--card))",
          borderColor: "oklch(var(--border))",
        }}
      >
        <CreditCard
          size={36}
          className="text-muted-foreground opacity-30 mb-3"
        />
        <p className="font-display font-semibold text-muted-foreground">
          No payment links generated yet
        </p>
        <p className="text-sm text-muted-foreground mt-1 opacity-60">
          Use the Payment Collector above to generate GPay/UPI links
        </p>
      </div>
    );

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: "oklch(var(--card))",
        borderColor: "oklch(var(--border))",
      }}
    >
      <div className="overflow-x-auto">
        <table
          className="w-full text-xs"
          data-ocid="consumers.payment_history.table"
        >
          <thead>
            <tr
              style={{
                borderBottom: "1px solid oklch(var(--border))",
                background: "oklch(0.97 0.02 262)",
              }}
            >
              {[
                "Bill ID",
                "Consumer",
                "Amount",
                "Status",
                "Payment URL",
                "Created At",
              ].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 font-mono uppercase tracking-wider text-muted-foreground font-semibold whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((s, i) => (
              <motion.tr
                key={s.id}
                data-ocid={`consumers.payment_history.item.${i + 1}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.3) }}
                style={{ borderBottom: "1px solid oklch(var(--border))" }}
                className="hover:bg-muted/30 transition-smooth"
              >
                <td
                  className="px-4 py-3 font-mono font-semibold whitespace-nowrap"
                  style={{ color: "oklch(0.62 0.23 262)" }}
                >
                  {s.billId}
                </td>
                <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                  {s.consumerName}
                </td>
                <td
                  className="px-4 py-3 font-mono font-bold whitespace-nowrap"
                  style={{ color: "oklch(0.52 0.22 78)" }}
                >
                  ₹{s.amountINR.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold whitespace-nowrap"
                    style={{
                      background:
                        s.status === "paid"
                          ? "oklch(0.96 0.04 142)"
                          : s.status === "failed"
                            ? "oklch(0.97 0.02 25)"
                            : "oklch(0.97 0.03 78)",
                      color:
                        s.status === "paid"
                          ? "oklch(0.48 0.18 142)"
                          : s.status === "failed"
                            ? "oklch(0.50 0.20 25)"
                            : "oklch(0.6 0.18 78)",
                      border: `1px solid ${s.status === "paid" ? "oklch(0.85 0.1 142)" : s.status === "failed" ? "oklch(0.82 0.10 25)" : "oklch(0.85 0.08 78)"}`,
                    }}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-muted-foreground truncate max-w-[180px]">
                      {s.checkoutUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyLink(s.checkoutUrl)}
                      data-ocid={`consumers.payment_history.copy_button.${i + 1}`}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg border transition-smooth whitespace-nowrap flex-shrink-0"
                      style={{
                        background: "oklch(0.95 0.04 262)",
                        borderColor: "oklch(0.85 0.08 262)",
                        color: "oklch(0.62 0.23 262)",
                        cursor: "pointer",
                      }}
                    >
                      <ClipboardCopy size={10} /> Copy
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-muted-foreground whitespace-nowrap">
                  {new Date(s.createdAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    hour12: false,
                  })}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Main ConsumersPage ──────────────────────────────────── */
type Tab = "registry" | "notifications" | "payments" | "actions";

export function ConsumersPage() {
  const { data: profiles = [], isLoading } = useConsumerProfiles();
  const { data: actions = [] } = useGetActionLog();
  const { gridStatus } = useGridStore();
  const [tab, setTab] = useState<Tab>("registry");
  const [search, setSearch] = useState("");

  const theftIds = new Set(
    gridStatus?.meters.filter((m) => m.theftDetected).map((m) => m.id) ?? [],
  );
  const theftCount = profiles.filter((p) => theftIds.has(p.meterId)).length;

  const filtered = profiles.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      p.ownerName.toLowerCase().includes(q) ||
      p.billId.toLowerCase().includes(q) ||
      p.mobileNumber.includes(q)
    );
  });

  const TABS: { id: Tab; label: string; icon: typeof Users }[] = [
    { id: "registry", label: "Consumer Registry", icon: Users },
    { id: "notifications", label: "Notification History", icon: Phone },
    { id: "payments", label: "Payment History", icon: CreditCard },
    { id: "actions", label: "Action Log", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="font-display font-black text-2xl text-foreground tracking-tight">
                Consumer Management
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Register consumers · Issue fines/warnings · Send live SMS ·
                Collect payments via GPay/UPI
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold"
                style={{
                  background: "oklch(0.95 0.04 262)",
                  border: "1px solid oklch(0.85 0.08 262)",
                  color: "oklch(0.62 0.23 262)",
                }}
              >
                <Users size={12} /> {profiles.length} consumers
              </div>
              {theftCount > 0 && (
                <motion.div
                  animate={{ opacity: [1, 0.7, 1] }}
                  transition={{
                    duration: 1.4,
                    repeat: Number.POSITIVE_INFINITY,
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold"
                  style={{
                    background: "oklch(0.96 0.04 25)",
                    border: "1px solid oklch(0.85 0.08 25)",
                    color: "oklch(0.5 0.18 25)",
                  }}
                >
                  <AlertTriangle size={12} /> {theftCount} theft detected
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6"
        >
          {[
            {
              label: "Total Consumers",
              value: profiles.length,
              icon: Users,
              color: "oklch(0.62 0.23 262)",
              bg: "oklch(0.95 0.04 262)",
              border: "oklch(0.85 0.08 262)",
            },
            {
              label: "Theft Detected",
              value: theftCount,
              icon: AlertTriangle,
              color: "oklch(0.5 0.18 25)",
              bg: "oklch(0.96 0.04 25)",
              border: "oklch(0.85 0.08 25)",
            },
            {
              label: "Actions Issued",
              value: actions.length,
              icon: ShieldCheck,
              color: "oklch(0.55 0.2 290)",
              bg: "oklch(0.95 0.04 290)",
              border: "oklch(0.85 0.08 290)",
            },
            {
              label: "Payment Ready",
              value: "GPay / UPI",
              icon: CreditCard,
              color: "oklch(0.48 0.18 142)",
              bg: "oklch(0.96 0.04 142)",
              border: "oklch(0.85 0.1 142)",
            },
          ].map(({ label, value, icon: Icon, color, bg, border }) => (
            <div
              key={label}
              className="rounded-xl p-4 border"
              style={{
                background: bg,
                borderColor: border,
                borderLeftWidth: 3,
                borderLeftColor: color,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  {label}
                </span>
                <Icon size={14} style={{ color }} />
              </div>
              <p className="text-xl font-display font-black" style={{ color }}>
                {value}
              </p>
            </div>
          ))}
        </motion.div>

        {/* API Config */}
        <ApiConfigSection />

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          data-ocid="consumers.tabs"
          className="flex items-center gap-1 mb-5 p-1 rounded-xl border overflow-x-auto"
          style={{
            background: "oklch(var(--muted))",
            borderColor: "oklch(var(--border))",
            width: "fit-content",
            maxWidth: "100%",
          }}
        >
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              data-ocid={`consumers.tab.${id}`}
              onClick={() => setTab(id)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-smooth whitespace-nowrap"
              style={{
                background: tab === id ? "oklch(var(--card))" : "transparent",
                color:
                  tab === id
                    ? "oklch(0.62 0.23 262)"
                    : "oklch(var(--muted-foreground))",
                boxShadow:
                  tab === id
                    ? "0 1px 4px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.7)"
                    : "none",
                borderBottom:
                  tab === id
                    ? "2px solid oklch(0.62 0.23 262)"
                    : "2px solid transparent",
                cursor: "pointer",
              }}
            >
              <Icon size={11} />
              {label}
            </button>
          ))}
        </motion.div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {tab === "registry" && (
            <motion.div
              key="registry"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {/* Search */}
              <div className="relative mb-4" style={{ maxWidth: 400 }}>
                <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                  <Zap size={13} />
                </span>
                <input
                  type="text"
                  placeholder="Search by name, bill ID, or mobile..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-ocid="consumers.search_input"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border bg-card text-sm text-foreground font-mono"
                  style={{
                    borderColor: "oklch(var(--border))",
                    outline: "none",
                  }}
                />
              </div>
              <ConsumerTable
                profiles={filtered}
                theftIds={theftIds}
                isLoading={isLoading}
              />

              {/* Payment Section below table */}
              <div className="mt-6">
                <PaymentSection profiles={profiles} />
              </div>
            </motion.div>
          )}

          {tab === "notifications" && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <NotificationHistory />
            </motion.div>
          )}

          {tab === "payments" && (
            <motion.div
              key="payments"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <PaymentHistory />
            </motion.div>
          )}

          {tab === "actions" && (
            <motion.div
              key="actions"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {actions.length === 0 ? (
                <div
                  className="flex flex-col items-center py-16 rounded-2xl border"
                  data-ocid="consumers.actions.empty_state"
                  style={{
                    background: "oklch(var(--card))",
                    borderColor: "oklch(var(--border))",
                  }}
                >
                  <ShieldCheck
                    size={36}
                    className="text-muted-foreground opacity-30 mb-3"
                  />
                  <p className="font-display font-semibold text-muted-foreground">
                    No enforcement actions yet
                  </p>
                  <p className="text-sm text-muted-foreground mt-1 opacity-60">
                    Issue Fine/Warning/Cutoff from Consumer Registry
                  </p>
                </div>
              ) : (
                <div
                  className="rounded-2xl border overflow-hidden"
                  style={{
                    background: "oklch(var(--card))",
                    borderColor: "oklch(var(--border))",
                  }}
                >
                  <div className="overflow-x-auto">
                    <table
                      className="w-full text-xs"
                      data-ocid="consumers.actions.table"
                    >
                      <thead>
                        <tr
                          style={{
                            borderBottom: "1px solid oklch(var(--border))",
                            background: "oklch(0.97 0.02 262)",
                          }}
                        >
                          {["Type", "Meter", "Amount", "Reason", "Time"].map(
                            (h) => (
                              <th
                                key={h}
                                className="text-left px-4 py-3 font-mono uppercase tracking-wider text-muted-foreground font-semibold whitespace-nowrap"
                              >
                                {h}
                              </th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {[...actions]
                          .sort(
                            (a, b) => Number(b.timestamp) - Number(a.timestamp),
                          )
                          .map((a, i) => {
                            const ac = a.actionType;
                            const c = ACTION_COLORS[ac];
                            return (
                              <motion.tr
                                key={String(a.id)}
                                data-ocid={`consumers.actions.item.${i + 1}`}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                                style={{
                                  borderBottom:
                                    "1px solid oklch(var(--border))",
                                }}
                                className="hover:bg-muted/30 transition-smooth"
                              >
                                <td className="px-4 py-3">
                                  <span
                                    className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold whitespace-nowrap"
                                    style={{
                                      background: c.bg,
                                      border: `1px solid ${c.border}`,
                                      color: c.text,
                                    }}
                                  >
                                    {ac}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-mono text-muted-foreground">
                                  #{String(a.meterId)}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono font-semibold whitespace-nowrap"
                                  style={{
                                    color:
                                      a.amount != null
                                        ? c.text
                                        : "oklch(var(--muted-foreground))",
                                  }}
                                >
                                  {a.amount != null
                                    ? `₹${a.amount.toLocaleString("en-IN")}`
                                    : "—"}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground max-w-[260px]">
                                  <span className="line-clamp-2">
                                    {a.reason}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-mono text-muted-foreground whitespace-nowrap">
                                  {new Date(
                                    Number(a.timestamp / 1_000_000n),
                                  ).toLocaleString("en-IN", {
                                    timeZone: "Asia/Kolkata",
                                    hour12: false,
                                  })}
                                </td>
                              </motion.tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
