import { create } from "zustand";
import type { AlertEntry, ChartDataPoint, GridStatus } from "../types/grid";

const MAX_CHART_POINTS = 60;

interface GridStore {
  gridStatus: GridStatus | null;
  chartHistory: ChartDataPoint[];
  theftDemoEnabled: boolean;
  alertLog: AlertEntry[];
  setGridStatus: (status: GridStatus) => void;
  addChartPoint: (point: ChartDataPoint) => void;
  toggleTheftDemo: () => void;
  setTheftDemoEnabled: (enabled: boolean) => void;
  addAlert: (alert: AlertEntry) => void;
  clearAlertLog: () => void;
}

export const useGridStore = create<GridStore>((set, get) => ({
  gridStatus: null,
  chartHistory: [],
  theftDemoEnabled: false,
  alertLog: [
    {
      id: "seed-1",
      meterName: "Meter 3",
      location: "Sector 17, Chandigarh, India",
      timestamp: "2026-04-18 05:33 PM",
      type: "theft",
      probability: 0.94,
      estimatedLossINR: 62000,
      lossPercent: 21.4,
    },
    {
      id: "seed-2",
      meterName: "Meter 7",
      location: "Sector 22, Chandigarh, India",
      timestamp: "2026-04-18 03:12 PM",
      type: "anomaly",
      probability: 0.72,
      estimatedLossINR: 38500,
      lossPercent: 14.8,
    },
    {
      id: "seed-3",
      meterName: "Meter 11",
      location: "Panchkula, Haryana, India",
      timestamp: "2026-04-17 11:45 AM",
      type: "theft",
      probability: 0.88,
      estimatedLossINR: 55000,
      lossPercent: 19.2,
    },
  ],

  setGridStatus: (status) => {
    const prev = get().gridStatus;
    set({ gridStatus: status, theftDemoEnabled: status.theftDemoEnabled });

    // Detect newly flagged meters and add alerts
    if (prev) {
      for (const meter of status.meters) {
        const prevMeter = prev.meters.find((m) => m.id === meter.id);
        if (meter.theftDetected && prevMeter && !prevMeter.theftDetected) {
          const alert: AlertEntry = {
            id: `alert-${Date.now()}-${meter.id}`,
            meterName: meter.name,
            location: meter.location,
            timestamp: new Date().toLocaleString("en-IN", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            }),
            type: "theft",
          };
          get().addAlert(alert);
        }
      }
    }
  },

  addChartPoint: (point) =>
    set((state) => ({
      chartHistory: [...state.chartHistory.slice(-MAX_CHART_POINTS + 1), point],
    })),

  toggleTheftDemo: () => {
    const next = !get().theftDemoEnabled;
    set({ theftDemoEnabled: next });
  },

  setTheftDemoEnabled: (enabled) => set({ theftDemoEnabled: enabled }),

  addAlert: (alert) =>
    set((state) => ({
      alertLog: [alert, ...state.alertLog].slice(0, 50),
    })),

  clearAlertLog: () => set({ alertLog: [] }),
}));
