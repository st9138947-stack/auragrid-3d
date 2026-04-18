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
    <div className="flex flex-col items-center gap-1.5">
      <motion.button
        data-ocid="theft.toggle"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          duration: 0.5,
          delay: 0.6,
          type: "spring",
          stiffness: 200,
        }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.93 }}
        onClick={() => onToggle(!theftDemoEnabled)}
        disabled={isPending}
        className="relative flex flex-col items-center gap-2 rounded-2xl overflow-hidden"
        style={{
          padding: "12px 22px",
          fontFamily: "var(--font-mono, monospace)",
          fontSize: "13px",
          fontWeight: 800,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          cursor: isPending ? "not-allowed" : "pointer",
          border: "none",
          outline: "none",
          ...(theftDemoEnabled
            ? {
                background: "rgba(239, 68, 68, 0.08)",
                boxShadow:
                  "0 4px 20px rgba(239,68,68,0.25), 0 0 0 1.5px rgba(239,68,68,0.45)",
                color: "oklch(0.55 0.22 25)",
              }
            : {
                background: "rgba(255,255,255,0.92)",
                boxShadow:
                  "0 4px 20px rgba(0,0,0,0.10), 0 0 0 1.5px rgba(99,102,241,0.3)",
                color: "oklch(0.62 0.23 262)",
              }),
        }}
      >
        {/* Pulse overlay when active */}
        {theftDemoEnabled && (
          <motion.div
            animate={{ opacity: [0, 0.14, 0] }}
            transition={{ duration: 0.9, repeat: Number.POSITIVE_INFINITY }}
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ background: "rgba(239,68,68,0.25)" }}
          />
        )}

        {/* Icon */}
        <div className="relative z-10">
          {isPending ? (
            <Loader2
              size={26}
              style={{ animation: "spin 1s linear infinite" }}
            />
          ) : theftDemoEnabled ? (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
            >
              <AlertOctagon
                size={26}
                style={{
                  color: "oklch(0.55 0.22 25)",
                  filter: "drop-shadow(0 0 6px rgba(239,68,68,0.5))",
                }}
              />
            </motion.div>
          ) : (
            <ShieldCheck
              size={26}
              style={{
                color: "oklch(0.62 0.23 262)",
                filter: "drop-shadow(0 0 6px rgba(99,102,241,0.3))",
              }}
            />
          )}
        </div>

        {/* Label */}
        <motion.span
          animate={theftDemoEnabled ? { opacity: [1, 0.5, 1] } : {}}
          transition={{ duration: 0.5, repeat: Number.POSITIVE_INFINITY }}
          className="relative z-10 font-mono font-black text-sm tracking-widest"
          style={{
            color: theftDemoEnabled
              ? "oklch(0.55 0.22 25)"
              : "oklch(0.62 0.23 262)",
          }}
        >
          THEFT DEMO {theftDemoEnabled ? "ON" : "OFF"}
        </motion.span>
      </motion.button>

      {/* Sub-label */}
      <span
        className="text-center font-mono"
        style={{
          color: "rgba(0,0,0,0.35)",
          fontSize: "10px",
          letterSpacing: "0.05em",
        }}
      >
        Live Demo Mode — for hackathon judges
      </span>
    </div>
  );
}
