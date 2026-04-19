import { BarChart2 } from "lucide-react";
import { motion } from "motion/react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useGridStore } from "../store/grid";

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipPayloadItem[];
}

function CustomTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className="rounded-lg px-3 py-2 font-mono text-xs"
      style={{
        background: "rgba(10, 15, 40, 0.88)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: "1px solid rgba(99,102,241,0.25)",
        boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
      }}
    >
      <div
        className="mb-1.5 font-bold"
        style={{ color: "rgba(255,255,255,0.85)" }}
      >
        {label}
      </div>
      {payload.map((item) => (
        <div key={item.name} className="flex justify-between gap-4">
          <span style={{ color: item.color }}>{item.name}</span>
          <span style={{ color: "rgba(255,255,255,0.75)" }}>
            {item.value.toFixed(2)} kW
          </span>
        </div>
      ))}
      {payload.length >= 2 && (
        <div
          className="mt-1.5 pt-1.5 flex justify-between"
          style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
        >
          <span style={{ color: "oklch(0.55 0.22 25)" }}>Loss%</span>
          <span style={{ color: "oklch(0.55 0.22 25)" }}>
            {payload[0].value > 0
              ? `${(
                  ((payload[0].value - (payload[1]?.value ?? 0)) /
                    payload[0].value) *
                    100
                ).toFixed(1)}%`
              : "0%"}
          </span>
        </div>
      )}
    </div>
  );
}

export function AnalysisChartPanel() {
  const { chartHistory, gridStatus } = useGridStore();
  const displayData = chartHistory.slice(-30);

  return (
    <motion.div
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.25 }}
      className="rounded-2xl overflow-hidden"
      style={{
        background: "transparent",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(99,102,241,0.18)",
        boxShadow:
          "0 8px 32px rgba(99,102,241,0.08), 0 0 0 1px rgba(255,255,255,0.04)",
        width: "100%",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div
          className="p-1 rounded-md"
          style={{ background: "rgba(99,102,241,0.08)" }}
        >
          <BarChart2 size={13} style={{ color: "oklch(0.62 0.23 262)" }} />
        </div>
        <span
          className="text-xs font-mono font-semibold uppercase tracking-widest"
          style={{ color: "oklch(0.92 0 0)" }}
        >
          Live Power Analysis
        </span>
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
          className="ml-auto w-1.5 h-1.5 rounded-full"
          style={{
            background: "oklch(0.62 0.23 262)",
            boxShadow: "0 0 6px oklch(0.62 0.23 262 / 0.6)",
          }}
        />
      </div>

      {/* Chart */}
      <div className="px-2 pt-3 pb-1" style={{ height: "148px" }}>
        {displayData.length >= 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={displayData}
              margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
            >
              <defs>
                <linearGradient id="supplyGradW" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="consumeGradW" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="lossGradW" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.07)"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 8, fill: "rgba(255,255,255,0.45)" }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 8, fill: "rgba(255,255,255,0.45)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="supply"
                name="Supply"
                stroke="#3b82f6"
                strokeWidth={1.8}
                fill="url(#supplyGradW)"
                dot={false}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="consumption"
                name="Consumption"
                stroke="#10b981"
                strokeWidth={1.8}
                fill="url(#consumeGradW)"
                dot={false}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="loss"
                name="Loss"
                stroke="#ef4444"
                strokeWidth={1.4}
                fill="url(#lossGradW)"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  className="w-1 rounded-full"
                  style={{ background: "#3b82f6", height: "24px" }}
                  animate={{ scaleY: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 0.9,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: i * 0.15,
                  }}
                />
              ))}
            </div>
            <span
              className="text-xs font-mono"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              Initialising live feed...
            </span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex gap-4 px-4 pb-3">
        {[
          { label: "Supply", color: "#3b82f6" },
          { label: "Consumption", color: "#10b981" },
          { label: "Loss", color: "#ef4444" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ background: item.color }}
            />
            <span
              className="text-xs font-mono"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Transformer stats */}
      {gridStatus && (
        <div
          className="px-4 py-2.5 font-mono text-xs space-y-1"
          style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div className="flex justify-between">
            <span style={{ color: "rgba(255,255,255,0.4)" }}>Transformer</span>
            <span style={{ color: "oklch(0.62 0.23 262)", fontWeight: 600 }}>
              {gridStatus.transformer.id}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "rgba(255,255,255,0.4)" }}>Supply</span>
            <span style={{ color: "#3b82f6", fontWeight: 600 }}>
              {gridStatus.transformer.supplyTotal.toFixed(1)} kW
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "rgba(255,255,255,0.4)" }}>Output</span>
            <span style={{ color: "#10b981", fontWeight: 600 }}>
              {gridStatus.transformer.outputTotal.toFixed(1)} kW
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}
