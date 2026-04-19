import {
  Activity,
  AlertTriangle,
  Shield,
  TrendingDown,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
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
  sparkColor?: string;
}

function MiniSparkline({
  color,
  isAlert,
}: { color: string; isAlert: boolean }) {
  const points = Array.from({ length: 8 }, (_, i) => ({
    x: i * 12,
    y: 20 - ((i * 7 + 3) % 14),
  }));
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const gradId = `spark-${color.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg
      width="68"
      height="20"
      viewBox="0 0 84 22"
      className="opacity-60"
      role="img"
      aria-label="sparkline"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path
        d={path}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth={isAlert ? "2" : "1.5"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnimatedNumber({
  target,
  suffix,
  color,
}: { target: string; suffix: string; color: string }) {
  const [displayed, setDisplayed] = useState("—");
  const prevRef = useRef<string>("—");
  const displayedRef = useRef<string>("—");

  useEffect(() => {
    if (target === "—" || target === prevRef.current) return;
    prevRef.current = target;
    const num = Number.parseFloat(target.replace(/[^0-9.]/g, ""));
    if (Number.isNaN(num)) {
      setDisplayed(target);
      return;
    }
    const start =
      Number.parseFloat(displayedRef.current.replace(/[^0-9.]/g, "")) || 0;
    const duration = 600;
    const startTime = performance.now();
    const decimals = target.includes(".")
      ? (target.split(".")[1]?.length ?? 0)
      : 0;
    function tick(now: number) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = start + (num - start) * eased;
      const val = current.toFixed(decimals);
      displayedRef.current = val;
      setDisplayed(val);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [target]);

  return (
    <span style={{ color }}>
      {displayed}
      <span
        className="font-mono font-normal ml-0.5 opacity-70"
        style={{ fontSize: "0.68rem" }}
      >
        {suffix}
      </span>
    </span>
  );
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
    ? "#ef4444"
    : isGood
      ? "oklch(0.5 0.22 142)"
      : "oklch(0.62 0.23 262)";
  const sparkColor = isAlert ? "#ef4444" : isGood ? "#22c55e" : "#6366f1";

  return (
    <motion.div
      initial={{ y: -18, opacity: 0, scale: 0.94 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, delay, type: "spring", stiffness: 180 }}
      className="flex-1 rounded-xl p-2.5 relative overflow-hidden min-w-0 group"
      style={{
        background: isAlert
          ? "rgba(239,68,68,0.04)"
          : isGood
            ? "rgba(22,163,74,0.04)"
            : "rgba(99,102,241,0.04)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: isAlert
          ? "1px solid rgba(239,68,68,0.28)"
          : isGood
            ? "1px solid rgba(22,163,74,0.22)"
            : "1px solid rgba(99,102,241,0.18)",
        boxShadow: isAlert
          ? "0 0 16px rgba(239,68,68,0.12), inset 0 1px 0 rgba(255,255,255,0.06)"
          : "0 0 10px rgba(99,102,241,0.07), inset 0 1px 0 rgba(255,255,255,0.06)",
        transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
        ...(isAlert
          ? { animation: "theft-pulse 1s cubic-bezier(0.4,0,0.6,1) infinite" }
          : {}),
      }}
    >
      {/* Shimmer highlight on hover */}
      <div
        className="absolute inset-0 rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 60%)",
        }}
      />

      {/* Alert pulse overlay */}
      {isAlert && (
        <motion.div
          animate={{ opacity: [0, 0.14, 0] }}
          transition={{ duration: 0.9, repeat: Number.POSITIVE_INFINITY }}
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{ background: "rgba(239,68,68,0.2)" }}
        />
      )}

      <div className="flex items-center justify-between mb-1">
        <div
          className="p-1 rounded-lg"
          style={{
            background: isAlert
              ? "rgba(239,68,68,0.12)"
              : isGood
                ? "rgba(22,163,74,0.1)"
                : "rgba(99,102,241,0.1)",
            boxShadow: isAlert ? "0 0 6px rgba(239,68,68,0.2)" : "none",
          }}
        >
          <Icon size={10} style={{ color: accentColor }} />
        </div>
        {delta && delta !== "neutral" && (
          <span
            className="text-xs font-mono font-black"
            style={{
              color: delta === "up" ? "oklch(0.5 0.22 142)" : "#ef4444",
              textShadow:
                delta === "down" ? "0 0 6px rgba(239,68,68,0.5)" : "none",
            }}
          >
            {delta === "up" ? "▲" : "▼"}
          </span>
        )}
      </div>

      {/* Value */}
      <div
        className="font-display font-black leading-none"
        style={{ fontSize: "1.3rem" }}
      >
        <AnimatedNumber target={value} suffix={unit} color={accentColor} />
      </div>

      {/* Label + sparkline row */}
      <div className="flex items-end justify-between mt-0.5">
        <div
          className="text-xs font-mono uppercase tracking-wider truncate"
          style={{
            color: "oklch(0.45 0 0)",
            fontSize: "0.63rem",
            textShadow: "0 0 8px rgba(255,255,255,0.6)",
          }}
        >
          {label}
        </div>
        <MiniSparkline color={sparkColor} isAlert={isAlert} />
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
    <div className="flex flex-col gap-1.5">
      {/* Header row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-2 px-0.5"
      >
        <Activity size={10} style={{ color: "oklch(0.62 0.23 262)" }} />
        <span
          className="text-xs font-mono uppercase tracking-widest font-bold"
          style={{ color: "rgba(255,255,255,0.85)", fontSize: "9px" }}
        >
          Live Grid Metrics
        </span>
        <motion.div
          animate={{ opacity: [1, 0.25, 1] }}
          transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY }}
          className="ml-auto w-1.5 h-1.5 rounded-full"
          style={{
            background: "oklch(0.5 0.22 142)",
            boxShadow: "0 0 5px oklch(0.5 0.22 142)",
          }}
        />
        <span
          className="text-xs font-mono font-bold"
          style={{ color: "oklch(0.5 0.22 142)", fontSize: "9px" }}
        >
          LIVE
        </span>
      </motion.div>

      {/* Metric cards row */}
      <div className="flex gap-1.5">
        <MetricCard
          label="Efficiency"
          value={efficiency !== null ? efficiency.toFixed(1) : "—"}
          unit="%"
          icon={Zap}
          isAlert={efficiency !== null && efficiency < 85}
          isGood={efficiency !== null && efficiency >= 92}
          delta={effDelta}
          delay={0.07}
        />
        <MetricCard
          label="Unexplained Loss"
          value={totalLoss !== null ? totalLoss.toFixed(2) : "—"}
          unit="%"
          icon={TrendingDown}
          isAlert={totalLoss !== null && totalLoss > 10}
          delta={lossDelta}
          delay={0.14}
        />
        <MetricCard
          label="Grid Stability"
          value={stability !== null ? stability.toFixed(1) : "—"}
          unit="%"
          icon={stability !== null && stability < 90 ? AlertTriangle : Shield}
          isAlert={stability !== null && stability < 90}
          isGood={stability !== null && stability >= 95}
          delta={stDelta}
          delay={0.21}
        />
      </div>

      {/* Theft alert banner */}
      {theftCount > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl font-mono text-xs font-black uppercase tracking-wider"
          style={{
            background:
              "linear-gradient(135deg, rgba(239,68,68,0.1), rgba(239,68,68,0.05))",
            border: "1px solid rgba(239,68,68,0.4)",
            color: "#ef4444",
            boxShadow: "0 0 16px rgba(239,68,68,0.18)",
            animation: "theft-pulse 0.8s cubic-bezier(0.4,0,0.6,1) infinite",
          }}
        >
          <motion.span
            animate={{ opacity: [1, 0, 1], scale: [1, 1.3, 1] }}
            transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
          >
            ⚠
          </motion.span>
          <span>
            {theftCount} THEFT ALERT{theftCount > 1 ? "S" : ""} ACTIVE
          </span>
          <motion.div
            animate={{
              boxShadow: [
                "0 0 4px #ef4444",
                "0 0 12px #ef4444",
                "0 0 4px #ef4444",
              ],
            }}
            transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
            className="w-2 h-2 rounded-full"
            style={{ background: "#ef4444" }}
          />
        </motion.div>
      )}
    </div>
  );
}
