import { AnimatePresence, motion } from "motion/react";
import { AlertLogPanel } from "../components/AlertLogPanel";
import { AnalysisChartPanel } from "../components/AnalysisChartPanel";
import { MetricsPanel } from "../components/MetricsPanel";
import { Scene3D } from "../components/Scene3D";
import { useGridStore } from "../store/grid";

export function OverviewPage() {
  const { gridStatus } = useGridStore();
  const hasTheft = gridStatus?.meters.some((m) => m.theftDetected) ?? false;

  return (
    <div
      style={{
        minHeight: "calc(100dvh - 64px)",
        background: "transparent",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Page content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          padding: "16px 16px 80px 16px",
          maxWidth: "1800px",
          margin: "0 auto",
        }}
      >
        {/* ── Hero title ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: "center", marginBottom: "14px" }}
        >
          <div
            className="inline-block px-6 py-2 rounded-2xl"
            style={{
              background: "rgba(6,12,40,0.72)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(99,102,241,0.35)",
              boxShadow:
                "0 4px 24px rgba(99,102,241,0.18), 0 0 40px rgba(34,211,238,0.1)",
            }}
          >
            <h1
              className="font-display font-black tracking-tight"
              style={{
                fontSize: "clamp(14px, 1.8vw, 22px)",
                background:
                  "linear-gradient(90deg, #22d3ee, oklch(0.7 0.25 270), #a78bfa)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "-0.01em",
              }}
            >
              AuraGrid 3D — Live Theft Detection
            </h1>
            <p
              className="font-mono font-semibold tracking-widest uppercase"
              style={{
                fontSize: "8px",
                color: "rgba(34,211,238,0.7)",
                marginTop: 2,
                letterSpacing: "0.2em",
              }}
            >
              Chandigarh Smart Grid · AI-Powered Anomaly Detection · Real-Time
            </p>
          </div>
        </motion.div>

        {/* ── TOP ROW: 3D Scene (left) + Metrics Panel (right) ── */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "stretch",
            marginBottom: "12px",
          }}
        >
          {/* LEFT: 3D Scene */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{
              flex: "0 0 58%",
              height: "480px",
              borderRadius: "20px",
              overflow: "hidden",
              position: "relative",
              border: "1px solid rgba(99,102,241,0.25)",
              boxShadow:
                "0 8px 40px rgba(0,0,0,0.4), 0 0 60px rgba(34,211,238,0.08), inset 0 1px 0 rgba(255,255,255,0.06)",
              background: "rgba(2,6,23,0.6)",
            }}
          >
            {/* Scene label */}
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 14,
                zIndex: 10,
                pointerEvents: "none",
              }}
            >
              <span
                className="font-mono text-xs font-bold uppercase tracking-widest px-2 py-1 rounded-lg"
                style={{
                  background: "rgba(2,6,23,0.82)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  color: "rgba(34,211,238,0.95)",
                  border: "1px solid rgba(34,211,238,0.3)",
                  fontSize: "9px",
                  letterSpacing: "0.15em",
                }}
              >
                ⚡ AuraGrid 3D · Live
              </span>
            </div>

            {/* Theft pulse ring */}
            {hasTheft && (
              <motion.div
                animate={{ opacity: [0.4, 0.9, 0.4], scale: [1, 1.02, 1] }}
                transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY }}
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 5,
                  pointerEvents: "none",
                  borderRadius: "20px",
                  border: "2px solid rgba(239,68,68,0.6)",
                  boxShadow: "inset 0 0 40px rgba(239,68,68,0.12)",
                }}
              />
            )}

            <Scene3D gridStatus={gridStatus} lightTheme={false} />
          </motion.div>

          {/* RIGHT: Live Grid Metrics */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{
              flex: 1,
              height: "480px",
              borderRadius: "20px",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                height: "100%",
                background: "rgba(6,12,40,0.7)",
                backdropFilter: "blur(28px)",
                WebkitBackdropFilter: "blur(28px)",
                border: "1px solid rgba(99,102,241,0.25)",
                borderRadius: "20px",
                boxShadow:
                  "0 8px 40px rgba(0,0,0,0.35), 0 0 40px rgba(34,211,238,0.06), inset 0 1px 0 rgba(255,255,255,0.05)",
                overflowY: "auto",
                padding: "16px 14px",
              }}
            >
              <MetricsPanel />
            </div>
          </motion.div>
        </div>

        {/* ── BOTTOM ROW: Analysis Chart (left) + Alert Log (right) ── */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "stretch",
          }}
        >
          {/* LEFT: Live Power Analysis */}
          <AnimatePresence>
            <motion.div
              key="analysis"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.5,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ flex: 1 }}
            >
              <AnalysisChartPanel />
            </motion.div>
          </AnimatePresence>

          {/* RIGHT: AI Theft Analysis */}
          <AnimatePresence>
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.6,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ flex: 1 }}
            >
              <AlertLogPanel />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Status pill ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          style={{
            textAlign: "center",
            marginTop: "16px",
            paddingBottom: "12px",
          }}
        >
          <motion.div
            animate={hasTheft ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
            className="inline-block px-5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-widest"
            style={{
              background: hasTheft
                ? "rgba(239,68,68,0.12)"
                : "rgba(34,211,238,0.08)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              border: hasTheft
                ? "1px solid rgba(239,68,68,0.5)"
                : "1px solid rgba(34,211,238,0.35)",
              color: hasTheft ? "#ef4444" : "#22d3ee",
              boxShadow: hasTheft
                ? "0 2px 20px rgba(239,68,68,0.2)"
                : "0 2px 20px rgba(34,211,238,0.12)",
              letterSpacing: "0.12em",
            }}
          >
            {hasTheft
              ? "⚡ THEFT DETECTED — Sectors under analysis"
              : "⚡ Chandigarh Smart Grid · Sector Coverage Active"}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
