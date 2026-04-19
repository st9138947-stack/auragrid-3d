import { AlertOctagon, Brain, Trash2, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { useGridStore } from "../store/grid";
import type { AlertEntry } from "../types/grid";

function ProbabilityBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const isHigh = pct > 75;
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 rounded-full overflow-hidden"
        style={{ height: "4px", background: "rgba(255,255,255,0.10)" }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{
            height: "100%",
            background: isHigh
              ? "linear-gradient(90deg, #f59e0b, #ef4444)"
              : "linear-gradient(90deg, #3b82f6, #f59e0b)",
            borderRadius: "9999px",
          }}
        />
      </div>
      <span
        className="font-mono font-bold w-8 text-right"
        style={{
          color: isHigh ? "oklch(0.55 0.22 25)" : "#f59e0b",
          fontSize: "10px",
        }}
      >
        {pct}%
      </span>
    </div>
  );
}

function AlertCard({ alert, index }: { alert: AlertEntry; index: number }) {
  const isTheft = alert.type === "theft";
  const probability = alert.probability ?? 0.9;
  const estimatedLossINR =
    alert.estimatedLossINR ?? Math.round(probability * 50000);
  const lossPercent = alert.lossPercent ?? 18;

  return (
    <motion.div
      key={alert.id}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      data-ocid={`alert.item.${index + 1}`}
      className="relative rounded-xl p-2.5 mb-2"
      style={{
        background: isTheft
          ? "rgba(239, 68, 68, 0.06)"
          : "rgba(245, 158, 11, 0.06)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        border: isTheft
          ? "1px solid rgba(239, 68, 68, 0.22)"
          : "1px solid rgba(245, 158, 11, 0.18)",
        borderLeft: isTheft ? "3px solid rgba(239, 68, 68, 0.6)" : undefined,
        boxShadow: isTheft
          ? "0 2px 12px rgba(239,68,68,0.08)"
          : "0 2px 12px rgba(245,158,11,0.06)",
      }}
    >
      {isTheft && (
        <motion.div
          animate={{ opacity: [0, 0.06, 0] }}
          transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{ background: "rgba(239,68,68,0.15)" }}
        />
      )}

      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="p-1 rounded"
            style={{
              background: isTheft
                ? "rgba(239,68,68,0.1)"
                : "rgba(245,158,11,0.1)",
            }}
          >
            {isTheft ? (
              <Zap size={10} style={{ color: "oklch(0.55 0.22 25)" }} />
            ) : (
              <AlertOctagon size={10} style={{ color: "#f59e0b" }} />
            )}
          </div>
          <span
            className="text-xs font-mono font-bold uppercase"
            style={{
              color: isTheft ? "oklch(0.55 0.22 25)" : "#b45309",
            }}
          >
            {isTheft ? "Theft Detected" : "Anomaly"}
          </span>
        </div>
        <span
          className="text-xs font-mono shrink-0"
          style={{ color: "rgba(255,255,255,0.35)", fontSize: "10px" }}
        >
          {alert.timestamp}
        </span>
      </div>

      <div className="mb-1.5">
        <div className="flex items-center justify-between mb-0.5">
          <span
            className="font-mono text-xs font-semibold"
            style={{ color: "rgba(255,255,255,0.88)" }}
          >
            {alert.meterName}
          </span>
          <span
            className="font-mono text-xs font-bold"
            style={{ color: "oklch(0.55 0.22 25)", fontSize: "10px" }}
          >
            Loss: {lossPercent?.toFixed ? lossPercent.toFixed(1) : lossPercent}%
          </span>
        </div>
        <div
          className="text-xs font-mono"
          style={{ color: "rgba(255,255,255,0.35)", fontSize: "10px" }}
        >
          {alert.location}
        </div>
      </div>

      <ProbabilityBar value={probability} />

      <div
        className="mt-1.5 flex justify-between items-center font-mono text-xs"
        style={{
          borderTop: "1px solid rgba(255,255,255,0.07)",
          paddingTop: "6px",
        }}
      >
        <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "10px" }}>
          Est. Loss
        </span>
        <span className="font-bold" style={{ color: "#b45309" }}>
          ₹{estimatedLossINR?.toLocaleString("en-IN") ?? "45,000"}
        </span>
      </div>
    </motion.div>
  );
}

export function AlertLogPanel() {
  const { alertLog, clearAlertLog } = useGridStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const visible = alertLog.slice(0, 10);
  const hasAlerts = alertLog.length > 0;

  const clearLog = () => {
    clearAlertLog();
  };

  return (
    <motion.div
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.3 }}
      className="rounded-2xl overflow-hidden flex flex-col"
      data-ocid="alert.panel"
      style={{
        background: "transparent",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: hasAlerts
          ? "1px solid rgba(239, 68, 68, 0.30)"
          : "1px solid rgba(255, 255, 255, 0.10)",
        borderLeft: hasAlerts ? "3px solid rgba(239, 68, 68, 0.55)" : undefined,
        boxShadow: hasAlerts
          ? "0 8px 32px rgba(239,68,68,0.08), 0 0 0 1px rgba(255,255,255,0.03)"
          : "0 8px 32px rgba(99,102,241,0.07), 0 0 0 1px rgba(255,255,255,0.03)",
        width: "100%",
        maxHeight: "420px",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-3 py-2.5 shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <motion.div
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
        >
          <Brain
            size={13}
            style={{
              color: hasAlerts ? "oklch(0.55 0.22 25)" : "oklch(0.62 0.23 262)",
            }}
          />
        </motion.div>
        <span
          className="text-xs font-mono font-semibold uppercase tracking-widest"
          style={{
            color: hasAlerts ? "oklch(0.55 0.22 25)" : "oklch(0.88 0 0)",
          }}
        >
          AI Theft Analysis
        </span>
        <div className="ml-auto flex items-center gap-2">
          <div
            className="px-2 py-0.5 rounded-full font-mono text-xs font-bold"
            style={{
              background: hasAlerts
                ? "rgba(239,68,68,0.08)"
                : "rgba(255,255,255,0.07)",
              border: hasAlerts
                ? "1px solid rgba(239,68,68,0.25)"
                : "1px solid rgba(255,255,255,0.12)",
              color: hasAlerts ? "oklch(0.55 0.22 25)" : "oklch(0.75 0 0)",
            }}
          >
            {alertLog.length} EVENTS
          </div>
          <button
            type="button"
            data-ocid="alert.clear_button"
            onClick={clearLog}
            className="p-1 rounded opacity-50 hover:opacity-100 transition-smooth"
            style={{ color: "rgba(255,255,255,0.35)" }}
            title="Clear Log"
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      {/* Scrollable list */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3 py-2"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(255,255,255,0.12) transparent",
          overflowX: "hidden",
        }}
      >
        <AnimatePresence mode="popLayout">
          {visible.map((alert, i) => (
            <AlertCard key={alert.id} alert={alert} index={i} />
          ))}
        </AnimatePresence>
        {visible.length === 0 && (
          <div
            data-ocid="alert.empty_state"
            className="py-6 text-center font-mono text-xs"
            style={{ color: "rgba(0,0,0,0.3)" }}
          >
            No alerts — grid operating normally
          </div>
        )}
      </div>
    </motion.div>
  );
}
