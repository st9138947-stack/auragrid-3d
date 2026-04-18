import { AnimatePresence, motion } from "motion/react";
import { AlertLogPanel } from "../components/AlertLogPanel";
import { AnalysisChartPanel } from "../components/AnalysisChartPanel";
import { MetricsPanel } from "../components/MetricsPanel";

/**
 * OverviewPage — 3D grid is rendered by Layout.tsx as an absolute bg.
 * This page renders overlay panels on top of the 3D scene.
 * White glassmorphic design for hackathon judges.
 */
export function OverviewPage() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        top: 60,
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      {/* Top metrics bar */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          width: "clamp(500px, 58vw, 800px)",
          pointerEvents: "auto",
          zIndex: 40,
        }}
      >
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="rounded-2xl px-4 py-3"
          style={{
            background: "rgba(255, 255, 255, 0.88)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.95)",
            boxShadow:
              "0 4px 24px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.04)",
          }}
        >
          <MetricsPanel />
        </motion.div>
      </div>

      {/* Left panel — Analysis Chart */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          left: 16,
          width: "clamp(270px, 23vw, 370px)",
          pointerEvents: "auto",
        }}
      >
        <AnimatePresence>
          <AnalysisChartPanel />
        </AnimatePresence>
      </div>

      {/* Right panel — Alert Log */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          right: 16,
          width: "clamp(270px, 23vw, 360px)",
          pointerEvents: "auto",
        }}
      >
        <AnimatePresence>
          <AlertLogPanel />
        </AnimatePresence>
      </div>

      {/* Hero label — center bottom */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.9 }}
        style={{
          position: "absolute",
          bottom: 90,
          left: "50%",
          transform: "translateX(-50%)",
          pointerEvents: "none",
          textAlign: "center",
        }}
      >
        <div
          className="px-5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-widest"
          style={{
            background: "rgba(255,255,255,0.75)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.9)",
            color: "oklch(0.62 0.23 262)",
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          }}
        >
          ⚡ Chandigarh Smart Grid · Sector Coverage Active
        </div>
      </motion.div>
    </div>
  );
}
