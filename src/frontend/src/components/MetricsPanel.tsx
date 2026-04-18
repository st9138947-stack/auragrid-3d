import {
  Activity,
  AlertTriangle,
  Shield,
  TrendingDown,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef } from "react";
import { useGridStore } from "../store/grid";

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  icon: React.ComponentType<{
    size?: number;
    className?: string;
    style?: React.CSSProperties;
  }>;
  isAlert: boolean;
  isGood?: boolean;
  delta?: "up" | "down" | "neutral";
  delay: number;
}

function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  isAlert,
  isGood,
  delta,
  delay,
}: MetricCardProps) {
  const accentColor = isAlert
    ? "oklch(0.55 0.22 25)"
    : isGood
      ? "oklch(0.5 0.22 142)"
      : "oklch(0.62 0.23 262)";

  const bgColor = isAlert
    ? "rgba(220, 38, 38, 0.06)"
    : isGood
      ? "rgba(22, 163, 74, 0.05)"
      : "rgba(59, 130, 246, 0.05)";

  const borderColor = isAlert
    ? "rgba(220, 38, 38, 0.25)"
    : isGood
      ? "rgba(22, 163, 74, 0.2)"
      : "rgba(99, 102, 241, 0.15)";

  return (
    <motion.div
      initial={{ y: -16, opacity: 0, scale: 0.96 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, delay, type: "spring", stiffness: 160 }}
      className="flex-1 rounded-xl p-3 relative overflow-hidden min-w-0"
      style={{
        background: bgColor,
        border: `1px solid ${borderColor}`,
      }}
    >
      {/* Alert pulse overlay */}
      {isAlert && (
        <motion.div
          animate={{ opacity: [0, 0.1, 0] }}
          transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY }}
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{ background: "rgba(220, 38, 38, 0.18)" }}
        />
      )}

      {/* Icon row */}
      <div className="flex items-center justify-between mb-1.5">
        <div
          className="p-1 rounded-md"
          style={{
            background: isAlert
              ? "rgba(220,38,38,0.1)"
              : "rgba(99,102,241,0.08)",
          }}
        >
          <Icon size={13} style={{ color: accentColor }} />
        </div>
        {delta && delta !== "neutral" && (
          <span
            className="text-xs font-mono font-bold"
            style={{
              color:
                delta === "up" ? "oklch(0.5 0.22 142)" : "oklch(0.55 0.22 25)",
            }}
          >
            {delta === "up" ? "▲" : "▼"}
          </span>
        )}
      </div>

      {/* Value */}
      <motion.div
        animate={isAlert ? { opacity: [1, 0.6, 1] } : {}}
        transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
        className="font-display font-black leading-none"
        style={{
          fontSize: "1.6rem",
          color: accentColor,
        }}
      >
        {value}
        <span
          className="font-mono font-normal ml-0.5"
          style={{ color: "oklch(0.5 0 0)", fontSize: "0.7rem" }}
        >
          {unit}
        </span>
      </motion.div>

      {/* Label */}
      <div
        className="text-xs font-mono uppercase tracking-wider mt-0.5 truncate"
        style={{ color: "oklch(0.45 0 0)", fontSize: "0.65rem" }}
      >
        {label}
      </div>
    </motion.div>
  );
}

export function MetricsPanel() {
  const { gridStatus } = useGridStore();
  const prevEfficiencyRef = useRef<number | null>(null);
  const prevStabilityRef = useRef<number | null>(null);
  const prevLossRef = useRef<number | null>(null);

  const efficiency = gridStatus ? gridStatus.systemEfficiency : null;
  const stability = gridStatus ? gridStatus.gridStability : null;
  const totalLoss = gridStatus ? gridStatus.totalLoss : null;
  const theftCount = gridStatus
    ? gridStatus.meters.filter((m) => m.theftDetected).length
    : 0;

  const effDelta: "up" | "down" | "neutral" =
    efficiency !== null && prevEfficiencyRef.current !== null
      ? efficiency > prevEfficiencyRef.current
        ? "up"
        : efficiency < prevEfficiencyRef.current
          ? "down"
          : "neutral"
      : "neutral";
  const stDelta: "up" | "down" | "neutral" =
    stability !== null && prevStabilityRef.current !== null
      ? stability > prevStabilityRef.current
        ? "up"
        : stability < prevStabilityRef.current
          ? "down"
          : "neutral"
      : "neutral";
  const lossDelta: "up" | "down" | "neutral" =
    totalLoss !== null && prevLossRef.current !== null
      ? totalLoss > prevLossRef.current
        ? "up"
        : totalLoss < prevLossRef.current
          ? "down"
          : "neutral"
      : "neutral";

  if (efficiency !== null) prevEfficiencyRef.current = efficiency;
  if (stability !== null) prevStabilityRef.current = stability;
  if (totalLoss !== null) prevLossRef.current = totalLoss;

  return (
    <div className="flex flex-col gap-2">
      {/* Header row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-2 px-0.5"
      >
        <Activity size={12} style={{ color: "oklch(0.62 0.23 262)" }} />
        <span
          className="text-xs font-mono uppercase tracking-widest font-semibold"
          style={{ color: "oklch(0.35 0 0)" }}
        >
          Grid Metrics
        </span>
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
          className="ml-auto w-1.5 h-1.5 rounded-full"
          style={{ background: "oklch(0.5 0.22 142)" }}
        />
        <span
          className="text-xs font-mono"
          style={{ color: "oklch(0.5 0 0)", fontSize: "10px" }}
        >
          LIVE
        </span>
      </motion.div>

      {/* Metric cards row */}
      <div className="flex gap-2">
        <MetricCard
          label="Efficiency"
          value={efficiency !== null ? efficiency.toFixed(1) : "—"}
          unit="%"
          icon={Zap}
          isAlert={efficiency !== null && efficiency < 85}
          isGood={efficiency !== null && efficiency >= 92}
          delta={effDelta}
          delay={0.08}
        />
        <MetricCard
          label="Unexplained Loss"
          value={totalLoss !== null ? totalLoss.toFixed(2) : "—"}
          unit="%"
          icon={TrendingDown}
          isAlert={totalLoss !== null && totalLoss > 10}
          delta={lossDelta}
          delay={0.16}
        />
        <MetricCard
          label="Grid Stability"
          value={stability !== null ? stability.toFixed(1) : "—"}
          unit="%"
          icon={stability !== null && stability < 90 ? AlertTriangle : Shield}
          isAlert={stability !== null && stability < 90}
          isGood={stability !== null && stability >= 95}
          delta={stDelta}
          delay={0.24}
        />
      </div>

      {/* Theft alert banner */}
      {theftCount > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg font-mono text-xs font-bold"
          style={{
            background: "rgba(220, 38, 38, 0.08)",
            border: "1px solid rgba(220, 38, 38, 0.3)",
            color: "oklch(0.55 0.22 25)",
          }}
        >
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
          >
            ⚠
          </motion.span>
          <span>
            {theftCount} THEFT ALERT{theftCount > 1 ? "S" : ""} ACTIVE
          </span>
        </motion.div>
      )}
    </div>
  );
}
