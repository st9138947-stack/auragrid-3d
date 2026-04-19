import { Outlet, useRouterState } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { Toaster } from "sonner";
import { useGridData, useSetTheftDemo } from "../hooks/useGridData";
import { AdminPanel } from "./AdminPanel";
import { HeaderBar } from "./HeaderBar";
import { TheftToggle } from "./TheftToggle";

// Pages that use a light/white theme manage their own background
const LIGHT_THEME_ROUTES = ["/ai-monitor", "/meter-tampering"];

export function Layout() {
  const setTheftDemo = useSetTheftDemo();
  const _gridData = useGridData();
  const [adminOpen, setAdminOpen] = useState(false);
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const isOverview = pathname === "/";
  const isLightTheme = LIGHT_THEME_ROUTES.includes(pathname);

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        minHeight: "100dvh",
        // Light theme pages manage their own background
        // Dark theme for Alerts and Consumers pages
        background: isLightTheme
          ? "transparent"
          : "linear-gradient(135deg, #020617 0%, #0a0f2e 40%, #050d1a 100%)",
        overflow: "auto",
      }}
    >
      {/* Subtle grid background for dark pages */}
      {!isLightTheme && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            backgroundImage: `
              linear-gradient(rgba(34,211,238,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(34,211,238,0.03) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />
      )}

      {/* Ambient glow for dark pages */}
      {!isLightTheme && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(34,211,238,0.06) 0%, transparent 60%)",
          }}
        />
      )}

      {/* ── HEADER (always) ── */}
      <HeaderBar
        onAdminToggle={() => setAdminOpen((v) => !v)}
        darkMode={!isLightTheme}
      />

      {/* ── PAGE CONTENT ── */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          paddingTop: "64px",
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
