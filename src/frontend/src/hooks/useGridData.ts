import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { createActor } from "../backend";
import { useGridStore } from "../store/grid";
import type { ChartDataPoint } from "../types/grid";

export function useGridData() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  const { setGridStatus, addChartPoint } = useGridStore();
  const tickMutation = useTick();
  const tickMutateRef = useRef(tickMutation.mutate);
  tickMutateRef.current = tickMutation.mutate;

  // Advance simulation on a fast timer so each poll returns varied data
  useEffect(() => {
    if (!actor) return;
    const id = setInterval(() => {
      tickMutateRef.current(undefined);
    }, 800);
    return () => clearInterval(id);
  }, [actor]);

  return useQuery({
    queryKey: ["gridStatus"],
    queryFn: async () => {
      if (!actor) return null;
      const status = await actor.getGridStatus();
      setGridStatus(status);

      const now = new Date();
      const timeLabel = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;

      const totalSupply = status.meters.reduce((s, m) => s + m.supply, 0);
      const totalConsumption = status.meters.reduce(
        (s, m) => s + m.consumption,
        0,
      );
      const totalLoss = status.totalLoss;

      const point: ChartDataPoint = {
        time: timeLabel,
        supply: Math.round(totalSupply * 100) / 100,
        consumption: Math.round(totalConsumption * 100) / 100,
        loss: Math.round(totalLoss * 100) / 100,
      };
      addChartPoint(point);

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
      if (!actor) return;
      setTheftDemoEnabled(enabled);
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
