import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Radio,
  Shield,
  ShieldAlert,
  TrendingUp,
  Wrench,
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

/* ── Types ── */
interface TamperRow {
  id: string;
  location: string;
  type: string;
  confidence: number;
  status: "Active" | "Investigating" | "Resolved";
}

interface FeedEntry {
  id: number;
  ts: string;
  meterId: string;
  type: string;
  confidence: number;
  icon: React.ReactNode;
}

/* ── Static data ── */
const TIMELINE_DATA = [
  { day: "Mon", incidents: 3 },
  { day: "Tue", incidents: 5 },
  { day: "Wed", incidents: 2 },
  { day: "Thu", incidents: 8 },
  { day: "Fri", incidents: 6 },
  { day: "Sat", incidents: 4 },
  { day: "Sun", incidents: 7 },
];

const TAMPERING_TYPES = [
  { label: "Seal Breaking", icon: Shield, count: 8, severity: "Critical" },
  { label: "Meter Bypass", icon: Zap, count: 6, severity: "Critical" },
  { label: "Magnetic Interference", icon: Radio, count: 4, severity: "High" },
  { label: "Phase Reversal", icon: Activity, count: 3, severity: "High" },
  { label: "CT Tampering", icon: Wrench, count: 1, severity: "Medium" },
  { label: "Remote Bypass", icon: ShieldAlert, count: 1, severity: "Medium" },
];

const SEVERITY_COLORS: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  Critical: {
    bg: "rgba(220,38,38,0.1)",
    text: "#dc2626",
    border: "rgba(220,38,38,0.35)",
  },
  High: {
    bg: "rgba(234,88,12,0.1)",
    text: "#c2410c",
    border: "rgba(234,88,12,0.35)",
  },
  Medium: {
    bg: "rgba(161,98,7,0.1)",
    text: "#92400e",
    border: "rgba(161,98,7,0.3)",
  },
};

const METERS_TABLE: TamperRow[] = [
  {
    id: "MTR-1042",
    location: "Sector 12, Chandigarh",
    type: "Seal Breaking",
    confidence: 94,
    status: "Active",
  },
  {
    id: "MTR-2087",
    location: "Sector 17, Chandigarh",
    type: "Meter Bypass",
    confidence: 88,
    status: "Investigating",
  },
  {
    id: "MTR-3155",
    location: "Sector 22, Chandigarh",
    type: "Magnetic Interference",
    confidence: 76,
    status: "Active",
  },
  {
    id: "MTR-0931",
    location: "Sector 34, Chandigarh",
    type: "Phase Reversal",
    confidence: 91,
    status: "Resolved",
  },
  {
    id: "MTR-4412",
    location: "Sector 8, Chandigarh",
    type: "Seal Breaking",
    confidence: 58,
    status: "Investigating",
  },
  {
    id: "MTR-5673",
    location: "Sector 29, Chandigarh",
    type: "CT Tampering",
    confidence: 83,
    status: "Active",
  },
  {
    id: "MTR-1298",
    location: "Sector 11, Chandigarh",
    type: "Remote Bypass",
    confidence: 69,
    status: "Resolved",
  },
  {
    id: "MTR-7084",
    location: "Sector 45, Chandigarh",
    type: "Meter Bypass",
    confidence: 97,
    status: "Active",
  },
  {
    id: "MTR-6321",
    location: "Sector 18, Chandigarh",
    type: "Phase Reversal",
    confidence: 55,
    status: "Resolved",
  },
  {
    id: "MTR-8800",
    location: "Sector 38, Chandigarh",
    type: "Magnetic Interference",
    confidence: 80,
    status: "Investigating",
  },
];

const FEED_TEMPLATES = [
  { meterId: "MTR-2044", type: "Seal Breaking", confidence: 92 },
  { meterId: "MTR-5511", type: "Meter Bypass", confidence: 87 },
  { meterId: "MTR-3302", type: "Magnetic Interference", confidence: 73 },
  { meterId: "MTR-1177", type: "Phase Reversal", confidence: 95 },
  { meterId: "MTR-9903", type: "CT Tampering", confidence: 66 },
  { meterId: "MTR-4481", type: "Remote Bypass", confidence: 81 },
];

function fmtTime() {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  });
}

/* ── Confidence bar ── */
function ConfidenceBar({ value }: { value: number }) {
  const color = value >= 80 ? "#16a34a" : value >= 60 ? "#d97706" : "#dc2626";
  return (
    <div className="flex items-center gap-2">
      <div
        style={{
          flex: 1,
          height: 6,
          borderRadius: 4,
          background: "rgba(0,0,0,0.07)",
          overflow: "hidden",
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
          style={{ height: "100%", background: color, borderRadius: 4 }}
        />
      </div>
      <span
        style={{
          fontSize: 11,
          fontFamily: "var(--font-mono)",
          color,
          minWidth: 32,
        }}
      >
        {value}%
      </span>
    </div>
  );
}

/* ── Status badge ── */
function StatusBadge({ status }: { status: TamperRow["status"] }) {
  const map = {
    Active: {
      bg: "rgba(220,38,38,0.1)",
      color: "#dc2626",
      border: "rgba(220,38,38,0.4)",
      pulse: true,
    },
    Investigating: {
      bg: "rgba(161,98,7,0.1)",
      color: "#92400e",
      border: "rgba(161,98,7,0.4)",
      pulse: false,
    },
    Resolved: {
      bg: "rgba(22,163,74,0.1)",
      color: "#16a34a",
      border: "rgba(22,163,74,0.35)",
      pulse: false,
    },
  };
  const s = map[status];
  return (
    <span
      className="flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-xs font-semibold"
      style={{
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {s.pulse && (
        <motion.span
          animate={{ scale: [1, 1.6, 1] }}
          transition={{ duration: 0.7, repeat: Number.POSITIVE_INFINITY }}
          style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: s.color,
            display: "inline-block",
          }}
        />
      )}
      {!s.pulse && (
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: s.color,
            display: "inline-block",
          }}
        />
      )}
      {status}
    </span>
  );
}

/* ── Page component ── */
export function MeterTamperingPage() {
  const [feedEntries, setFeedEntries] = useState<FeedEntry[]>([]);
  const feedCounter = useRef(0);

  /* Seed initial feed */
  useEffect(() => {
    const initial: FeedEntry[] = FEED_TEMPLATES.slice(0, 4).map((t, i) => ({
      id: i,
      ts: fmtTime(),
      meterId: t.meterId,
      type: t.type,
      confidence: t.confidence,
      icon: <Wrench size={13} />,
    }));
    feedCounter.current = initial.length;
    setFeedEntries(initial);
  }, []);

  /* Live feed ticker */
  useEffect(() => {
    const id = setInterval(() => {
      const tmpl =
        FEED_TEMPLATES[Math.floor(Math.random() * FEED_TEMPLATES.length)];
      const entry: FeedEntry = {
        id: feedCounter.current++,
        ts: fmtTime(),
        meterId: tmpl.meterId,
        type: tmpl.type,
        confidence: Math.max(
          55,
          Math.min(98, tmpl.confidence + Math.floor(Math.random() * 10) - 5),
        ),
        icon: <Wrench size={13} />,
      };
      setFeedEntries((prev) => [entry, ...prev].slice(0, 10));
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const amber = "#c2410c";
  const amberGg = "#fb923c";

  /* Panel style — light glassmorphism */
  const panel: React.CSSProperties = {
    background: "rgba(255,255,255,0.72)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    border: "1px solid rgba(251,146,60,0.22)",
    borderRadius: "1rem",
    boxShadow: "0 0 18px rgba(251,146,60,0.08), 0 4px 24px rgba(0,0,0,0.04)",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      style={{
        padding: "90px 20px 40px",
        minHeight: "100dvh",
        background:
          "linear-gradient(135deg, #fffbf5 0%, #fff7ed 50%, #fef3c7 100%)",
        color: "#1c1917",
      }}
    >
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        {/* ── Page header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.55 }}
          className="mb-7"
        >
          <div className="flex items-center gap-3 mb-2">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{
                duration: 10,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
              style={{
                background: "rgba(251,146,60,0.12)",
                border: "1.5px solid rgba(251,146,60,0.45)",
                borderRadius: "0.75rem",
                padding: "0.5rem",
              }}
            >
              <Wrench size={20} style={{ color: amber }} />
            </motion.div>
            <div>
              <h1
                className="font-display font-black tracking-widest uppercase"
                style={{
                  fontSize: "clamp(18px, 2.8vw, 28px)",
                  letterSpacing: "0.12em",
                  background:
                    "linear-gradient(90deg, #fb923c 0%, #f59e0b 55%, #fbbf24 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  filter: "drop-shadow(0 0 10px rgba(251,146,60,0.35))",
                }}
              >
                METER TAMPERING DETECTION
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{
                    duration: 1.5,
                    repeat: Number.POSITIVE_INFINITY,
                  }}
                  style={{
                    display: "inline-block",
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: amberGg,
                    boxShadow: "0 0 8px rgba(251,146,60,0.5)",
                  }}
                />
                <span
                  className="font-mono text-xs tracking-widest uppercase"
                  style={{ color: amber }}
                >
                  REAL-TIME TAMPERING ANALYSIS
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Section 1: Summary cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "Total Incidents",
              value: 23,
              icon: ShieldAlert,
              color: "#c2410c",
              glow: "rgba(194,65,12,0.18)",
              borderLeft: "#fb923c",
              pulse: false,
            },
            {
              label: "Active Alerts",
              value: 7,
              icon: AlertTriangle,
              color: "#dc2626",
              glow: "rgba(220,38,38,0.2)",
              borderLeft: "#ef4444",
              pulse: true,
            },
            {
              label: "Under Investigation",
              value: 4,
              icon: Eye,
              color: "#92400e",
              glow: "rgba(146,64,14,0.15)",
              borderLeft: "#d97706",
              pulse: false,
            },
            {
              label: "Resolved Cases",
              value: 12,
              icon: CheckCircle2,
              color: "#16a34a",
              glow: "rgba(22,163,74,0.15)",
              borderLeft: "#22c55e",
              pulse: false,
            },
          ].map(
            (
              { label, value, icon: Icon, color, glow, borderLeft, pulse },
              i,
            ) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.5 }}
                data-ocid={`tampering.summary.item.${i + 1}`}
                style={{
                  ...panel,
                  borderLeft: `4px solid ${borderLeft}`,
                  boxShadow: pulse
                    ? `0 0 20px ${glow}, 0 4px 16px rgba(0,0,0,0.05)`
                    : `0 0 12px ${glow}, 0 4px 16px rgba(0,0,0,0.04)`,
                  padding: "1.1rem 1.25rem",
                  animation: pulse
                    ? "tamper-pulse 1s cubic-bezier(0.4,0,0.6,1) infinite"
                    : undefined,
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p
                      className="font-mono text-xs uppercase tracking-wider mb-1"
                      style={{ color: "rgba(120,53,15,0.6)" }}
                    >
                      {label}
                    </p>
                    <motion.p
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        delay: 0.25 + i * 0.08,
                        duration: 0.45,
                        type: "spring",
                      }}
                      className="font-display font-black"
                      style={{
                        fontSize: "clamp(24px, 3.5vw, 36px)",
                        color,
                        lineHeight: 1,
                      }}
                    >
                      {value}
                    </motion.p>
                  </div>
                  <div
                    style={{
                      background: `${color}12`,
                      borderRadius: "0.6rem",
                      padding: "0.5rem",
                    }}
                  >
                    <Icon size={18} style={{ color }} />
                  </div>
                </div>
                <TrendingUp
                  size={11}
                  style={{ color: "rgba(120,53,15,0.3)", marginTop: 6 }}
                />
              </motion.div>
            ),
          )}
        </div>

        {/* ── Section 2: Types grid + Timeline ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          {/* Tampering types */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.55 }}
            style={{ ...panel, padding: "1.25rem" }}
            data-ocid="tampering.types.panel"
          >
            <h2
              className="font-display font-bold text-sm uppercase tracking-widest mb-4"
              style={{ color: "#c2410c" }}
            >
              Tampering Types
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {TAMPERING_TYPES.map(
                ({ label, icon: Icon, count, severity }, i) => {
                  const sc = SEVERITY_COLORS[severity];
                  return (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.35 + i * 0.07 }}
                      whileHover={{ scale: 1.03, translateY: -2 }}
                      style={{
                        background: "rgba(251,146,60,0.05)",
                        border: "1px solid rgba(251,146,60,0.18)",
                        borderRadius: "0.75rem",
                        padding: "0.85rem 1rem",
                        transition: "all 0.2s",
                      }}
                      data-ocid={`tampering.type.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          style={{
                            background: "rgba(251,146,60,0.1)",
                            borderRadius: "0.5rem",
                            padding: "0.3rem",
                          }}
                        >
                          <Icon size={14} style={{ color: "#c2410c" }} />
                        </div>
                        <span
                          className="font-body font-semibold text-xs"
                          style={{ color: "rgba(28,25,23,0.85)" }}
                        >
                          {label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span
                          className="font-display font-black text-xl"
                          style={{ color: "#c2410c" }}
                        >
                          {count}
                        </span>
                        <span
                          className="font-mono text-xs px-2 py-0.5 rounded-full"
                          style={{
                            background: sc.bg,
                            color: sc.text,
                            border: `1px solid ${sc.border}`,
                          }}
                        >
                          {severity}
                        </span>
                      </div>
                    </motion.div>
                  );
                },
              )}
            </div>
          </motion.div>

          {/* Detection timeline chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.55 }}
            style={{ ...panel, padding: "1.25rem" }}
            data-ocid="tampering.timeline.panel"
          >
            <h2
              className="font-display font-bold text-sm uppercase tracking-widest mb-4"
              style={{ color: "#c2410c" }}
            >
              Detection Timeline — Last 7 Days
            </h2>
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart
                data={TIMELINE_DATA}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="tamperGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fb923c" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#fb923c" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(251,146,60,0.12)"
                />
                <XAxis
                  dataKey="day"
                  tick={{
                    fill: "rgba(120,53,15,0.6)",
                    fontSize: 11,
                    fontFamily: "var(--font-mono)",
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{
                    fill: "rgba(120,53,15,0.5)",
                    fontSize: 11,
                    fontFamily: "var(--font-mono)",
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid rgba(251,146,60,0.3)",
                    borderRadius: 8,
                    color: "#c2410c",
                    fontFamily: "var(--font-mono)",
                    fontSize: 12,
                  }}
                  itemStyle={{ color: "#c2410c" }}
                  labelStyle={{ color: "rgba(120,53,15,0.7)" }}
                />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  stroke="#fb923c"
                  strokeWidth={2.5}
                  fill="url(#tamperGrad)"
                  dot={{ fill: "#fb923c", r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "#fb923c" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* ── Section 3: Affected meters table ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.55 }}
          style={{ ...panel, padding: "1.25rem", marginBottom: "1.5rem" }}
          data-ocid="tampering.meters.table"
        >
          <h2
            className="font-display font-bold text-sm uppercase tracking-widest mb-4"
            style={{ color: "#c2410c" }}
          >
            Affected Meters
          </h2>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "separate",
                borderSpacing: "0 4px",
              }}
            >
              <thead>
                <tr>
                  {[
                    "Meter ID",
                    "Location",
                    "Tampering Type",
                    "Confidence",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "8px 14px",
                        textAlign: "left",
                        fontSize: 11,
                        fontFamily: "var(--font-mono)",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: "rgba(120,53,15,0.55)",
                        borderBottom: "1px solid rgba(251,146,60,0.18)",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {METERS_TABLE.map((row, i) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.04 }}
                    data-ocid={`tampering.meter.item.${i + 1}`}
                    style={{
                      background:
                        row.status === "Active"
                          ? "rgba(220,38,38,0.04)"
                          : "rgba(251,146,60,0.03)",
                      borderRadius: "0.5rem",
                    }}
                  >
                    <td
                      style={{
                        padding: "10px 14px",
                        fontFamily: "var(--font-mono)",
                        fontSize: 13,
                        color: "#c2410c",
                        fontWeight: 700,
                      }}
                    >
                      {row.id}
                    </td>
                    <td
                      style={{
                        padding: "10px 14px",
                        fontSize: 13,
                        color: "rgba(28,25,23,0.72)",
                      }}
                    >
                      {row.location}
                    </td>
                    <td
                      style={{
                        padding: "10px 14px",
                        fontSize: 13,
                        color: "rgba(28,25,23,0.85)",
                        fontWeight: 600,
                      }}
                    >
                      {row.type}
                    </td>
                    <td style={{ padding: "10px 14px", minWidth: 120 }}>
                      <ConfidenceBar value={row.confidence} />
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <StatusBadge status={row.status} />
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        data-ocid={`tampering.inspect.button.${i + 1}`}
                        style={{
                          background: "rgba(251,146,60,0.1)",
                          border: "1px solid rgba(251,146,60,0.4)",
                          borderRadius: "0.5rem",
                          padding: "5px 14px",
                          fontSize: 12,
                          fontFamily: "var(--font-mono)",
                          fontWeight: 700,
                          color: "#c2410c",
                          cursor: "pointer",
                          letterSpacing: "0.04em",
                          boxShadow: "0 0 8px rgba(251,146,60,0.1)",
                          transition: "all 0.2s",
                        }}
                      >
                        Inspect
                      </motion.button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* ── Section 4: Live tampering feed ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.55 }}
          style={{ ...panel, padding: "1.25rem" }}
          data-ocid="tampering.live_feed.panel"
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="font-display font-bold text-sm uppercase tracking-widest"
              style={{ color: "#c2410c" }}
            >
              Live Tampering Feed
            </h2>
            <motion.div
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
              className="flex items-center gap-2 font-mono text-xs"
              style={{ color: "#c2410c" }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: amberGg,
                  display: "inline-block",
                  boxShadow: "0 0 8px rgba(251,146,60,0.5)",
                }}
              />
              STREAMING
            </motion.div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              minHeight: 80,
            }}
          >
            <AnimatePresence initial={false}>
              {feedEntries.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: -12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  data-ocid={`tampering.feed.item.${i + 1}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "9px 14px",
                    background:
                      i === 0
                        ? "rgba(251,146,60,0.08)"
                        : "rgba(251,146,60,0.02)",
                    border: `1px solid ${i === 0 ? "rgba(251,146,60,0.32)" : "rgba(251,146,60,0.1)"}`,
                    borderRadius: "0.6rem",
                    transition: "all 0.3s",
                  }}
                >
                  <div
                    style={{
                      background: "rgba(251,146,60,0.1)",
                      borderRadius: "0.4rem",
                      padding: "0.3rem",
                      color: "#c2410c",
                      flexShrink: 0,
                    }}
                  >
                    <Wrench size={13} />
                  </div>
                  <span
                    className="font-mono text-xs"
                    style={{ color: "rgba(120,53,15,0.55)", minWidth: 68 }}
                  >
                    {entry.ts}
                  </span>
                  <span
                    className="font-mono text-xs font-bold"
                    style={{ color: "#c2410c", minWidth: 76 }}
                  >
                    {entry.meterId}
                  </span>
                  <span
                    className="font-body text-xs font-semibold"
                    style={{ color: "rgba(28,25,23,0.8)", flex: 1 }}
                  >
                    {entry.type}
                  </span>
                  <span
                    className="font-mono text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background:
                        entry.confidence >= 80
                          ? "rgba(22,163,74,0.1)"
                          : entry.confidence >= 60
                            ? "rgba(161,98,7,0.1)"
                            : "rgba(220,38,38,0.1)",
                      color:
                        entry.confidence >= 80
                          ? "#16a34a"
                          : entry.confidence >= 60
                            ? "#92400e"
                            : "#dc2626",
                      border: `1px solid ${entry.confidence >= 80 ? "rgba(22,163,74,0.3)" : entry.confidence >= 60 ? "rgba(161,98,7,0.3)" : "rgba(220,38,38,0.3)"}`,
                      minWidth: 48,
                      textAlign: "center",
                    }}
                  >
                    {entry.confidence}%
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
