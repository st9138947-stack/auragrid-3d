import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { motion } from "motion/react";
import { Layout } from "./components/Layout";
import { AiMonitorPage } from "./pages/AiMonitorPage";
import { AlertsPage } from "./pages/AlertsPage";
import { ConsumersPage } from "./pages/ConsumersPage";
import { MeterTamperingPage } from "./pages/MeterTamperingPage";
import { OverviewPage } from "./pages/OverviewPage";

/* ── Root route — wraps all pages in Layout ── */
const rootRoute = createRootRoute({
  component: Layout,
});

const overviewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: OverviewPage,
});

const alertsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/alerts",
  component: AlertsPage,
});

const consumersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/consumers",
  component: ConsumersPage,
});

const aiMonitorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-monitor",
  component: AiMonitorPage,
});

const meterTamperingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/meter-tampering",
  component: MeterTamperingPage,
});

const routeTree = rootRoute.addChildren([
  overviewRoute,
  alertsRoute,
  consumersRoute,
  aiMonitorRoute,
  meterTamperingRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

/* ── Loading screen (light theme) ── */
export function AppLoader() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
      }}
    >
      <div style={{ position: "relative", width: 72, height: 72 }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.4,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
          style={{
            position: "absolute",
            inset: 0,
            border: "2.5px solid transparent",
            borderTopColor: "oklch(0.62 0.23 262)",
            borderRadius: "50%",
          }}
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 2.2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
          style={{
            position: "absolute",
            inset: 8,
            border: "2px solid transparent",
            borderTopColor: "oklch(0.75 0.18 262)",
            borderRadius: "50%",
          }}
        />
        <motion.div
          animate={{ scale: [0.8, 1.15, 0.8] }}
          transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
          style={{
            position: "absolute",
            inset: 22,
            background: "oklch(0.62 0.23 262)",
            borderRadius: "50%",
          }}
        />
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY }}
          className="font-display font-black text-lg tracking-widest uppercase"
          style={{ color: "oklch(0.62 0.23 262)", letterSpacing: "0.18em" }}
        >
          AuraGrid 3D
        </motion.p>
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Connecting to Grid...
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return <RouterProvider router={router} />;
}
