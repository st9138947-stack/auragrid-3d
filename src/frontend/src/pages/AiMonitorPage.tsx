import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle,
  Cpu,
  Shield,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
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

// ─── Types ────────────────────────────────────────────────────────────────────
interface AnomalyPoint {
  time: string;
  m07: number;
  m03: number;
  m08: number;
}

interface PatternEntry {
  id: string;
  name: string;
  severity: "High" | "Medium" | "Low";
  confidence: number;
  affected: number;
  timestamp: string;
}

interface PredictionEntry {
  id: string;
  text: string;
  type: "theft" | "anomaly" | "normal";
  time: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const METER_LOCATIONS = [
  "Sector 11",
  "Sector 13",
  "Sector 15",
  "Sector 17",
  "Sector 19",
  "Sector 21",
  "Sector 23",
  "Sector 25",
  "Sector 27",
  "Sector 29",
];

const INITIAL_PATTERNS: PatternEntry[] = [
  {
    id: "p1",
    name: "Sustained Load Drop",
    severity: "High",
    confidence: 91,
    affected: 2,
    timestamp: "14:32:11",
  },
  {
    id: "p2",
    name: "Night Consumption Spike",
    severity: "High",
    confidence: 87,
    affected: 3,
    timestamp: "02:14:05",
  },
  {
    id: "p3",
    name: "Meter Bypass Pattern",
    severity: "High",
    confidence: 94,
    affected: 1,
    timestamp: "11:58:47",
  },
  {
    id: "p4",
    name: "Tampered Meter Signal",
    severity: "Medium",
    confidence: 73,
    affected: 2,
    timestamp: "09:21:33",
  },
  {
    id: "p5",
    name: "Voltage Phase Imbalance",
    severity: "Medium",
    confidence: 68,
    affected: 4,
    timestamp: "16:44:02",
  },
  {
    id: "p6",
    name: "Reverse Energy Flow",
    severity: "Low",
    confidence: 52,
    affected: 1,
    timestamp: "08:05:19",
  },
];

const PREDICTION_POOL = [
  { text: "Meter M-07 shows 89% theft probability", type: "theft" as const },
  {
    text: "Anomaly detected at Sector 23 — irregular load drop",
    type: "anomaly" as const,
  },
  {
    text: "Meter M-03 confidence score elevated to 76%",
    type: "anomaly" as const,
  },
  {
    text: "Pattern match: Meter Bypass detected at M-08",
    type: "theft" as const,
  },
  {
    text: "Meter M-01 operating within normal parameters",
    type: "normal" as const,
  },
  {
    text: "Night spike anomaly at Sector 13 — 3rd occurrence",
    type: "anomaly" as const,
  },
  {
    text: "AI model re-evaluated: Meter M-06 risk score +12%",
    type: "anomaly" as const,
  },
  {
    text: "Meter M-02 shows sustained load drop for 40 mins",
    type: "theft" as const,
  },
  { text: "Meter M-09 readings stable — no anomaly", type: "normal" as const },
  {
    text: "Meter M-05 — phase imbalance detected (4.2% variance)",
    type: "anomaly" as const,
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────
function SeverityBadge({ severity }: { severity: "High" | "Medium" | "Low" }) {
  const colors = {
    High: {
      bg: "rgba(239,68,68,0.1)",
      border: "rgba(239,68,68,0.35)",
      text: "#dc2626",
    },
    Medium: {
      bg: "rgba(234,179,8,0.1)",
      border: "rgba(234,179,8,0.35)",
      text: "#ca8a04",
    },
    Low: {
      bg: "rgba(34,197,94,0.1)",
      border: "rgba(34,197,94,0.35)",
      text: "#16a34a",
    },
  };
  const c = colors[severity];
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-mono font-bold"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
      }}
    >
      {severity}
    </span>
  );
}

function RingProgress({
  value,
  size = 64,
  color,
}: { value: number; size?: number; color: string }) {
  const radius = (size - 8) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (value / 100) * circ;
  return (
    <svg
      width={size}
      height={size}
      style={{ transform: "rotate(-90deg)" }}
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(139,92,246,0.12)"
        strokeWidth={6}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
    </svg>
  );
}

function MeterRiskCard({
  name,
  location,
  risk,
  index,
}: { name: string; location: string; risk: number; index: number }) {
  const isHigh = risk > 70;
  const isMed = risk >= 30 && risk <= 70;
  const color = isHigh ? "#ef4444" : isMed ? "#d97706" : "#16a34a";
  const label = isHigh ? "HIGH RISK" : isMed ? "MODERATE" : "SAFE";
  const cardBg = isHigh
    ? "rgba(239,68,68,0.06)"
    : isMed
      ? "rgba(217,119,6,0.05)"
      : "rgba(22,163,74,0.04)";
  const cardBorder = isHigh
    ? "rgba(239,68,68,0.25)"
    : isMed
      ? "rgba(217,119,6,0.22)"
      : "rgba(22,163,74,0.2)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.45 }}
      className="rounded-xl p-3 flex flex-col items-center gap-2 transition-glow"
      style={{
        background: cardBg,
        border: `1px solid ${cardBorder}`,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <div className="relative flex items-center justify-center">
        <RingProgress value={risk} size={60} color={color} />
        <span
          className="absolute font-mono font-black text-sm"
          style={{ color }}
        >
          {risk}
        </span>
      </div>
      <div className="text-center">
        <p
          className="font-mono font-bold text-xs"
          style={{ color: "rgba(15,23,42,0.9)" }}
        >
          {name}
        </p>
        <p className="text-xs" style={{ color: "rgba(71,85,105,0.7)" }}>
          {location}
        </p>
        <span
          className="mt-1 inline-block px-2 py-0.5 rounded-full text-xs font-mono font-bold"
          style={{
            background: `${color}18`,
            border: `1px solid ${color}44`,
            color,
          }}
        >
          {label}
        </span>
      </div>
    </motion.div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export function AiMonitorPage() {
  const { gridStatus } = useGridStore();
  const [tick, setTick] = useState(0);
  const [anomalyHistory, setAnomalyHistory] = useState<AnomalyPoint[]>([]);
  const [confidence, setConfidence] = useState(87.4);
  const [uptime, setUptime] = useState(0);
  const [lastScan, setLastScan] = useState("Just now");
  const [predictions, setPredictions] = useState<PredictionEntry[]>(() =>
    PREDICTION_POOL.slice(0, 4).map((p, i) => ({
      ...p,
      id: `pred-${i}`,
      time: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }),
    })),
  );

  const tickRef = useRef(0);
  const predIdRef = useRef(100);

  // ── Simulation loop ──
  useEffect(() => {
    const id = setInterval(() => {
      const t = tickRef.current++;
      setTick(t);

      // Anomaly chart history
      const now = new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const m07 = Math.min(98, Math.max(60, 78 + Math.sin(t * 0.18) * 12));
      const m03 = Math.min(85, Math.max(35, 55 + Math.sin(t * 0.22 + 1) * 18));
      const m08 = Math.min(90, Math.max(40, 62 + Math.sin(t * 0.15 + 2) * 20));
      setAnomalyHistory((prev) => [
        ...prev.slice(-29),
        {
          time: now,
          m07: Math.round(m07),
          m03: Math.round(m03),
          m08: Math.round(m08),
        },
      ]);

      // Confidence drifts slowly
      setConfidence((c) =>
        Math.min(96, Math.max(82, c + (Math.random() - 0.5) * 0.4)),
      );

      // Uptime counter
      setUptime((u) => u + 1);

      // Last scan
      setLastScan(`${Math.floor(Math.random() * 3) + 1}s ago`);

      // Periodic new prediction
      if (t % 5 === 0) {
        const pool =
          PREDICTION_POOL[Math.floor(Math.random() * PREDICTION_POOL.length)];
        const newPred: PredictionEntry = {
          ...pool,
          id: `pred-${predIdRef.current++}`,
          time: new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }),
        };
        setPredictions((prev) => [newPred, ...prev.slice(0, 7)]);
      }
    }, 1200);
    return () => clearInterval(id);
  }, []);

  // ── Derive risk scores from grid meters ──
  const meterRisks = (gridStatus?.meters ?? []).map((m, i) => {
    const base = m.theftDetected
      ? 75 + Math.sin(tick * 0.3 + i) * 10
      : 10 + Math.sin(tick * 0.2 + i) * 12;
    return {
      name: `M-0${i + 1}`,
      location: METER_LOCATIONS[i] ?? `Sector ${11 + i * 2}`,
      risk: Math.round(Math.min(98, Math.max(3, base + m.lossPercent * 1.5))),
    };
  });

  // Fallback if grid not yet loaded
  const displayRisks =
    meterRisks.length === 10
      ? meterRisks
      : Array.from({ length: 10 }, (_, i) => ({
          name: `M-0${i + 1}`,
          location: METER_LOCATIONS[i],
          risk: [85, 22, 67, 14, 91, 38, 76, 18, 55, 9][i],
        }));

  const highRiskCount = displayRisks.filter((m) => m.risk > 70).length;
  const avgRisk = Math.round(
    displayRisks.reduce((s, m) => s + m.risk, 0) / displayRisks.length,
  );

  const formatUptime = (s: number) => {
    const h = Math.floor(s / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((s % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  const glassPanelStyle = {
    background: "rgba(255,255,255,0.72)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid rgba(139,92,246,0.18)",
    borderRadius: "1rem",
    boxShadow: "0 4px 24px rgba(139,92,246,0.08), 0 1px 4px rgba(0,0,0,0.04)",
  };

  const glassHeaderStyle = {
    ...glassPanelStyle,
    border: "1px solid rgba(139,92,246,0.24)",
    boxShadow:
      "0 0 24px rgba(139,92,246,0.1), 0 4px 24px rgba(99,102,241,0.08)",
  };

  return (
    <div
      className="min-h-screen px-4 py-6"
      style={{
        background:
          "linear-gradient(135deg, #f8faff 0%, #f0e7ff 50%, #ede9fe 100%)",
        color: "#1e1b4b",
      }}
      data-ocid="ai_monitor.page"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-5">
        {/* ── AI System Status Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          style={glassHeaderStyle}
          className="p-5"
          data-ocid="ai_monitor.status.panel"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 12px rgba(168,85,247,0.25)",
                    "0 0 28px rgba(168,85,247,0.5)",
                    "0 0 12px rgba(168,85,247,0.25)",
                  ],
                }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                className="rounded-xl p-2.5"
                style={{
                  background: "rgba(168,85,247,0.12)",
                  border: "1.5px solid rgba(168,85,247,0.4)",
                }}
              >
                <Brain size={22} style={{ color: "#a855f7" }} />
              </motion.div>
              <div>
                <h1
                  className="font-display font-black text-2xl tracking-wide"
                  style={{
                    background:
                      "linear-gradient(90deg, #a855f7 0%, #7c3aed 50%, #06b6d4 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    filter: "drop-shadow(0 0 10px rgba(168,85,247,0.35))",
                  }}
                >
                  AI MONITOR
                </h1>
                <p
                  className="text-xs font-mono"
                  style={{ color: "rgba(71,85,105,0.7)" }}
                >
                  Real-time AI Theft Detection Engine
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Active status */}
              <motion.div
                animate={{ opacity: [1, 0.6, 1] }}
                transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs font-bold"
                style={{
                  background: "rgba(168,85,247,0.1)",
                  border: "1px solid rgba(168,85,247,0.4)",
                  color: "#7c3aed",
                }}
                data-ocid="ai_monitor.status.active"
              >
                <motion.div
                  animate={{
                    boxShadow: [
                      "0 0 4px #a855f7",
                      "0 0 10px #a855f7",
                      "0 0 4px #a855f7",
                    ],
                  }}
                  transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#a855f7" }}
                />
                AI MODEL ACTIVE
              </motion.div>

              {/* Uptime */}
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs"
                style={{
                  background: "rgba(6,182,212,0.07)",
                  border: "1px solid rgba(6,182,212,0.25)",
                  color: "#0891b2",
                }}
              >
                <Activity size={11} />
                UPTIME: {formatUptime(uptime)}
              </div>

              {/* Last scan */}
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs"
                style={{
                  background: "rgba(34,197,94,0.07)",
                  border: "1px solid rgba(34,197,94,0.28)",
                  color: "#16a34a",
                }}
              >
                <CheckCircle size={11} />
                SCAN: {lastScan}
              </div>

              {/* Model version */}
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs"
                style={{
                  background: "rgba(99,102,241,0.05)",
                  border: "1px solid rgba(99,102,241,0.18)",
                  color: "rgba(71,85,105,0.8)",
                }}
              >
                <Cpu size={11} />
                v2.4.1-ETDS
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Model Performance Stats ── */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          data-ocid="ai_monitor.stats.panel"
        >
          {[
            { label: "Accuracy", value: 95.2, icon: Target, color: "#7c3aed" },
            { label: "Precision", value: 92.7, icon: Shield, color: "#0891b2" },
            {
              label: "Recall",
              value: 94.1,
              icon: TrendingUp,
              color: "#16a34a",
            },
            { label: "F1 Score", value: 93.4, icon: Zap, color: "#d97706" },
          ].map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="rounded-xl p-4 flex flex-col gap-2"
              style={{
                background: "rgba(255,255,255,0.72)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: `1px solid ${color}28`,
                boxShadow: `0 0 16px ${color}0e, 0 2px 8px rgba(0,0,0,0.04)`,
              }}
              data-ocid={`ai_monitor.stat.${label.toLowerCase()}`}
            >
              <div className="flex items-center justify-between">
                <Icon size={16} style={{ color }} />
                <span
                  className="text-xs font-mono"
                  style={{ color: "rgba(71,85,105,0.65)" }}
                >
                  {label}
                </span>
              </div>
              <div
                className="font-display font-black text-2xl"
                style={{ color }}
              >
                {value.toFixed(1)}%
              </div>
              <div
                className="h-1 rounded-full"
                style={{ background: "rgba(99,102,241,0.08)" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{
                    duration: 1.2,
                    delay: i * 0.1,
                    ease: "easeOut",
                  }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Risk Score Dashboard + AI Confidence ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Risk cards — 2/3 width */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            style={glassPanelStyle}
            className="lg:col-span-2 p-4"
            data-ocid="ai_monitor.risk_dashboard.panel"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target size={16} style={{ color: "#7c3aed" }} />
                <span
                  className="font-display font-bold text-sm"
                  style={{ color: "rgba(15,23,42,0.9)" }}
                >
                  Risk Score Dashboard
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="text-xs font-mono"
                  style={{ color: "rgba(71,85,105,0.65)" }}
                >
                  {highRiskCount} high risk — avg {avgRisk}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {displayRisks.map((m, i) => (
                <MeterRiskCard key={m.name} {...m} index={i} />
              ))}
            </div>
          </motion.div>

          {/* AI Confidence Meter — 1/3 width */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={{
              ...glassPanelStyle,
              border: "1px solid rgba(139,92,246,0.28)",
              boxShadow:
                "0 0 20px rgba(139,92,246,0.08), 0 4px 24px rgba(99,102,241,0.06)",
            }}
            className="p-4 flex flex-col"
            data-ocid="ai_monitor.confidence.panel"
          >
            <div className="flex items-center gap-2 mb-4">
              <Brain size={16} style={{ color: "#7c3aed" }} />
              <span
                className="font-display font-bold text-sm"
                style={{ color: "rgba(15,23,42,0.9)" }}
              >
                AI Confidence
              </span>
            </div>

            {/* Big arc */}
            <div className="flex flex-col items-center gap-3 flex-1 justify-center">
              <div className="relative flex items-center justify-center">
                <svg
                  width={160}
                  height={160}
                  style={{ transform: "rotate(-90deg)" }}
                  aria-hidden="true"
                >
                  <circle
                    cx={80}
                    cy={80}
                    r={65}
                    fill="none"
                    stroke="rgba(139,92,246,0.1)"
                    strokeWidth={12}
                  />
                  <circle
                    cx={80}
                    cy={80}
                    r={65}
                    fill="none"
                    stroke="rgba(139,92,246,0.15)"
                    strokeWidth={12}
                    strokeDasharray="204"
                    strokeDashoffset="204"
                  />
                  <motion.circle
                    cx={80}
                    cy={80}
                    r={65}
                    fill="none"
                    stroke="url(#aiGrad)"
                    strokeWidth={12}
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 65}`}
                    animate={{
                      strokeDashoffset: `${2 * Math.PI * 65 * (1 - confidence / 100)}`,
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                  <defs>
                    <linearGradient id="aiGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute text-center">
                  <motion.span
                    key={Math.floor(confidence)}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="font-display font-black text-3xl block"
                    style={{
                      color: "#7c3aed",
                      filter: "drop-shadow(0 0 8px rgba(139,92,246,0.4))",
                    }}
                  >
                    {confidence.toFixed(1)}%
                  </motion.span>
                  <span
                    className="text-xs font-mono"
                    style={{ color: "rgba(71,85,105,0.7)" }}
                  >
                    CONFIDENCE
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2 mt-2">
                {[
                  { label: "Detection", value: 94 },
                  { label: "Classification", value: Math.round(confidence) },
                  { label: "False Positive", value: 8 },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span
                      className="text-xs font-mono w-24"
                      style={{ color: "rgba(71,85,105,0.65)" }}
                    >
                      {label}
                    </span>
                    <div
                      className="flex-1 h-1.5 rounded-full"
                      style={{ background: "rgba(139,92,246,0.1)" }}
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background:
                            "linear-gradient(90deg, #a855f7, #06b6d4)",
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                      />
                    </div>
                    <span
                      className="text-xs font-mono w-8 text-right"
                      style={{ color: "#7c3aed" }}
                    >
                      {value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Anomaly Detection Timeline ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={glassPanelStyle}
          className="p-4"
          data-ocid="ai_monitor.anomaly_chart.panel"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity size={16} style={{ color: "#7c3aed" }} />
              <span
                className="font-display font-bold text-sm"
                style={{ color: "rgba(15,23,42,0.9)" }}
              >
                Anomaly Detection Timeline
              </span>
            </div>
            <div className="flex items-center gap-4">
              {[
                { label: "M-07", color: "#ef4444" },
                { label: "M-03", color: "#d97706" },
                { label: "M-08", color: "#7c3aed" },
              ].map(({ label, color }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div
                    className="w-3 h-1 rounded-full"
                    style={{ background: color }}
                  />
                  <span
                    className="text-xs font-mono"
                    style={{ color: "rgba(71,85,105,0.7)" }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={anomalyHistory}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gradM07" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradM03" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradM08" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(99,102,241,0.08)"
                />
                <XAxis
                  dataKey="time"
                  tick={{ fill: "rgba(71,85,105,0.55)", fontSize: 10 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "rgba(71,85,105,0.55)", fontSize: 10 }}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid rgba(139,92,246,0.25)",
                    borderRadius: 8,
                    fontSize: 12,
                    color: "#1e1b4b",
                  }}
                  labelStyle={{ color: "rgba(71,85,105,0.8)" }}
                  formatter={(value: number, name: string) => [
                    `${value}%`,
                    name.toUpperCase(),
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="m07"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fill="url(#gradM07)"
                  dot={false}
                  name="M-07"
                />
                <Area
                  type="monotone"
                  dataKey="m03"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fill="url(#gradM03)"
                  dot={false}
                  name="M-03"
                />
                <Area
                  type="monotone"
                  dataKey="m08"
                  stroke="#a855f7"
                  strokeWidth={2}
                  fill="url(#gradM08)"
                  dot={false}
                  name="M-08"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* ── Pattern Analysis + Live Predictions ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Pattern Analysis */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={glassPanelStyle}
            className="p-4"
            data-ocid="ai_monitor.patterns.panel"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} style={{ color: "#7c3aed" }} />
              <span
                className="font-display font-bold text-sm"
                style={{ color: "rgba(15,23,42,0.9)" }}
              >
                Pattern Analysis
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {INITIAL_PATTERNS.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.4 }}
                  className="flex items-center justify-between p-2.5 rounded-lg"
                  style={{
                    background: "rgba(139,92,246,0.04)",
                    border: "1px solid rgba(139,92,246,0.1)",
                  }}
                  data-ocid={`ai_monitor.pattern.item.${i + 1}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle
                      size={13}
                      style={{
                        color:
                          p.severity === "High"
                            ? "#ef4444"
                            : p.severity === "Medium"
                              ? "#d97706"
                              : "#16a34a",
                        flexShrink: 0,
                      }}
                    />
                    <span
                      className="text-xs font-mono font-semibold truncate"
                      style={{ color: "rgba(15,23,42,0.85)" }}
                    >
                      {p.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span
                      className="text-xs font-mono"
                      style={{ color: "rgba(124,58,237,0.85)" }}
                    >
                      {p.confidence}%
                    </span>
                    <span
                      className="text-xs font-mono"
                      style={{ color: "rgba(71,85,105,0.55)" }}
                    >
                      {p.affected}m
                    </span>
                    <SeverityBadge severity={p.severity} />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Live Prediction Feed */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{
              ...glassPanelStyle,
              border: "1px solid rgba(139,92,246,0.2)",
            }}
            className="p-4"
            data-ocid="ai_monitor.predictions.panel"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{
                    duration: 3,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "linear",
                  }}
                >
                  <Cpu size={16} style={{ color: "#7c3aed" }} />
                </motion.div>
                <span
                  className="font-display font-bold text-sm"
                  style={{ color: "rgba(15,23,42,0.9)" }}
                >
                  Live Prediction Feed
                </span>
              </div>
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-xs"
                style={{
                  background: "rgba(34,197,94,0.08)",
                  border: "1px solid rgba(34,197,94,0.3)",
                  color: "#16a34a",
                }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "#16a34a" }}
                />
                LIVE
              </motion.div>
            </div>

            <div
              className="flex flex-col gap-2 overflow-hidden"
              style={{ maxHeight: 340 }}
            >
              <AnimatePresence initial={false}>
                {predictions.map((pred, i) => {
                  const color =
                    pred.type === "theft"
                      ? "#ef4444"
                      : pred.type === "anomaly"
                        ? "#d97706"
                        : "#16a34a";
                  const Icon =
                    pred.type === "theft"
                      ? AlertTriangle
                      : pred.type === "anomaly"
                        ? Activity
                        : CheckCircle;
                  return (
                    <motion.div
                      key={pred.id}
                      initial={{ opacity: 0, y: -20, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.35 }}
                      className="flex items-center gap-2.5 p-2.5 rounded-lg"
                      style={{
                        background: `${color}08`,
                        border: `1px solid ${color}20`,
                      }}
                      data-ocid={`ai_monitor.prediction.item.${i + 1}`}
                    >
                      <Icon size={13} style={{ color, flexShrink: 0 }} />
                      <span
                        className="text-xs font-mono flex-1 min-w-0"
                        style={{ color: "rgba(15,23,42,0.82)" }}
                      >
                        {pred.text}
                      </span>
                      <span
                        className="text-xs font-mono shrink-0"
                        style={{ color: "rgba(71,85,105,0.5)" }}
                      >
                        {pred.time}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
