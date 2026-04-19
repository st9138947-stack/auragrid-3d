import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  Cpu,
  MapPin,
  Radio,
  ShieldCheck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useGridStore } from "../store/grid";

function LiveClock() {
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "Asia/Kolkata",
        }),
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <span className="font-mono text-xs">{time} IST</span>;
}

const NAV_LINKS = [
  { to: "/", label: "Overview", icon: BarChart3, ocid: "nav.overview.link" },
  {
    to: "/alerts",
    label: "Alerts",
    icon: AlertTriangle,
    ocid: "nav.alerts.link",
  },
  {
    to: "/consumers",
    label: "Consumers",
    icon: Users,
    ocid: "nav.consumers.link",
  },
  {
    to: "/ai-monitor",
    label: "AI Monitor",
    icon: Brain,
    ocid: "nav.ai_monitor.link",
  },
  {
    to: "/meter-tampering",
    label: "Meter Tempering",
    icon: Wrench,
    ocid: "nav.meter_tampering.link",
  },
] as const;

interface HeaderBarProps {
  onAdminToggle: () => void;
  darkMode?: boolean;
}

export function HeaderBar({ onAdminToggle, darkMode = false }: HeaderBarProps) {
  const { gridStatus } = useGridStore();
  const hasTheft = gridStatus?.meters.some((m) => m.theftDetected) ?? false;
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const hdrBg = darkMode ? "rgba(2, 6, 23, 0.86)" : "rgba(255,255,255,0.97)";
  const logoColor = darkMode ? "#22d3ee" : "oklch(0.62 0.23 262)";
  const metaColor = darkMode
    ? "rgba(148,163,184,0.7)"
    : "oklch(var(--muted-foreground))";
  const clockColor = darkMode ? "#22d3ee" : "oklch(0.62 0.23 262)";

  return (
    <motion.header
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        background: hdrBg,
        borderBottom: darkMode
          ? "1px solid rgba(34, 211, 238, 0.15)"
          : "1px solid oklch(var(--border))",
        boxShadow: darkMode
          ? "0 4px 40px rgba(0,0,0,0.55), 0 1px 0 rgba(34,211,238,0.08)"
          : "0 2px 24px rgba(99,102,241,0.06), 0 1px 0 rgba(255,255,255,0.8)",
      }}
    >
      {/* Gradient accent line at bottom */}
      {!darkMode && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "2px",
            background:
              "linear-gradient(90deg, transparent, oklch(0.62 0.27 264), oklch(0.65 0.28 284), transparent)",
            opacity: 0.6,
          }}
        />
      )}

      <div
        className="flex items-center justify-between px-4 py-0 gap-3"
        style={{ height: 58 }}
      >
        {/* ── Logo ── */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.div
            animate={{
              rotate: [0, 360],
              boxShadow: darkMode
                ? [
                    "0 0 8px rgba(6,182,212,0.3)",
                    "0 0 20px rgba(6,182,212,0.6)",
                    "0 0 8px rgba(6,182,212,0.3)",
                  ]
                : [
                    "0 0 6px rgba(99,102,241,0.15)",
                    "0 0 14px rgba(99,102,241,0.35)",
                    "0 0 6px rgba(99,102,241,0.15)",
                  ],
            }}
            transition={{
              rotate: {
                duration: 8,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              },
              boxShadow: { duration: 2, repeat: Number.POSITIVE_INFINITY },
            }}
            className="rounded-xl p-1.5"
            style={{
              background: darkMode
                ? "rgba(6,182,212,0.14)"
                : "linear-gradient(135deg, oklch(0.95 0.06 262), oklch(0.92 0.08 284))",
              border: darkMode
                ? "1.5px solid rgba(6,182,212,0.5)"
                : "1.5px solid oklch(0.82 0.1 262)",
            }}
          >
            <Zap size={16} style={{ color: logoColor }} />
          </motion.div>

          <div className="flex flex-col leading-none">
            <span
              className="font-display font-black tracking-widest uppercase"
              style={{
                fontSize: "clamp(12px, 1.6vw, 15px)",
                letterSpacing: "0.14em",
                background:
                  "linear-gradient(90deg, #00d4ff 0%, #0099ff 60%, #00cfff 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                textShadow: "none",
                filter: darkMode
                  ? "drop-shadow(0 0 8px rgba(0,212,255,0.65))"
                  : "drop-shadow(0 0 6px rgba(0,153,255,0.35))",
              }}
            >
              ELECTRICITY THEFT DETECTION
            </span>
          </div>

          {/* Live badge */}
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY }}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full"
            style={{
              background: darkMode
                ? "rgba(34,197,94,0.14)"
                : "oklch(0.95 0.06 142)",
              border: darkMode
                ? "1px solid rgba(34,197,94,0.5)"
                : "1px solid oklch(0.82 0.12 142)",
            }}
          >
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 4px #22c55e",
                  "0 0 10px #22c55e",
                  "0 0 4px #22c55e",
                ],
              }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#22c55e" }}
            />
            <span
              className="text-xs font-mono font-bold"
              style={{ color: "#22c55e" }}
            >
              LIVE
            </span>
          </motion.div>
        </div>

        {/* ── Navigation tabs ── */}
        <nav
          className="hidden md:flex items-center gap-0.5"
          data-ocid="nav.tabs"
          aria-label="Main navigation"
          style={{
            background: darkMode
              ? "rgba(255,255,255,0.04)"
              : "linear-gradient(135deg, oklch(0.96 0.01 265), oklch(0.94 0.02 265))",
            borderRadius: 12,
            padding: "4px",
            border: darkMode
              ? "1px solid rgba(255,255,255,0.07)"
              : "1px solid oklch(0.88 0.02 265)",
            boxShadow: darkMode
              ? "inset 0 1px 0 rgba(255,255,255,0.06)"
              : "inset 0 1px 0 rgba(255,255,255,0.7)",
          }}
        >
          {NAV_LINKS.map(({ to, label, icon: Icon, ocid }) => {
            const isActive =
              to === "/" ? currentPath === "/" : currentPath.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                data-ocid={ocid}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 16px",
                  borderRadius: 9,
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: "var(--font-body)",
                  textDecoration: "none",
                  transition: "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
                  background: isActive
                    ? darkMode
                      ? "rgba(34,211,238,0.18)"
                      : "linear-gradient(135deg, #ffffff, oklch(0.97 0.03 264))"
                    : "transparent",
                  color: isActive
                    ? darkMode
                      ? "#22d3ee"
                      : "oklch(0.55 0.25 264)"
                    : darkMode
                      ? "rgba(148,163,184,0.65)"
                      : "oklch(0.5 0.02 265)",
                  boxShadow: isActive
                    ? darkMode
                      ? "0 0 14px rgba(34,211,238,0.22)"
                      : "0 1px 6px rgba(99,102,241,0.12), 0 0 0 1px rgba(99,102,241,0.1), inset 0 1px 0 rgba(255,255,255,0.8)"
                    : "none",
                  borderBottom: "2px solid transparent",
                  position: "relative",
                }}
              >
                <Icon size={13} />
                {label}
                {/* Animated underline for active */}
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    style={{
                      position: "absolute",
                      bottom: 2,
                      left: "20%",
                      right: "20%",
                      height: 2,
                      borderRadius: 2,
                      background: darkMode
                        ? "rgba(34,211,238,0.8)"
                        : "linear-gradient(90deg, oklch(0.62 0.27 264), oklch(0.65 0.28 284))",
                    }}
                    transition={{ duration: 0.25 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* ── Meta info + right side ── */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Location + clock */}
          <div
            className="hidden lg:flex items-center gap-2 font-mono text-xs"
            style={{ color: metaColor }}
          >
            <MapPin size={10} style={{ color: clockColor }} />
            <span>Chandigarh</span>
            <span style={{ opacity: 0.35 }}>|</span>
            <span style={{ color: clockColor }}>
              <LiveClock />
            </span>
            <span style={{ opacity: 0.35 }}>|</span>
            <Activity size={10} style={{ color: "#22c55e" }} />
            <span style={{ color: "#22c55e" }}>Online</span>
          </div>

          {/* Theft alert badge */}
          {hasTheft && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-xs font-semibold theft-indicator"
              style={{
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.5)",
                color: "#ef4444",
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "#ef4444", boxShadow: "0 0 6px #ef4444" }}
              />
              THEFT ALERT
            </motion.div>
          )}

          {/* Admin button */}
          <motion.button
            type="button"
            data-ocid="admin.open_modal_button"
            onClick={onAdminToggle}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider"
            style={{
              background: darkMode
                ? "rgba(139,92,246,0.18)"
                : "linear-gradient(135deg, oklch(0.96 0.04 290), oklch(0.93 0.06 284))",
              border: darkMode
                ? "1px solid rgba(139,92,246,0.55)"
                : "1px solid oklch(0.78 0.12 290)",
              color: darkMode ? "#a78bfa" : "oklch(0.52 0.22 290)",
              cursor: "pointer",
              boxShadow: darkMode
                ? "0 0 10px rgba(139,92,246,0.2)"
                : "0 0 8px rgba(139,92,246,0.1)",
            }}
          >
            <ShieldCheck size={13} />
            <span className="hidden sm:inline">Admin</span>
          </motion.button>

          {/* Connection status */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-xs"
            style={{
              background: darkMode
                ? "rgba(6,182,212,0.08)"
                : "oklch(0.96 0.04 262)",
              border: darkMode
                ? "1px solid rgba(6,182,212,0.28)"
                : "1px solid oklch(0.84 0.08 262)",
              color: darkMode ? "#22d3ee" : "oklch(0.55 0.22 262)",
            }}
          >
            <Radio size={11} />
            <span className="hidden sm:inline">
              {gridStatus ? "CONNECTED" : "CONNECTING"}
            </span>
          </div>

          {/* Avatar */}
          <motion.div
            whileHover={{ scale: 1.08 }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono"
            style={{
              background: darkMode
                ? "rgba(6,182,212,0.18)"
                : "linear-gradient(135deg, oklch(0.94 0.06 262), oklch(0.9 0.08 284))",
              border: darkMode
                ? "1.5px solid rgba(6,182,212,0.5)"
                : "1.5px solid oklch(0.8 0.1 262)",
              color: darkMode ? "#22d3ee" : "oklch(0.52 0.22 262)",
              boxShadow: darkMode ? "0 0 8px rgba(6,182,212,0.25)" : "none",
            }}
          >
            <Cpu size={13} />
          </motion.div>
        </div>
      </div>

      {/* Mobile nav */}
      <div
        className="flex md:hidden items-center gap-1 px-3 pb-2"
        style={{
          borderTop: darkMode
            ? "1px solid rgba(255,255,255,0.06)"
            : "1px solid oklch(var(--border))",
        }}
      >
        {NAV_LINKS.map(({ to, label, icon: Icon, ocid }) => {
          const isActive =
            to === "/" ? currentPath === "/" : currentPath.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              data-ocid={`${ocid}.mobile`}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                padding: "6px 8px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                textDecoration: "none",
                background: isActive
                  ? darkMode
                    ? "rgba(34,211,238,0.12)"
                    : "oklch(var(--card))"
                  : "transparent",
                color: isActive
                  ? darkMode
                    ? "#22d3ee"
                    : "oklch(0.55 0.25 264)"
                  : darkMode
                    ? "rgba(148,163,184,0.5)"
                    : "oklch(var(--muted-foreground))",
                borderBottom: isActive
                  ? `2px solid ${darkMode ? "rgba(34,211,238,0.8)" : "oklch(0.62 0.23 262)"}`
                  : "2px solid transparent",
              }}
            >
              <Icon size={12} />
              {label}
            </Link>
          );
        })}
      </div>

      {/* Scanning line animation — dark mode only */}
      {darkMode && (
        <motion.div
          animate={{ x: ["-100%", "100%"] }}
          transition={{
            duration: 3.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          style={{
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, #22d3ee, rgba(99,102,241,0.8), transparent)",
            marginTop: 0,
          }}
        />
      )}
    </motion.header>
  );
}
