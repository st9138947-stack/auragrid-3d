import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { createActor } from "../backend";
import { useGridStore } from "../store/grid";
import type { ChartDataPoint, GridStatus, MeterReading } from "../types/grid";

// ─────────────────────────────────────────────────────────────────────────────
// LOCAL SIMULATION — runs IMMEDIATELY on mount, no actor dependency.
// Guarantees the chart always has data even if backend is unreachable.
// ─────────────────────────────────────────────────────────────────────────────
function buildSimulatedStatus(tick: number, theftEnabled: boolean): GridStatus {
  const meters: MeterReading[] = Array.from({ length: 10 }, (_, i) => {
    const baseSupply = 4.5 + Math.sin(tick * 0.13 + i * 0.7) * 0.8;
    const baseCons = 4.0 + Math.sin(tick * 0.11 + i * 0.5 + 1) * 0.7;
    const lossPercent = ((baseSupply - baseCons) / baseSupply) * 100;
    const isTheft = theftEnabled && (i === 2 || i === 6);
    return {
      id: BigInt(i + 1),
      name: `Meter ${i + 1}`,
      supply: Math.max(0, baseSupply),
      consumption: Math.max(0, baseCons),
      lossPercent: Math.max(0, lossPercent + (isTheft ? 15 : 0)),
      theftDetected: isTheft,
      location: `Sector ${11 + i * 2}, Chandigarh, India`,
    };
  });

  const totalSupply = meters.reduce((s, m) => s + m.supply, 0);
  const totalCons = meters.reduce((s, m) => s + m.consumption, 0);
  const totalLoss =
    totalSupply > 0 ? ((totalSupply - totalCons) / totalSupply) * 100 : 0;
  const efficiency = 100 - totalLoss;

  return {
    transformer: {
      id: "T1",
      supplyTotal: Math.round(totalSupply * 100) / 100,
      outputTotal: Math.round(totalCons * 100) / 100,
    },
    meters,
    systemEfficiency: Math.min(
      99,
      Math.max(70, efficiency + Math.sin(tick * 0.09) * 2),
    ),
    totalLoss: Math.round(totalLoss * 100) / 100,
    gridStability: 90 + Math.sin(tick * 0.07) * 4,
    timestamp: BigInt(Date.now()),
    theftDemoEnabled: theftEnabled,
  };
}

export function useGridData() {
  const addChartPoint = useGridStore((s) => s.addChartPoint);
  const setGridStatus = useGridStore((s) => s.setGridStatus);
  const theftDemoEnabled = useGridStore((s) => s.theftDemoEnabled);

  // Use refs so the interval always has the latest values without re-creating
  const addChartPointRef = useRef(addChartPoint);
  const setGridStatusRef = useRef(setGridStatus);
  const theftRef = useRef(theftDemoEnabled);
  addChartPointRef.current = addChartPoint;
  setGridStatusRef.current = setGridStatus;
  theftRef.current = theftDemoEnabled;

  const tickRef = useRef(0);

  // LOCAL simulation — completely independent of actor/network
  useEffect(() => {
    const addPt = (t: number) => {
      const supply = 45 + Math.sin(t * 0.15) * 5;
      const consumption = 40 + Math.sin(t * 0.12 + 1) * 4;
      const loss = ((supply - consumption) / supply) * 100;
      const point: ChartDataPoint = {
        time: new Date().toLocaleTimeString(),
        supply: Math.round(supply * 100) / 100,
        consumption: Math.round(consumption * 100) / 100,
        loss: Math.round(loss * 100) / 100,
      };
      addChartPointRef.current(point);
    };

    // Seed 3 initial points immediately so chart renders right away
    for (let i = 2; i >= 0; i--) {
      addPt(i);
    }
    tickRef.current = 3;
    setGridStatusRef.current(buildSimulatedStatus(0, theftRef.current));

    // Continue ticking every 1 second
    const id = setInterval(() => {
      const tick = tickRef.current++;
      addPt(tick);
      setGridStatusRef.current(buildSimulatedStatus(tick, theftRef.current));
    }, 1000);

    return () => clearInterval(id);
  }, []); // intentional: runs once on mount; store funcs accessed via refs

  // ── Actor-based real data (runs in parallel when backend is ready) ──
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery({
    queryKey: ["gridStatus"],
    queryFn: async () => {
      if (!actor) return null;
      const status = await actor.getGridStatus();
      setGridStatus(status);

      const totalSupply = status.meters.reduce((s, m) => s + m.supply, 0);
      const totalCons = status.meters.reduce((s, m) => s + m.consumption, 0);

      addChartPoint({
        time: new Date().toLocaleTimeString(),
        supply: Math.round(totalSupply * 100) / 100,
        consumption: Math.round(totalCons * 100) / 100,
        loss: Math.round(status.totalLoss * 100) / 100,
      });

      return status;
    },
    refetchInterval: 2000,
    enabled: !!actor && !actorFetching,
  });
}

export function useSetTheftDemo() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const { setTheftDemoEnabled } = useGridStore();

  return useMutation({
    mutationFn: async (enabled: boolean) => {
      setTheftDemoEnabled(enabled);
      if (!actor) return;
      await actor.setTheftDemo(enabled);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["gridStatus"] });
    },
  });
}

export function useTick() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.tick();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["gridStatus"] });
    },
  });
}
