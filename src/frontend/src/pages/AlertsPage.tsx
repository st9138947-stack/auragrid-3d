import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Activity,
  AlertOctagon,
  DollarSign,
  GaugeCircle,
  Power,
  Trash2,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSetTheftDemo } from "../hooks/useGridData";
import { useGridStore } from "../store/grid";
import type { AlertEntry } from "../types/grid";

// ─── Helpers ───────────────────────────────────────────────────────────────

function rowBg(alert: AlertEntry): string {
  const p = alert.probability ?? 0;
  if (p > 0.7) return "oklch(0.985 0.018 25)";
  if (p > 0.5) return "oklch(0.985 0.015 48)";
  return "transparent";
}

function rowBorder(alert: AlertEntry): string {
  const p = alert.probability ?? 0;
  if (p > 0.7) return "oklch(0.88 0.07 25)";
  if (p > 0.5) return "oklch(0.88 0.06 48)";
  return "oklch(var(--border))";
}

function StatusBadge({ alert }: { alert: AlertEntry }) {
  const isHigh = (alert.probability ?? 0) > 0.7;
  return (
    <span
      className="text-xs font-mono font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5"
      style={{
        background: isHigh
          ? "linear-gradient(135deg, oklch(0.94 0.07 25), oklch(0.92 0.06 20))"
          : "linear-gradient(135deg, oklch(0.95 0.05 142), oklch(0.93 0.07 148))",
        color: isHigh ? "oklch(0.42 0.22 25)" : "oklch(0.38 0.18 142)",
        border: `1px solid ${isHigh ? "oklch(0.82 0.1 25)" : "oklch(0.82 0.12 142)"}`,
        boxShadow: isHigh
          ? "0 0 8px rgba(220,38,38,0.18)"
          : "0 0 6px rgba(22,163,74,0.12)",
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full inline-block"
        style={{
          background: isHigh ? "oklch(0.55 0.22 25)" : "oklch(0.48 0.2 142)",
          boxShadow: isHigh ? "0 0 4px rgba(220,38,38,0.6)" : "none",
        }}
      />
      {isHigh ? "Active" : "Resolved"}
    </span>
  );
}

function TypeBadge({ type }: { type: AlertEntry["type"] }) {
  const isTheft = type === "theft";
  return (
    <span
      className="text-xs font-mono font-bold px-2.5 py-1 rounded-xl capitalize inline-flex items-center gap-1"
      style={{
        background: isTheft
          ? "linear-gradient(135deg, oklch(0.95 0.06 25), oklch(0.93 0.05 20))"
          : "linear-gradient(135deg, oklch(0.94 0.04 262), oklch(0.92 0.05 270))",
        color: isTheft ? "oklch(0.42 0.22 25)" : "oklch(0.38 0.22 262)",
        border: `1px solid ${isTheft ? "oklch(0.8 0.08 25)" : "oklch(0.8 0.08 262)"}`,
        boxShadow: isTheft ? "0 0 8px rgba(220,38,38,0.15)" : "none",
      }}
    >
      {isTheft ? "⚡ Theft" : "⚠ Anomaly"}
    </span>
  );
}

// ─── Charts ────────────────────────────────────────────────────────────────

function SectorLossChart({ alerts }: { alerts: AlertEntry[] }) {
  const sectorMap: Record<string, number> = {};
  for (const a of alerts) {
    const match = a.location.match(/Sector (\d+)/i);
    const sector = match ? `Sec ${match[1]}` : a.location.split(",")[0].trim();
    sectorMap[sector] = (sectorMap[sector] || 0) + (a.estimatedLossINR ?? 0);
  }
  const data = Object.entries(sectorMap)
    .map(([sector, loss]) => ({ sector, loss }))
    .sort((a, b) => b.loss - a.loss)
    .slice(0, 8);

  return (
    <div
      className="rounded-2xl border p-5 flex flex-col h-full"
      style={{
        borderColor: "oklch(var(--border))",
        background: "oklch(var(--card))",
        boxShadow:
          "0 2px 16px rgba(220,38,38,0.05), 0 1px 4px rgba(0,0,0,0.03)",
      }}
    >
      <div className="flex items-center gap-2.5 mb-4">
        <div
          className="p-2 rounded-xl"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.94 0.05 25), oklch(0.91 0.07 20))",
            boxShadow: "0 0 10px rgba(220,38,38,0.12)",
          }}
        >
          <DollarSign size={14} style={{ color: "oklch(0.45 0.22 25)" }} />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-foreground">
            Loss by Sector
          </h3>
          <p className="text-xs text-muted-foreground">
            Estimated INR loss per sector
          </p>
        </div>
      </div>
      {data.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          No loss data
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="lossGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="oklch(0.55 0.22 25)"
                  stopOpacity={0.9}
                />
                <stop
                  offset="100%"
                  stopColor="oklch(0.65 0.18 25)"
                  stopOpacity={0.5}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.93 0 0)"
              vertical={false}
            />
            <XAxis
              dataKey="sector"
              tick={{
                fontSize: 10,
                fill: "oklch(0.4 0 0)",
                fontFamily: "JetBrains Mono",
              }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`}
              tick={{
                fontSize: 10,
                fill: "oklch(0.4 0 0)",
                fontFamily: "JetBrains Mono",
              }}
              axisLine={false}
              tickLine={false}
              width={42}
            />
            <Tooltip
              formatter={(v: number) => [
                `₹${v.toLocaleString("en-IN")}`,
                "Est. Loss",
              ]}
              contentStyle={{
                background: "oklch(0.99 0 0)",
                border: "1px solid oklch(0.88 0 0)",
                borderRadius: 12,
                fontSize: 12,
                fontFamily: "JetBrains Mono",
                boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
              }}
              labelStyle={{ color: "oklch(0.15 0 0)", fontWeight: 700 }}
            />
            <Bar
              dataKey="loss"
              fill="url(#lossGrad)"
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function SupplyConsumptionChart({
  chartHistory,
}: { chartHistory: { time: string; supply: number; consumption: number }[] }) {
  const data = chartHistory.slice(-60);

  return (
    <div
      className="rounded-2xl border p-5 flex flex-col h-full"
      style={{
        borderColor: "oklch(var(--border))",
        background: "oklch(var(--card))",
        boxShadow:
          "0 2px 16px rgba(99,102,241,0.05), 0 1px 4px rgba(0,0,0,0.03)",
      }}
    >
      <div className="flex items-center gap-2.5 mb-4">
        <div
          className="p-2 rounded-xl"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.93 0.07 262), oklch(0.9 0.09 270))",
            boxShadow: "0 0 10px rgba(99,102,241,0.15)",
          }}
        >
          <Activity size={14} style={{ color: "oklch(0.42 0.22 262)" }} />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-foreground">
            Supply vs Consumption
          </h3>
          <p className="text-xs text-muted-foreground">
            Last 60 live readings (kW)
          </p>
        </div>
      </div>
      {data.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm font-mono">
          Waiting for live data…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart
            data={data}
            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="supplyGrad" x1="0" y1="0" x2="1" y2="0">
                <stop
                  offset="0%"
                  stopColor="oklch(0.62 0.22 262)"
                  stopOpacity={0.6}
                />
                <stop
                  offset="100%"
                  stopColor="oklch(0.55 0.25 280)"
                  stopOpacity={1}
                />
              </linearGradient>
              <linearGradient id="consumptionGrad" x1="0" y1="0" x2="1" y2="0">
                <stop
                  offset="0%"
                  stopColor="oklch(0.6 0.2 25)"
                  stopOpacity={0.6}
                />
                <stop
                  offset="100%"
                  stopColor="oklch(0.55 0.22 25)"
                  stopOpacity={1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.93 0 0)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{
                fontSize: 9,
                fill: "oklch(0.4 0 0)",
                fontFamily: "JetBrains Mono",
              }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{
                fontSize: 10,
                fill: "oklch(0.4 0 0)",
                fontFamily: "JetBrains Mono",
              }}
              axisLine={false}
              tickLine={false}
              width={38}
            />
            <Tooltip
              contentStyle={{
                background: "oklch(0.99 0 0)",
                border: "1px solid oklch(0.88 0 0)",
                borderRadius: 12,
                fontSize: 12,
                fontFamily: "JetBrains Mono",
                boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
              }}
              labelStyle={{
                color: "oklch(0.15 0 0)",
                fontWeight: 700,
                marginBottom: 4,
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            />
            <Line
              type="monotone"
              dataKey="supply"
              stroke="url(#supplyGrad)"
              strokeWidth={2.5}
              dot={false}
              name="Supply"
            />
            <Line
              type="monotone"
              dataKey="consumption"
              stroke="url(#consumptionGrad)"
              strokeWidth={2.5}
              dot={false}
              name="Consumption"
              strokeDasharray="5 3"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export function AlertsPage() {
  const {
    alertLog,
    chartHistory,
    gridStatus,
    theftDemoEnabled,
    clearAlertLog,
  } = useGridStore();
  const { mutate: setTheftDemo, isPending } = useSetTheftDemo();

  const theftCount = alertLog.filter((a) => a.type === "theft").length;
  const activeMeters = theftCount;
  const totalLossINR = alertLog.reduce(
    (s, a) => s + (a.estimatedLossINR ?? 0),
    0,
  );
  const efficiency = gridStatus
    ? Math.round(gridStatus.systemEfficiency * 100)
    : 94;

  const summaryCards = [
    {
      label: "Total Alerts",
      value: alertLog.length,
      suffix: "",
      icon: TrendingUp,
      accentColor: "oklch(0.42 0.22 262)",
      accentBg:
        "linear-gradient(135deg, oklch(0.95 0.05 262), oklch(0.92 0.07 270))",
      borderColor: "oklch(0.82 0.09 262)",
      glowColor: "rgba(99,102,241,0.18)",
    },
    {
      label: "Active Theft Meters",
      value: activeMeters,
      suffix: "",
      icon: Zap,
      accentColor: "oklch(0.45 0.22 25)",
      accentBg:
        "linear-gradient(135deg, oklch(0.96 0.04 25), oklch(0.93 0.06 20))",
      borderColor: "oklch(0.85 0.08 25)",
      glowColor: "rgba(220,38,38,0.18)",
    },
    {
      label: "Daily Loss Est.",
      value: `₹${(totalLossINR / 1000).toFixed(1)}k`,
      suffix: " INR",
      icon: DollarSign,
      accentColor: "oklch(0.5 0.2 48)",
      accentBg:
        "linear-gradient(135deg, oklch(0.96 0.03 48), oklch(0.94 0.05 42))",
      borderColor: "oklch(0.86 0.07 48)",
      glowColor: "rgba(202,138,4,0.18)",
    },
    {
      label: "System Efficiency",
      value: `${efficiency}`,
      suffix: "%",
      icon: GaugeCircle,
      accentColor: "oklch(0.38 0.18 142)",
      accentBg:
        "linear-gradient(135deg, oklch(0.96 0.04 142), oklch(0.93 0.06 148))",
      borderColor: "oklch(0.83 0.1 142)",
      glowColor: "rgba(22,163,74,0.18)",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* ── Mesh gradient background ── */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 80% 50% at 20% 20%, rgba(99,102,241,0.04) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(34,211,238,0.03) 0%, transparent 70%)",
        }}
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* ─── Page Header ─── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
                Theft Alerts Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-xs font-semibold"
                  style={{
                    background: "oklch(0.93 0.06 142)",
                    border: "1px solid oklch(0.82 0.12 142)",
                    color: "oklch(0.38 0.18 142)",
                  }}
                >
                  <motion.span
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{
                      duration: 1.2,
                      repeat: Number.POSITIVE_INFINITY,
                    }}
                    className="w-1.5 h-1.5 rounded-full inline-block"
                    style={{ background: "oklch(0.5 0.22 142)" }}
                  />
                  Real-time
                </span>
                AI-powered anomaly detection — Chandigarh Power Grid
              </p>
            </div>
            <div className="flex items-center gap-2">
              <motion.div
                animate={{ opacity: [1, 0.6, 1] }}
                transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs font-semibold"
                style={{
                  background: "oklch(0.93 0.07 142)",
                  border: "1px solid oklch(0.82 0.12 142)",
                  color: "oklch(0.38 0.18 142)",
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full inline-block"
                  style={{ background: "oklch(0.5 0.22 142)" }}
                />
                Live Monitoring
              </motion.div>
              {alertLog.length > 0 && (
                <button
                  type="button"
                  data-ocid="alerts.clear_button"
                  onClick={clearAlertLog}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-smooth hover:bg-muted"
                  style={{
                    borderColor: "oklch(var(--border))",
                    color: "oklch(var(--muted-foreground))",
                  }}
                >
                  <Trash2 size={12} />
                  Clear All
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* ─── 1. Summary Stats Row ─── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
          data-ocid="alerts.summary.section"
        >
          {summaryCards.map(
            (
              {
                label,
                value,
                suffix,
                icon: Icon,
                accentColor,
                accentBg,
                borderColor,
                glowColor,
              },
              i,
            ) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.08 + i * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden group cursor-default"
                style={{
                  background: accentBg,
                  borderColor,
                  border: `1px solid ${borderColor}`,
                  borderLeftWidth: 4,
                  borderLeftColor: accentColor,
                  boxShadow: `0 2px 12px ${glowColor}, 0 1px 3px rgba(0,0,0,0.04)`,
                  transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
                }}
                data-ocid={`alerts.stat.${i + 1}`}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow =
                    `0 8px 32px ${glowColor}, 0 4px 12px rgba(0,0,0,0.06)`;
                  (e.currentTarget as HTMLDivElement).style.transform =
                    "translateY(-2px) scale(1.01)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow =
                    `0 2px 12px ${glowColor}, 0 1px 3px rgba(0,0,0,0.04)`;
                  (e.currentTarget as HTMLDivElement).style.transform = "none";
                }}
              >
                {/* Shimmer */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 60%)",
                  }}
                />
                <div className="flex items-center justify-between relative">
                  <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground leading-tight">
                    {label}
                  </span>
                  <div
                    className="p-2 rounded-xl shrink-0"
                    style={{
                      background: "rgba(255,255,255,0.7)",
                      boxShadow: `0 0 8px ${glowColor}`,
                    }}
                  >
                    <Icon size={14} style={{ color: accentColor }} />
                  </div>
                </div>
                <motion.p
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.4 }}
                  className="font-display font-black leading-none relative"
                  style={{
                    fontSize: "clamp(22px, 3vw, 32px)",
                    color: accentColor,
                  }}
                >
                  {value}
                  <span className="text-base font-semibold opacity-70 ml-0.5">
                    {suffix}
                  </span>
                </motion.p>
              </motion.div>
            ),
          )}
        </motion.div>

        {/* ─── 2. Alerts Table ─── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl overflow-hidden"
          style={{
            border: "1px solid oklch(var(--border))",
            boxShadow:
              "0 4px 24px rgba(99,102,241,0.07), 0 1px 4px rgba(0,0,0,0.04)",
          }}
          data-ocid="alerts.table"
        >
          <div
            className="flex items-center justify-between px-5 py-4 border-b"
            style={{
              borderColor: "oklch(var(--border))",
              background:
                "linear-gradient(135deg, oklch(0.97 0.025 262), oklch(0.98 0.01 265))",
            }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="p-2 rounded-xl"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.92 0.08 262), oklch(0.9 0.1 270))",
                  boxShadow: "0 0 10px rgba(99,102,241,0.2)",
                }}
              >
                <AlertOctagon
                  size={14}
                  style={{ color: "oklch(0.42 0.22 262)" }}
                />
              </div>
              <div>
                <h2 className="font-display font-bold text-sm text-foreground">
                  Alert Log
                </h2>
                <p className="text-xs text-muted-foreground font-mono">
                  Live anomaly detection events
                </p>
              </div>
              <Badge
                className="font-mono text-xs px-2 py-0"
                style={{
                  background: "oklch(0.88 0.08 262)",
                  color: "oklch(0.32 0.22 262)",
                }}
              >
                {alertLog.length} total
              </Badge>
            </div>
            <span className="text-xs font-mono text-muted-foreground flex items-center gap-2">
              <span
                className="inline-block w-2 h-2 rounded-sm"
                style={{
                  background: "oklch(0.88 0.07 25)",
                  border: "1px solid oklch(0.78 0.1 25)",
                }}
              />
              High Risk
              <span
                className="inline-block w-2 h-2 rounded-sm"
                style={{
                  background: "oklch(0.94 0.05 78)",
                  border: "1px solid oklch(0.82 0.09 78)",
                }}
              />
              Medium
            </span>
          </div>

          {alertLog.length === 0 ? (
            <div
              className="py-16 flex flex-col items-center gap-4 bg-card"
              data-ocid="alerts.empty_state"
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.94 0.04 262), oklch(0.92 0.06 270))",
                  boxShadow: "0 0 20px rgba(99,102,241,0.1)",
                }}
              >
                <GaugeCircle
                  size={28}
                  style={{ color: "oklch(0.62 0.23 262)", opacity: 0.6 }}
                />
              </div>
              <div className="text-center">
                <p className="font-display font-semibold text-foreground">
                  Grid operating normally
                </p>
                <p className="text-sm text-muted-foreground mt-1 font-mono">
                  No alerts detected
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto bg-card">
              <table className="w-full text-sm">
                <thead>
                  <tr
                    style={{
                      background: "oklch(0.97 0 0)",
                      borderBottom: "1px solid oklch(0.92 0 0)",
                    }}
                  >
                    {[
                      "Meter",
                      "Location",
                      "Type",
                      "Probability",
                      "Est. Loss INR",
                      "Status",
                      "Timestamp",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-2.5 text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {alertLog.map((alert, i) => {
                    const isHighRisk = (alert.probability ?? 0) > 0.7;
                    return (
                      <motion.tr
                        key={alert.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(i * 0.03, 0.3) }}
                        data-ocid={`alerts.item.${i + 1}`}
                        style={{
                          background: rowBg(alert),
                          borderBottom: `1px solid ${rowBorder(alert)}`,
                          transition: "background 0.3s",
                          ...(isHighRisk
                            ? {
                                animation:
                                  "theft-row-glow 1.2s ease-in-out infinite",
                              }
                            : {}),
                        }}
                        className="hover:brightness-95"
                      >
                        <td className="px-4 py-3 font-mono font-semibold text-xs text-foreground whitespace-nowrap">
                          {alert.meterName}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap max-w-[160px] truncate">
                          {alert.location}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <TypeBadge type={alert.type} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2 min-w-[90px]">
                            <div
                              className="flex-1 h-1.5 rounded-full overflow-hidden"
                              style={{ background: "oklch(0.92 0 0)" }}
                            >
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${Math.round((alert.probability ?? 0) * 100)}%`,
                                }}
                                transition={{ duration: 0.6, ease: "easeOut" }}
                                className="h-full rounded-full"
                                style={{
                                  background:
                                    (alert.probability ?? 0) > 0.7
                                      ? "linear-gradient(90deg, oklch(0.65 0.2 25), oklch(0.55 0.22 25))"
                                      : "linear-gradient(90deg, oklch(0.72 0.14 48), oklch(0.65 0.18 48))",
                                  boxShadow: isHighRisk
                                    ? "0 0 6px rgba(220,38,38,0.5)"
                                    : "none",
                                }}
                              />
                            </div>
                            <span
                              className="text-xs font-mono font-black w-8 text-right"
                              style={{
                                color:
                                  (alert.probability ?? 0) > 0.7
                                    ? "oklch(0.45 0.22 25)"
                                    : "oklch(0.55 0.16 48)",
                              }}
                            >
                              {Math.round((alert.probability ?? 0) * 100)}%
                            </span>
                          </div>
                        </td>
                        <td
                          className="px-4 py-3 font-mono text-xs text-right pr-6 font-bold whitespace-nowrap"
                          style={{ color: "oklch(0.35 0.18 25)" }}
                        >
                          ₹
                          {(alert.estimatedLossINR ?? 0).toLocaleString(
                            "en-IN",
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge alert={alert} />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">
                          {alert.timestamp}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* ─── 3. Charts Section ─── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="grid md:grid-cols-2 gap-5"
          data-ocid="alerts.charts.section"
        >
          <SectorLossChart alerts={alertLog} />
          <SupplyConsumptionChart chartHistory={chartHistory} />
        </motion.div>

        {/* ─── 4. Theft Demo Toggle ─── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.34 }}
          className="rounded-xl border bg-card shadow-sm overflow-hidden"
          style={{
            borderColor: theftDemoEnabled
              ? "oklch(0.8 0.1 25)"
              : "oklch(var(--border))",
          }}
          data-ocid="alerts.demo.card"
        >
          <div
            className="flex items-center gap-3 px-5 py-4 border-b"
            style={{
              borderColor: theftDemoEnabled
                ? "oklch(0.85 0.08 25)"
                : "oklch(var(--border))",
              background: theftDemoEnabled
                ? "oklch(0.97 0.04 25)"
                : "oklch(0.97 0.03 262)",
            }}
          >
            <div
              className="p-2 rounded-lg"
              style={{
                background: theftDemoEnabled
                  ? "oklch(0.92 0.08 25)"
                  : "oklch(0.91 0.07 262)",
              }}
            >
              <Power
                size={15}
                style={{
                  color: theftDemoEnabled
                    ? "oklch(0.45 0.22 25)"
                    : "oklch(0.42 0.22 262)",
                }}
              />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm text-foreground">
                Demo Theft Mode
              </h2>
              <p className="text-xs text-muted-foreground">
                Enable to simulate live theft events for judges
              </p>
            </div>
          </div>
          <div className="px-5 py-5 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="flex-1">
              <p className="text-sm text-foreground font-medium mb-1">
                {theftDemoEnabled
                  ? "🔴 Demo Active — Theft events being injected"
                  : "⚪ Demo Inactive — Real grid data only"}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                When enabled, the backend simulates active theft scenarios
                across multiple Chandigarh sectors, triggering alerts in real
                time. Use this during live demos to showcase the full detection
                pipeline.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono font-semibold text-muted-foreground">
                {theftDemoEnabled ? "ON" : "OFF"}
              </span>
              <Switch
                data-ocid="alerts.theft_demo.toggle"
                checked={theftDemoEnabled}
                disabled={isPending}
                onCheckedChange={(v) => setTheftDemo(v)}
                style={
                  theftDemoEnabled
                    ? { background: "oklch(0.55 0.22 25)" }
                    : undefined
                }
              />
              {theftDemoEnabled && (
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{
                    duration: 0.9,
                    repeat: Number.POSITIVE_INFINITY,
                  }}
                  className="text-xs font-mono font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: "oklch(0.92 0.07 25)",
                    color: "oklch(0.45 0.22 25)",
                  }}
                >
                  LIVE
                </motion.span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
