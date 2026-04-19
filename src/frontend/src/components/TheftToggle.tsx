import { AlertOctagon, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useGridStore } from "../store/grid";

interface TheftToggleProps {
  onToggle: (enabled: boolean) => void;
  isPending: boolean;
}

export function TheftToggle({ onToggle, isPending }: TheftToggleProps) {
  const { theftDemoEnabled } = useGridStore();

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.button
        data-ocid="theft.toggle"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          duration: 0.55,
          delay: 0.6,
          type: "spring",
          stiffness: 220,
        }}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => onToggle(!theftDemoEnabled)}
        disabled={isPending}
        className="relative flex items-center gap-3 rounded-2xl overflow-hidden"
        style={{
          padding: "13px 28px",
          fontFamily: "var(--font-mono, monospace)",
          fontSize: "14px",
          fontWeight: 900,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          cursor: isPending ? "not-allowed" : "pointer",
          border: "none",
          outline: "none",
          minWidth: 230,
          justifyContent: "center",
          ...(theftDemoEnabled
            ? {
                background:
                  "linear-gradient(135deg, rgba(239,68,68,0.14), rgba(239,68,68,0.07))",
                boxShadow:
                  "0 0 32px rgba(239,68,68,0.45), 0 0 64px rgba(239,68,68,0.22), 0 0 0 2px rgba(239,68,68,0.6)",
                color: "#ef4444",
                animation:
                  "theft-pulse 0.8s cubic-bezier(0.4,0,0.6,1) infinite",
              }
            : {
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.96), rgba(240,242,255,0.92))",
                boxShadow:
                  "0 6px 32px rgba(0,0,0,0.12), 0 0 0 2px rgba(99,102,241,0.35), 0 0 16px rgba(99,102,241,0.12)",
                color: "oklch(0.62 0.23 262)",
              }),
        }}
      >
        {/* Concentric pulse rings when active */}
        {theftDemoEnabled && (
          <>
            <motion.div
              animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{ border: "2px solid rgba(239,68,68,0.6)" }}
            />
            <motion.div
              animate={{ scale: [1, 1.6], opacity: [0.4, 0] }}
              transition={{
                duration: 1,
                delay: 0.3,
                repeat: Number.POSITIVE_INFINITY,
              }}
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{ border: "1.5px solid rgba(239,68,68,0.5)" }}
            />
          </>
        )}

        {/* Subtle shimmer overlay */}
        <motion.div
          animate={{ x: ["-100%", "200%"] }}
          transition={{
            duration: 2.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)",
            borderRadius: "1rem",
          }}
        />

        {/* Icon */}
        <div className="relative z-10">
          {isPending ? (
            <Loader2
              size={22}
              style={{ animation: "spin 1s linear infinite" }}
            />
          ) : theftDemoEnabled ? (
            <motion.div
              animate={{ scale: [1, 1.25, 1], rotate: [0, -5, 5, 0] }}
              transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
            >
              <AlertOctagon
                size={22}
                style={{
                  color: "#ef4444",
                  filter: "drop-shadow(0 0 8px rgba(239,68,68,0.7))",
                }}
              />
            </motion.div>
          ) : (
            <ShieldCheck
              size={22}
              style={{
                color: "oklch(0.62 0.23 262)",
                filter: "drop-shadow(0 0 6px rgba(99,102,241,0.35))",
              }}
            />
          )}
        </div>

        {/* Label */}
        <motion.div
          className="relative z-10 flex flex-col items-start leading-none gap-0.5"
          animate={theftDemoEnabled ? { opacity: [1, 0.55, 1] } : {}}
          transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
        >
          <span
            className="font-mono font-black text-sm tracking-widest"
            style={{
              color: theftDemoEnabled ? "#ef4444" : "oklch(0.62 0.23 262)",
              letterSpacing: "0.14em",
            }}
          >
            THEFT DEMO
          </span>
          <span
            className="font-mono font-black tracking-widest"
            style={{
              fontSize: "20px",
              color: theftDemoEnabled ? "#ef4444" : "oklch(0.62 0.23 262)",
              textShadow: theftDemoEnabled
                ? "0 0 14px rgba(239,68,68,0.6)"
                : "none",
              lineHeight: 1,
            }}
          >
            {theftDemoEnabled ? "● ON" : "○ OFF"}
          </span>
        </motion.div>
      </motion.button>

      {/* Sub-label */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="text-center font-mono"
        style={{
          color: theftDemoEnabled ? "rgba(239,68,68,0.6)" : "rgba(0,0,0,0.35)",
          fontSize: "10px",
          letterSpacing: "0.06em",
          fontWeight: 600,
          textTransform: "uppercase",
          textShadow: theftDemoEnabled
            ? "0 0 12px rgba(239,68,68,0.4)"
            : "none",
        }}
      >
        {theftDemoEnabled
          ? "🔴 Live theft events injected — demo active"
          : "Live Demo Mode — for hackathon judges"}
      </motion.span>
    </div>
  );
}
