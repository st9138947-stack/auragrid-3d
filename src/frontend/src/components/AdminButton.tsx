import { ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

interface AdminButtonProps {
  onClick: () => void;
}

export function AdminButton({ onClick }: AdminButtonProps) {
  return (
    <motion.button
      data-ocid="admin.open_modal_button"
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-smooth"
      style={{
        background: "rgba(139, 92, 246, 0.18)",
        border: "1px solid rgba(139, 92, 246, 0.55)",
        color: "#a78bfa",
        boxShadow:
          "0 0 14px rgba(139, 92, 246, 0.25), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
    >
      <ShieldCheck size={13} />
      <span>Admin</span>
    </motion.button>
  );
}
