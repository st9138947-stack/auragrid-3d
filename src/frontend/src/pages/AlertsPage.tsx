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
      className="text-xs font-mono font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1"
      style={{
        background: isHigh ? "oklch(0.92 0.07 25)" : "oklch(0.94 0.06 142)",
        color: isHigh ? "oklch(0.45 0.22 25)" : "oklch(0.38 0.18 142)",
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full inline-block"
        style={{
          background: isHigh ? "oklch(0.55 0.22 25)" : "oklch(0.48 0.2 142)",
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
      className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md capitalize"
      style={{
        background: isTheft ? "oklch(0.93 0.06 25)" : "oklch(0.93 0.04 262)",
        color: isTheft ? "oklch(0.45 0.22 25)" : "oklch(0.38 0.22 262)",
      }}
    >
      {isTheft ? "⚡ Theft" : "⚠ Anomaly"}
    </span>
  );
}

// ─── Charts ────────────────────────────────────────────────────────────────

function SectorLossChart({ alerts }: { alerts: AlertEntry[] }) {
  // Aggregate loss by sector (extract sector from location string)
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
      className="rounded-xl border bg-card p-5 shadow-sm flex flex-col h-full"
      style={{ borderColor: "oklch(var(--border))" }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="p-1.5 rounded-lg"
          style={{ background: "oklch(0.93 0.06 25)" }}
        >
          <DollarSign size={14} style={{ color: "oklch(0.55 0.22 25)" }} />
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
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.9 0 0)"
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
                borderRadius: 8,
                fontSize: 12,
                fontFamily: "JetBrains Mono",
              }}
              labelStyle={{ color: "oklch(0.15 0 0)", fontWeight: 700 }}
            />
            <Bar
              dataKey="loss"
              fill="oklch(0.55 0.22 25)"
              radius={[4, 4, 0, 0]}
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
      className="rounded-xl border bg-card p-5 shadow-sm flex flex-col h-full"
      style={{ borderColor: "oklch(var(--border))" }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="p-1.5 rounded-lg"
          style={{ background: "oklch(0.93 0.06 262)" }}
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
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          Waiting for live data…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart
            data={data}
            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.9 0 0)"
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
                borderRadius: 8,
                fontSize: 12,
                fontFamily: "JetBrains Mono",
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
              stroke="oklch(0.42 0.22 262)"
              strokeWidth={2}
              dot={false}
              name="Supply"
            />
            <Line
              type="monotone"
              dataKey="consumption"
              stroke="oklch(0.55 0.22 25)"
              strokeWidth={2}
              dot={false}
              name="Consumption"
              strokeDasharray="4 2"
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
      accentBg: "oklch(0.93 0.06 262)",
      borderColor: "oklch(0.82 0.09 262)",
    },
    {
      label: "Active Theft Meters",
      value: activeMeters,
      suffix: "",
      icon: Zap,
      accentColor: "oklch(0.45 0.22 25)",
      accentBg: "oklch(0.94 0.05 25)",
      borderColor: "oklch(0.85 0.08 25)",
    },
    {
      label: "Daily Loss Est.",
      value: `₹${(totalLossINR / 1000).toFixed(1)}k`,
      suffix: " INR",
      icon: DollarSign,
      accentColor: "oklch(0.5 0.2 48)",
      accentBg: "oklch(0.95 0.04 48)",
      borderColor: "oklch(0.86 0.07 48)",
    },
    {
      label: "System Efficiency",
      value: `${efficiency}`,
      suffix: "%",
      icon: GaugeCircle,
      accentColor: "oklch(0.38 0.18 142)",
      accentBg: "oklch(0.94 0.05 142)",
      borderColor: "oklch(0.83 0.1 142)",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* ─── Page Header ─── */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="font-display font-black text-2xl text-foreground tracking-tight">
                Theft Alerts Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Real-time anomaly detection — Chandigarh Power Grid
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
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.07 }}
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
              },
              i,
            ) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.08 + i * 0.06 }}
                className="rounded-xl border bg-card shadow-sm p-5 flex flex-col gap-3"
                style={{
                  borderColor,
                  borderLeftWidth: 4,
                  borderLeftColor: accentColor,
                }}
                data-ocid={`alerts.stat.${i + 1}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground leading-tight">
                    {label}
                  </span>
                  <div
                    className="p-1.5 rounded-lg shrink-0"
                    style={{ background: accentBg }}
                  >
                    <Icon size={13} style={{ color: accentColor }} />
                  </div>
                </div>
                <p
                  className="font-display font-black text-3xl leading-none"
                  style={{ color: accentColor }}
                >
                  {value}
                  <span className="text-base font-semibold opacity-70">
                    {suffix}
                  </span>
                </p>
              </motion.div>
            ),
          )}
        </motion.div>

        {/* ─── 2. Alerts Table ─── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="rounded-xl border bg-card shadow-sm overflow-hidden"
          style={{ borderColor: "oklch(var(--border))" }}
          data-ocid="alerts.table"
        >
          <div
            className="flex items-center justify-between px-5 py-4 border-b"
            style={{
              borderColor: "oklch(var(--border))",
              background: "oklch(0.97 0.03 262)",
            }}
          >
            <div className="flex items-center gap-2">
              <AlertOctagon
                size={15}
                style={{ color: "oklch(0.42 0.22 262)" }}
              />
              <h2 className="font-display font-bold text-sm text-foreground">
                Alert Log
              </h2>
              <Badge
                className="font-mono text-xs px-2 py-0"
                style={{
                  background: "oklch(0.9 0.08 262)",
                  color: "oklch(0.32 0.22 262)",
                }}
              >
                {alertLog.length} total
              </Badge>
            </div>
            <span className="text-xs font-mono text-muted-foreground">
              <span
                className="inline-block w-2 h-2 rounded-sm mr-1.5"
                style={{
                  background: "oklch(0.88 0.07 25)",
                  border: "1px solid oklch(0.78 0.1 25)",
                }}
              />
              High Risk &nbsp;
              <span
                className="inline-block w-2 h-2 rounded-sm mr-1.5"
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
              className="py-16 flex flex-col items-center gap-3 text-muted-foreground"
              data-ocid="alerts.empty_state"
            >
              <GaugeCircle size={36} className="opacity-30" />
              <p className="font-display font-semibold">
                No alerts — grid operating normally
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr
                    style={{
                      background: "oklch(0.96 0 0)",
                      borderBottom: "1px solid oklch(0.9 0 0)",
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
                  {alertLog.map((alert, i) => (
                    <tr
                      key={alert.id}
                      data-ocid={`alerts.item.${i + 1}`}
                      style={{
                        background: rowBg(alert),
                        borderBottom: `1px solid ${rowBorder(alert)}`,
                        transition: "background 0.2s",
                      }}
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
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.round((alert.probability ?? 0) * 100)}%`,
                                background:
                                  (alert.probability ?? 0) > 0.7
                                    ? "oklch(0.55 0.22 25)"
                                    : "oklch(0.65 0.18 48)",
                                transition: "width 0.5s ease",
                              }}
                            />
                          </div>
                          <span
                            className="text-xs font-mono font-bold w-8 text-right"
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
                        className="px-4 py-3 font-mono text-xs text-right pr-6 font-semibold whitespace-nowrap"
                        style={{ color: "oklch(0.35 0.18 25)" }}
                      >
                        ₹{(alert.estimatedLossINR ?? 0).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge alert={alert} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">
                        {alert.timestamp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* ─── 3. Charts Section ─── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.26 }}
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
