import { Outlet, useRouterState } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { Toaster } from "sonner";
import { useSetTheftDemo } from "../hooks/useGridData";
import { useGridStore } from "../store/grid";
import { AdminPanel } from "./AdminPanel";
import { HeaderBar } from "./HeaderBar";
import { MetricsPanel } from "./MetricsPanel";
import { Scene3D } from "./Scene3D";
import { TheftToggle } from "./TheftToggle";

export function Layout() {
  const { gridStatus } = useGridStore();
  const setTheftDemo = useSetTheftDemo();
  const [adminOpen, setAdminOpen] = useState(false);
  const routerState = useRouterState();
  const isOverview = routerState.location.pathname === "/";

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        minHeight: "100dvh",
        background: isOverview ? "#020617" : "oklch(var(--background))",
        overflow: isOverview ? "hidden" : "auto",
      }}
    >
      {/* ── 3D Canvas — Overview only ── */}
      {isOverview && (
        <>
          <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
            <Scene3D gridStatus={gridStatus} />
          </div>

          {/* Scanline overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 1,
              pointerEvents: "none",
              background:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)",
            }}
          />

          {/* Vignette */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              pointerEvents: "none",
              background:
                "radial-gradient(ellipse 75% 65% at 50% 50%, transparent 25%, rgba(2,6,23,0.65) 100%)",
            }}
          />
        </>
      )}

      {/* ── HEADER (always) ── */}
      <HeaderBar
        onAdminToggle={() => setAdminOpen((v) => !v)}
        darkMode={isOverview}
      />

      {/* ── METRICS ROW — overview only ── */}
      {isOverview && (
        <div
          style={{
            position: "fixed",
            top: "60px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 30,
            width: "min(700px, 90vw)",
            padding: "8px 0",
          }}
        >
          <MetricsPanel />
        </div>
      )}

      {/* ── PAGE CONTENT ── */}
      <div
        style={{
          position: "relative",
          zIndex: isOverview ? 30 : 1,
          paddingTop: isOverview ? 0 : 64,
        }}
      >
        <Outlet />
      </div>

      {/* ── THEFT TOGGLE — bottom center (overview only) ── */}
      {isOverview && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 40,
          }}
        >
          <TheftToggle
            onToggle={(enabled) => setTheftDemo.mutate(enabled)}
            isPending={setTheftDemo.isPending}
          />
        </div>
      )}

      {/* ── ADMIN PANEL ── */}
      <AnimatePresence>
        {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
      </AnimatePresence>

      {/* ── TOAST ── */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "transparent",
            border: "none",
            boxShadow: "none",
            padding: 0,
          },
        }}
      />
    </div>
  );
}
