import {
  AlertTriangle,
  CheckCircle,
  Edit3,
  Key,
  Mail,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ActionType, NotifType } from "../backend";
import type { ConsumerProfile } from "../backend";
import {
  useConsumerProfiles,
  useGetActionLog,
  useGetNotificationLog,
  useIssueAction,
  useSendNotification,
  useSetFast2SmsApiKey,
  useUpdateConsumerProfile,
} from "../hooks/useConsumerData";
import { useGridStore } from "../store/grid";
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

/* ─── SMS Config Section ──────────────────────────────────── */
function ApiConfigSection() {
  const [smsKey, setSmsKey] = useState("");
  const [smsSaved, setSmsSaved] = useState(false);
  const setSmsApiKey = useSetFast2SmsApiKey();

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
            SMS Configuration
          </p>
          <p className="text-xs text-muted-foreground font-mono">
            Configure Fast2SMS for live demo notifications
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
      <div className="max-w-sm">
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
              color: smsSaved ? "oklch(0.48 0.18 142)" : "oklch(0.62 0.23 262)",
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
    </motion.div>
  );
}

/* ─── Add Consumer Modal ──────────────────────────────────── */
function AddConsumerModal({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded?: () => void;
}) {
  const [meterId, setMeterId] = useState("");
  const [billId, setBillId] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const updateProfile = useUpdateConsumerProfile();
  const sendNotif = useSendNotification();

  function validate() {
    const e: Record<string, string> = {};
    const midStr = meterId.trim();
    const mid = Number(midStr);
    if (!midStr || !Number.isInteger(mid) || mid <= 0)
      e.meterId = "Enter a valid Meter ID (positive number)";
    if (!billId.trim()) e.billId = "Bill ID is required";
    if (!ownerName.trim()) e.ownerName = "Owner name is required";
    return e;
  }

  async function handleAdd() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setErrors({});
    updateProfile.mutate(
      {
        meterId: BigInt(meterId.trim()),
        ownerName,
        mobileNumber,
        email,
        billId: billId.trim(),
      },
      {
        onSuccess: async () => {
          if (mobileNumber.trim()) {
            await sendNotif.mutateAsync({
              meterId: BigInt(meterId.trim()),
              notifType: NotifType.SmsOnRegister,
              message: `Welcome to AuraGrid! Your meter (${billId.trim()}) is now registered. Mobile: ${mobileNumber}`,
            });
            fireSmsToast(ownerName, mobileNumber);
          } else {
            toast.success("Consumer added successfully!");
          }
          onAdded?.();
          onClose();
        },
        onError: () => toast.error("Failed to add consumer. Please try again."),
      },
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-ocid="consumers.add.dialog"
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
        style={{ borderColor: "oklch(0.82 0.12 142)" }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-display font-bold text-base text-foreground">
              Add New Consumer
            </p>
            <p className="text-xs font-mono text-muted-foreground mt-0.5">
              Register a new meter to the grid
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-ocid="consumers.add.close_button"
            className="p-1.5 rounded-lg hover:bg-muted transition-smooth text-muted-foreground"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-3 mb-5">
          <div>
            <label
              htmlFor="add-meterid"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Meter ID <span style={{ color: "oklch(0.55 0.22 25)" }}>*</span>
            </label>
            <input
              id="add-meterid"
              type="number"
              min="1"
              value={meterId}
              onChange={(e) => {
                setMeterId(e.target.value);
                setErrors((prev) => ({ ...prev, meterId: "" }));
              }}
              placeholder="e.g. 11"
              data-ocid="consumers.add.meterid_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{
                borderColor: errors.meterId
                  ? "oklch(0.65 0.22 25)"
                  : "oklch(var(--border))",
                outline: "none",
              }}
            />
            {errors.meterId && (
              <p
                className="text-xs font-mono mt-1"
                style={{ color: "oklch(0.55 0.22 25)" }}
                data-ocid="consumers.add.meterid.field_error"
              >
                {errors.meterId}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="add-billid"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Bill ID <span style={{ color: "oklch(0.55 0.22 25)" }}>*</span>
            </label>
            <input
              id="add-billid"
              value={billId}
              onChange={(e) => {
                setBillId(e.target.value);
                setErrors((prev) => ({ ...prev, billId: "" }));
              }}
              placeholder="e.g. CHD-SEC22-0011"
              data-ocid="consumers.add.billid_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{
                borderColor: errors.billId
                  ? "oklch(0.65 0.22 25)"
                  : "oklch(var(--border))",
                outline: "none",
              }}
            />
            {errors.billId && (
              <p
                className="text-xs font-mono mt-1"
                style={{ color: "oklch(0.55 0.22 25)" }}
                data-ocid="consumers.add.billid.field_error"
              >
                {errors.billId}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="add-name"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Owner Name <span style={{ color: "oklch(0.55 0.22 25)" }}>*</span>
            </label>
            <input
              id="add-name"
              value={ownerName}
              onChange={(e) => {
                setOwnerName(e.target.value);
                setErrors((prev) => ({ ...prev, ownerName: "" }));
              }}
              placeholder="Full name"
              data-ocid="consumers.add.owner_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{
                borderColor: errors.ownerName
                  ? "oklch(0.65 0.22 25)"
                  : "oklch(var(--border))",
                outline: "none",
              }}
            />
            {errors.ownerName && (
              <p
                className="text-xs font-mono mt-1"
                style={{ color: "oklch(0.55 0.22 25)" }}
                data-ocid="consumers.add.owner.field_error"
              >
                {errors.ownerName}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="add-mobile"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Mobile Number{" "}
              <span style={{ color: "oklch(0.48 0.18 142)" }}>
                (SMS on register)
              </span>
            </label>
            <input
              id="add-mobile"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="+91-XXXXXXXXXX"
              data-ocid="consumers.add.mobile_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
          </div>
          <div>
            <label
              htmlFor="add-email"
              className="block text-xs font-mono uppercase tracking-wider mb-1.5 text-muted-foreground"
            >
              Email
            </label>
            <input
              id="add-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@example.com"
              data-ocid="consumers.add.email_input"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm text-foreground font-mono"
              style={{ borderColor: "oklch(var(--border))", outline: "none" }}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleAdd}
            disabled={updateProfile.isPending}
            data-ocid="consumers.add.submit_button"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold font-mono text-xs uppercase tracking-wider border transition-smooth"
            style={{
              background: "oklch(0.96 0.06 142)",
              borderColor: "oklch(0.82 0.12 142)",
              color: "oklch(0.48 0.18 142)",
              cursor: updateProfile.isPending ? "not-allowed" : "pointer",
              opacity: updateProfile.isPending ? 0.7 : 1,
            }}
          >
            <Plus size={13} />
            {updateProfile.isPending ? "Adding..." : "Add Consumer"}
          </motion.button>
          <button
            type="button"
            onClick={onClose}
            data-ocid="consumers.add.cancel_button"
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

/* ─── Edit Consumer Modal ─────────────────────────────────── */
function EditModal({
  profile,
  onClose,
  onUpdated,
}: {
  profile: ConsumerProfile;
  onClose: () => void;
  onUpdated?: () => void;
}) {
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
          onUpdated?.();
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
  onActioned,
}: {
  profile: ConsumerProfile;
  initialAction: ActionType;
  onClose: () => void;
  onActioned?: () => void;
}) {
  const [actionType, setActionType] = useState<ActionType>(initialAction);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [smsStatus, setSmsStatus] = useState<
    "idle" | "sending" | "sent" | "failed"
  >("idle");
  const [showQR, setShowQR] = useState(false);
  const issueAction = useIssueAction();
  const sendNotif = useSendNotification();

  const c = ACTION_COLORS[actionType];
  const isFine = actionType === ActionType.Fine;

  async function handleSubmit() {
    if (!reason.trim()) return;
    setSmsStatus("sending");
    const amtNum = isFine && amount ? Number.parseFloat(amount) : null;
    const msg = isFine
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
      onActioned?.();

      // Show QR code for Fine actions
      if (isFine && amtNum && amtNum > 0) {
        setShowQR(true);
      } else {
        setTimeout(onClose, 1200);
      }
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
      onClick={(e) => e.target === e.currentTarget && !showQR && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 24 }}
        className="rounded-2xl p-6 w-full max-w-md mx-4 bg-card border shadow-xl"
        style={{ borderColor: c.border, maxHeight: "92vh", overflowY: "auto" }}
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
                onClick={() => {
                  setActionType(t);
                  setShowQR(false);
                }}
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

        {isFine && (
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

        <div className="mb-4">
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

        {/* SMS / action status */}
        <AnimatePresence>
          {smsStatus === "sent" && !showQR && (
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

        {/* UPI QR Code — hidden by default, slides in after Fine issued */}
        <div
          className="overflow-hidden transition-all ease-out"
          style={{
            maxHeight: showQR ? "480px" : "0px",
            opacity: showQR ? 1 : 0,
            paddingTop: showQR ? "0px" : "0px",
            transition: "max-height 400ms ease-out, opacity 350ms ease-out",
          }}
          data-ocid="consumers.action.qr_panel"
        >
          <motion.div
            initial={false}
            animate={showQR ? { scale: 1, y: 0 } : { scale: 0.92, y: 10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="rounded-2xl border p-5 mb-4"
            style={{
              background: "#ffffff",
              borderColor: "oklch(0.85 0.1 78)",
              borderLeftWidth: 3,
              borderLeftColor: "oklch(0.55 0.2 78)",
              boxShadow:
                "0 8px 32px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)",
            }}
          >
            {/* Header row */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{
                    background: "oklch(0.96 0.05 78)",
                    border: "1px solid oklch(0.82 0.1 78)",
                  }}
                >
                  <QrCode size={13} style={{ color: "oklch(0.52 0.22 78)" }} />
                </div>
                <div>
                  <p
                    className="font-display font-bold text-sm"
                    style={{ color: "oklch(0.25 0.04 262)" }}
                  >
                    Scan to Pay via UPI
                  </p>
                  <p
                    className="text-xs font-mono"
                    style={{ color: "oklch(0.55 0.06 262)" }}
                  >
                    GPay · PhonePe · Paytm · Any UPI app
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQR(false)}
                data-ocid="consumers.action.qr_hide_button"
                className="p-1.5 rounded-lg transition-smooth"
                style={{
                  background: "oklch(0.94 0.02 262)",
                  color: "oklch(0.5 0.08 262)",
                  cursor: "pointer",
                }}
                aria-label="Hide QR code"
              >
                <X size={13} />
              </button>
            </div>

            {/* QR code image */}
            <div className="flex flex-col items-center gap-3">
              <div
                className="rounded-xl overflow-hidden"
                style={{
                  padding: 8,
                  background: "#ffffff",
                  border: "1px solid oklch(0.88 0.04 262)",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                }}
              >
                <img
                  src="/assets/upi-qr.jpg"
                  alt="UPI QR Code — scan to pay"
                  width={220}
                  height={220}
                  className="rounded-xl"
                  style={{ display: "block", objectFit: "cover" }}
                />
              </div>

              {/* Amount badge */}
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-black text-lg"
                style={{
                  background: "oklch(0.96 0.05 78)",
                  border: "1px solid oklch(0.82 0.12 78)",
                  color: "oklch(0.45 0.22 78)",
                }}
              >
                ₹{amount ? Number(amount).toLocaleString("en-IN") : "0"}
              </div>

              {/* Meter info */}
              <div className="text-center w-full">
                <p
                  className="text-xs font-mono mb-2"
                  style={{ color: "oklch(0.5 0.06 262)" }}
                >
                  Fine for Meter{" "}
                  <span
                    className="font-bold"
                    style={{ color: "oklch(0.62 0.23 262)" }}
                  >
                    {profile.billId}
                  </span>{" "}
                  ·{" "}
                  <span style={{ color: "oklch(0.5 0.08 262)" }}>
                    {profile.ownerName}
                  </span>
                </p>
                {/* UPI ID — prominent + copy hint */}
                <button
                  type="button"
                  title="Click to copy UPI ID"
                  onClick={() => {
                    navigator.clipboard
                      .writeText("abhishekkumar72611@okaxis")
                      .then(() => {
                        toast.success("UPI ID copied!");
                      });
                  }}
                  className="group flex items-center justify-center gap-2 mx-auto px-4 py-2 rounded-xl border transition-smooth cursor-pointer"
                  style={{
                    background: "oklch(0.97 0.02 262)",
                    borderColor: "oklch(0.86 0.06 262)",
                  }}
                  data-ocid="consumers.action.upi_copy_button"
                >
                  <span
                    className="font-mono font-bold text-sm tracking-wide"
                    style={{ color: "oklch(0.28 0.12 262)" }}
                  >
                    abhishekkumar72611@okaxis
                  </span>
                  <span
                    className="text-xs font-mono opacity-50 group-hover:opacity-100 transition-smooth"
                    style={{ color: "oklch(0.55 0.1 262)" }}
                  >
                    tap to copy
                  </span>
                </button>
              </div>

              {/* SMS sent badge */}
              {smsStatus === "sent" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-semibold"
                  style={{
                    background: "oklch(0.96 0.06 142)",
                    border: "1px solid oklch(0.82 0.12 142)",
                    color: "oklch(0.48 0.18 142)",
                  }}
                >
                  <CheckCircle size={11} /> SMS Notification Sent ✓
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="flex gap-3">
          {!showQR ? (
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
                ? "Processing..."
                : smsStatus === "sending"
                  ? "Sending SMS..."
                  : isFine
                    ? "Issue Fine + SMS + Show QR"
                    : `Issue ${actionType} + SMS`}
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onClose}
              data-ocid="consumers.action.done_button"
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold font-mono text-sm uppercase tracking-wider border transition-smooth"
              style={{
                background: "oklch(0.96 0.06 142)",
                borderColor: "oklch(0.82 0.12 142)",
                color: "oklch(0.48 0.18 142)",
                cursor: "pointer",
              }}
            >
              <CheckCircle size={14} /> Done
            </motion.button>
          )}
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
  onRefetch,
}: {
  profiles: ConsumerProfile[];
  theftIds: Set<bigint>;
  isLoading: boolean;
  onRefetch?: () => void;
}) {
  const [editTarget, setEditTarget] = useState<ConsumerProfile | null>(null);
  const [actionTarget, setActionTarget] = useState<{
    profile: ConsumerProfile;
    type: ActionType;
  } | null>(null);

  // Show spinner if loading AND no data yet — never show empty state during loading
  if (isLoading && profiles.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-16 rounded-2xl border gap-3"
        data-ocid="consumers.table.loading_state"
        style={{
          background: "oklch(var(--card))",
          borderColor: "oklch(var(--border))",
        }}
      >
        <div
          className="w-8 h-8 rounded-full border-2 border-transparent animate-spin"
          style={{ borderTopColor: "oklch(0.62 0.23 262)" }}
        />
        <p className="text-xs font-mono text-muted-foreground">
          Loading consumers...
        </p>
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
          <EditModal
            profile={editTarget}
            onClose={() => setEditTarget(null)}
            onUpdated={onRefetch}
          />
        )}
        {actionTarget && (
          <ActionModal
            profile={actionTarget.profile}
            initialAction={actionTarget.type}
            onClose={() => setActionTarget(null)}
            onActioned={onRefetch}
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
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: Math.min(i * 0.04, 0.4),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      borderBottom: "1px solid oklch(var(--border))",
                      background: isTheft
                        ? "linear-gradient(90deg, rgba(220,38,38,0.06), rgba(220,38,38,0.02))"
                        : "transparent",
                      ...(isTheft
                        ? {
                            animation:
                              "theft-row-glow 1.4s ease-in-out infinite",
                          }
                        : {}),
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
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-glow whitespace-nowrap"
                          style={{
                            borderColor: "oklch(0.84 0.08 262)",
                            color: "oklch(0.55 0.22 262)",
                            background:
                              "linear-gradient(135deg, oklch(0.97 0.02 262), oklch(0.95 0.04 270))",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow =
                              "0 0 10px rgba(99,102,241,0.22)";
                          }}
                          onMouseLeave={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow = "none";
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
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-glow whitespace-nowrap"
                          style={{
                            background:
                              "linear-gradient(135deg, oklch(0.96 0.05 78), oklch(0.94 0.07 72))",
                            borderColor: "oklch(0.78 0.14 78)",
                            color: "oklch(0.45 0.24 78)",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow = "0 0 12px rgba(202,138,4,0.3)";
                          }}
                          onMouseLeave={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow = "none";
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
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-glow whitespace-nowrap"
                          style={{
                            background:
                              "linear-gradient(135deg, oklch(0.96 0.04 48), oklch(0.93 0.06 44))",
                            borderColor: "oklch(0.78 0.14 48)",
                            color: "oklch(0.45 0.22 48)",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow = "0 0 12px rgba(234,88,12,0.25)";
                          }}
                          onMouseLeave={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow = "none";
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
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-glow whitespace-nowrap"
                          style={{
                            background:
                              "linear-gradient(135deg, oklch(0.97 0.03 25), oklch(0.95 0.05 20))",
                            borderColor: "oklch(0.78 0.12 25)",
                            color: "oklch(0.44 0.22 25)",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow = "0 0 12px rgba(220,38,38,0.3)";
                          }}
                          onMouseLeave={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.boxShadow = "none";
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

/* ─── Notification History ────────────────────────────────── */
function NotificationHistory() {
  const { data: notifs = [], isLoading } = useGetNotificationLog();
  // Cap spinner at 3s max — never block UI forever
  const [loadingCapped, setLoadingCapped] = useState(false);
  useEffect(() => {
    if (!isLoading) {
      setLoadingCapped(false);
      return;
    }
    const t = setTimeout(() => setLoadingCapped(true), 3000);
    return () => clearTimeout(t);
  }, [isLoading]);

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

  if (isLoading && !loadingCapped)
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

/* ─── Main ConsumersPage ──────────────────────────────────── */
type Tab = "registry" | "notifications" | "actions";

export function ConsumersPage() {
  const {
    data: profiles = [],
    isLoading,
    forceRefresh,
    actorFetching,
  } = useConsumerProfiles();
  const { data: actions = [] } = useGetActionLog();
  const { gridStatus } = useGridStore();
  const [tab, setTab] = useState<Tab>("registry");
  const [search, setSearch] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Safety net: fire forceRefresh once, 5s after actor is fully ready
  // Handles edge cases where React Query silently cached empty data during init
  const didFallbackRefresh = useRef(false);
  useEffect(() => {
    if (actorFetching) return;
    const t = setTimeout(() => {
      didFallbackRefresh.current = true;
      forceRefresh();
    }, 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actorFetching, forceRefresh]);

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
    { id: "actions", label: "Action Log", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Mesh gradient background */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 70% 50% at 15% 15%, rgba(99,102,241,0.035) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 85% 75%, rgba(34,211,238,0.025) 0%, transparent 70%)",
        }}
      />
      {/* Add Consumer Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <AddConsumerModal
            onClose={() => setAddModalOpen(false)}
            onAdded={() => {
              forceRefresh();
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1
                className="font-display font-black tracking-tight"
                style={{
                  fontSize: "clamp(22px, 3vw, 32px)",
                  background:
                    "linear-gradient(135deg, oklch(0.1 0.01 265) 0%, oklch(0.42 0.22 264) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Consumer Management
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Register consumers · Issue fines/warnings · Send live SMS ·
                Collect payments via UPI QR
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.95 0.04 262), oklch(0.93 0.06 270))",
                  border: "1px solid oklch(0.84 0.08 262)",
                  color: "oklch(0.55 0.22 262)",
                  boxShadow: "0 0 8px rgba(99,102,241,0.1)",
                }}
              >
                <Users size={12} /> {profiles.length} consumers
              </div>
              {theftCount > 0 && (
                <motion.div
                  animate={{ opacity: [1, 0.7, 1] }}
                  transition={{
                    duration: 1.2,
                    repeat: Number.POSITIVE_INFINITY,
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold theft-indicator"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(220,38,38,0.1), rgba(220,38,38,0.05))",
                    border: "1px solid rgba(220,38,38,0.4)",
                    color: "#ef4444",
                  }}
                >
                  <AlertTriangle size={12} /> {theftCount} theft detected
                </motion.div>
              )}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                whileHover={{ scale: 1.03 }}
                onClick={() => setAddModalOpen(true)}
                data-ocid="consumers.add_consumer_button"
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold font-mono text-xs uppercase tracking-wider transition-smooth"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.55 0.22 142), oklch(0.48 0.2 148))",
                  border: "1px solid oklch(0.45 0.2 142)",
                  color: "white",
                  cursor: "pointer",
                  boxShadow:
                    "0 0 16px rgba(22,163,74,0.25), 0 3px 8px rgba(0,0,0,0.1)",
                }}
              >
                <Plus size={13} /> Add Consumer
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6"
        >
          {[
            {
              label: "Total Consumers",
              value: profiles.length,
              icon: Users,
              color: "oklch(0.55 0.22 262)",
              bg: "linear-gradient(135deg, oklch(0.96 0.04 262), oklch(0.93 0.06 270))",
              border: "oklch(0.84 0.08 262)",
              glow: "rgba(99,102,241,0.14)",
            },
            {
              label: "Theft Detected",
              value: theftCount,
              icon: AlertTriangle,
              color: theftCount > 0 ? "#ef4444" : "oklch(0.5 0.18 25)",
              bg:
                theftCount > 0
                  ? "linear-gradient(135deg, rgba(220,38,38,0.08), rgba(220,38,38,0.04))"
                  : "linear-gradient(135deg, oklch(0.97 0.02 25), oklch(0.95 0.04 20))",
              border:
                theftCount > 0 ? "rgba(220,38,38,0.4)" : "oklch(0.85 0.08 25)",
              glow: theftCount > 0 ? "rgba(220,38,38,0.18)" : "transparent",
            },
            {
              label: "Actions Issued",
              value: actions.length,
              icon: ShieldCheck,
              color: "oklch(0.52 0.22 290)",
              bg: "linear-gradient(135deg, oklch(0.96 0.04 290), oklch(0.93 0.06 284))",
              border: "oklch(0.84 0.08 290)",
              glow: "rgba(139,92,246,0.14)",
            },
          ].map(({ label, value, icon: Icon, color, bg, border, glow }) => (
            <div
              key={label}
              className="rounded-2xl p-4 border relative overflow-hidden group"
              style={{
                background: bg,
                borderColor: border,
                borderLeftWidth: 3,
                borderLeftColor: color,
                boxShadow: `0 2px 12px ${glow}`,
                transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform =
                  "translateY(-2px)";
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                  `0 8px 28px ${glow}`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = "none";
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                  `0 2px 12px ${glow}`;
              }}
            >
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.45) 0%, transparent 60%)",
                }}
              />
              <div className="flex items-center justify-between mb-2 relative">
                <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  {label}
                </span>
                <div
                  className="p-1.5 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.7)" }}
                >
                  <Icon size={13} style={{ color }} />
                </div>
              </div>
              <motion.p
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.4 }}
                className="text-2xl font-display font-black relative"
                style={{ color }}
              >
                {value}
              </motion.p>
            </div>
          ))}
        </motion.div>

        {/* SMS Config */}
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
              {/* Search + Refresh */}
              <div
                className="flex items-center gap-2 mb-4"
                style={{ maxWidth: 460 }}
              >
                <div className="relative flex-1">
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
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={forceRefresh}
                  data-ocid="consumers.refresh_button"
                  title="Refresh consumer list"
                  aria-label="Refresh consumer list"
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-mono font-semibold transition-smooth"
                  style={{
                    background: "oklch(0.95 0.04 262)",
                    borderColor: "oklch(0.84 0.08 262)",
                    color: "oklch(0.55 0.22 262)",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  <RefreshCw
                    size={12}
                    className={isLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </motion.button>
              </div>
              <ConsumerTable
                profiles={filtered}
                theftIds={theftIds}
                isLoading={isLoading}
                onRefetch={forceRefresh}
              />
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
