import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Cpu,
  MapPin,
  Radio,
  ShieldCheck,
  Trophy,
  Users,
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

  /* ── Dark-mode styles (overview page with 3D backdrop) ── */
  const hdrBg = darkMode ? "rgba(2, 6, 23, 0.82)" : "rgba(255, 255, 255, 0.96)";
  const hdrBorder = darkMode
    ? "1px solid rgba(34, 211, 238, 0.15)"
    : "1px solid oklch(var(--border))";
  const hdrShadow = darkMode
    ? "0 4px 32px rgba(0,0,0,0.5)"
    : "0 2px 12px rgba(0,0,0,0.06)";
  const logoColor = darkMode ? "#22d3ee" : "oklch(0.62 0.23 262)";
  const metaColor = darkMode
    ? "rgba(148,163,184,0.7)"
    : "oklch(var(--muted-foreground))";
  const metaSep = darkMode ? "rgba(148,163,184,0.25)" : "oklch(var(--border))";
  const clockColor = darkMode ? "#22d3ee" : "oklch(0.62 0.23 262)";

  return (
    <motion.header
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="w-full"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        background: hdrBg,
        borderBottom: hdrBorder,
        boxShadow: hdrShadow,
      }}
    >
      <div
        className="flex items-center justify-between px-4 py-0 gap-3"
        style={{ height: 56 }}
      >
        {/* ── Logo ── */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{
              duration: 8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
            className="rounded-lg p-1.5"
            style={{
              background: darkMode
                ? "rgba(6,182,212,0.12)"
                : "oklch(0.95 0.06 262)",
              border: darkMode
                ? "1px solid rgba(6,182,212,0.4)"
                : "1px solid oklch(0.85 0.08 262)",
            }}
          >
            <Zap size={15} style={{ color: logoColor }} />
          </motion.div>

          <span
            className="font-display font-black tracking-widest uppercase"
            style={{
              fontSize: "clamp(13px, 1.6vw, 16px)",
              color: logoColor,
              letterSpacing: "0.14em",
              textShadow: darkMode ? "0 0 20px rgba(34,211,238,0.5)" : "none",
            }}
          >
            AuraGrid 3D
          </span>

          {/* Live badge */}
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY }}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full"
            style={{
              background: darkMode
                ? "rgba(34,197,94,0.15)"
                : "oklch(0.96 0.06 142)",
              border: darkMode
                ? "1px solid rgba(34,197,94,0.5)"
                : "1px solid oklch(0.85 0.12 142)",
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: "#22c55e",
                boxShadow: darkMode ? "0 0 6px #22c55e" : "none",
              }}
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
              : "oklch(var(--muted))",
            borderRadius: 10,
            padding: "3px",
            border: darkMode
              ? "1px solid rgba(255,255,255,0.07)"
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
                data-ocid={ocid}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 14px",
                  borderRadius: 7,
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: "var(--font-body)",
                  textDecoration: "none",
                  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                  background: isActive
                    ? darkMode
                      ? "rgba(34,211,238,0.15)"
                      : "oklch(var(--card))"
                    : "transparent",
                  color: isActive
                    ? darkMode
                      ? "#22d3ee"
                      : "oklch(0.62 0.23 262)"
                    : darkMode
                      ? "rgba(148,163,184,0.65)"
                      : "oklch(var(--muted-foreground))",
                  boxShadow: isActive
                    ? darkMode
                      ? "0 0 12px rgba(34,211,238,0.2)"
                      : "0 1px 4px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6)"
                    : "none",
                  borderBottom:
                    isActive && !darkMode
                      ? "2px solid oklch(0.62 0.23 262)"
                      : "2px solid transparent",
                }}
              >
                <Icon size={13} />
                {label}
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
            <span style={{ color: metaSep }}>|</span>
            <span style={{ color: clockColor }}>
              <LiveClock />
            </span>
            <span style={{ color: metaSep }}>|</span>
            <Activity size={10} style={{ color: "#22c55e" }} />
            <span style={{ color: "#22c55e" }}>Online</span>
          </div>

          {/* Hack Helix */}
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-xs font-semibold"
            style={{
              background: darkMode
                ? "rgba(139,92,246,0.15)"
                : "oklch(0.95 0.04 290)",
              border: darkMode
                ? "1px solid rgba(139,92,246,0.4)"
                : "1px solid oklch(0.85 0.08 290)",
              color: darkMode ? "#a78bfa" : "oklch(0.55 0.2 290)",
            }}
          >
            <Trophy size={10} />
            <span>Hack Helix 2025</span>
          </div>

          {/* Theft alert */}
          {hasTheft && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-xs font-semibold"
              style={{
                background: "rgba(239,68,68,0.12)",
                border: "1px solid rgba(239,68,68,0.45)",
                color: "#ef4444",
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY }}
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "#ef4444" }}
              />
              THEFT
            </motion.div>
          )}

          {/* Admin button */}
          <motion.button
            type="button"
            data-ocid="admin.open_modal_button"
            onClick={onAdminToggle}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider"
            style={{
              background: darkMode
                ? "rgba(139,92,246,0.18)"
                : "oklch(0.95 0.04 290)",
              border: darkMode
                ? "1px solid rgba(139,92,246,0.55)"
                : "1px solid oklch(0.82 0.1 290)",
              color: darkMode ? "#a78bfa" : "oklch(0.55 0.2 290)",
              cursor: "pointer",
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
                : "oklch(0.95 0.04 262)",
              border: darkMode
                ? "1px solid rgba(6,182,212,0.25)"
                : "1px solid oklch(0.85 0.08 262)",
              color: darkMode ? "#22d3ee" : "oklch(0.62 0.23 262)",
            }}
          >
            <Radio size={11} />
            <span className="hidden sm:inline">
              {gridStatus ? "CONNECTED" : "CONNECTING"}
            </span>
          </div>

          {/* Avatar */}
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono"
            style={{
              background: darkMode
                ? "rgba(6,182,212,0.18)"
                : "oklch(0.92 0.06 262)",
              border: darkMode
                ? "1px solid rgba(6,182,212,0.45)"
                : "1px solid oklch(0.82 0.1 262)",
              color: darkMode ? "#22d3ee" : "oklch(0.55 0.2 262)",
            }}
          >
            <Cpu size={13} />
          </div>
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
                padding: "5px 8px",
                borderRadius: 6,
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
                    : "oklch(0.62 0.23 262)"
                  : darkMode
                    ? "rgba(148,163,184,0.5)"
                    : "oklch(var(--muted-foreground))",
                borderBottom:
                  isActive && !darkMode
                    ? "2px solid oklch(0.62 0.23 262)"
                    : "2px solid transparent",
              }}
            >
              <Icon size={12} />
              {label}
            </Link>
          );
        })}
      </div>

      {/* Scanning line animation */}
      {darkMode && (
        <motion.div
          animate={{ scaleX: [0, 1, 0], x: ["-100%", "0%", "100%"] }}
          transition={{
            duration: 3,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          style={{
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, #22d3ee, transparent)",
            transformOrigin: "left",
          }}
        />
      )}
    </motion.header>
  );
}
