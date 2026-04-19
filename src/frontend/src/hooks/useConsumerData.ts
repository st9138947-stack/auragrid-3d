import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { createActor } from "../backend";
import { ActionType, NotifType } from "../backend";
import type {
  ActionRecord,
  ConsumerProfile,
  NotificationRecord,
} from "../backend";

export function useConsumerProfiles() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  // Track whether we've already fired the initial forceRefresh on actor ready
  const didBootRefresh = useRef(false);

  const query = useQuery<ConsumerProfile[]>({
    queryKey: ["consumerProfiles"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.getConsumerProfiles();
      return result ?? [];
    },
    // Only run when actor is fully initialised — prevents a premature [] response
    // that shows "No consumers registered yet" before the actor is ready
    enabled: !!actor && !actorFetching,
    refetchInterval: 3000,
    retry: 5,
    retryDelay: 2000,
    staleTime: 0,
    // Keep previous data while refetching to avoid flashing empty state
    placeholderData: (prev) => prev,
  });

  function forceRefresh() {
    void queryClient.invalidateQueries({ queryKey: ["consumerProfiles"] });
    void queryClient.refetchQueries({ queryKey: ["consumerProfiles"] });
  }

  // Safety net: when actor becomes ready after init delay, fire one forceRefresh
  // This covers race conditions where query ran before actor was truly ready
  useEffect(() => {
    if (actor && !actorFetching && !didBootRefresh.current) {
      didBootRefresh.current = true;
      queryClient.invalidateQueries({ queryKey: ["consumerProfiles"] });
      queryClient.refetchQueries({ queryKey: ["consumerProfiles"] });
    }
  }, [actor, actorFetching, queryClient]);

  // isLoading = true while: actor is still resolving OR query hasn't returned data yet
  const isLoading =
    actorFetching || !actor || query.isLoading || query.isFetching;

  return { ...query, isLoading, forceRefresh, actorFetching };
}

export function useUpdateConsumerProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      meterId: bigint;
      ownerName: string;
      mobileNumber: string;
      email: string;
      billId: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateConsumerProfile(
        params.meterId,
        params.ownerName,
        params.mobileNumber,
        params.email,
        params.billId,
      );
    },
    onSuccess: async () => {
      // invalidate marks stale, refetch forces immediate network re-fetch
      await queryClient.invalidateQueries({ queryKey: ["consumerProfiles"] });
      await queryClient.refetchQueries({ queryKey: ["consumerProfiles"] });
    },
  });
}

export function useSendNotification() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      meterId: bigint;
      notifType: NotifType;
      message: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.sendNotification(
        params.meterId,
        params.notifType,
        params.message,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notificationLog"] });
      void queryClient.refetchQueries({ queryKey: ["notificationLog"] });
    },
  });
}

export function useGetNotificationLog() {
  const { actor } = useActor(createActor);
  return useQuery<NotificationRecord[]>({
    queryKey: ["notificationLog"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const result = await actor.getNotificationLog();
        return result ?? [];
      } catch {
        return [];
      }
    },
    refetchInterval: 3000,
    enabled: !!actor,
    placeholderData: (prev) => prev,
    staleTime: 0,
  });
}

export function useIssueAction() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      meterId: bigint;
      actionType: ActionType;
      amount: number | null;
      reason: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.issueAction(
        params.meterId,
        params.actionType,
        params.amount,
        params.reason,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["actionLog"] });
      void queryClient.invalidateQueries({ queryKey: ["notificationLog"] });
      void queryClient.refetchQueries({ queryKey: ["actionLog"] });
      void queryClient.refetchQueries({ queryKey: ["notificationLog"] });
    },
  });
}

export function useGetActionLog() {
  const { actor } = useActor(createActor);
  return useQuery<ActionRecord[]>({
    queryKey: ["actionLog"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const result = await actor.getActionLog();
        return result ?? [];
      } catch {
        return [];
      }
    },
    refetchInterval: 3000,
    enabled: !!actor,
    placeholderData: (prev) => prev,
    staleTime: 0,
  });
}

export function useSetFast2SmsApiKey() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (apiKey: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.setFast2SmsApiKey(apiKey);
    },
  });
}

// Re-export for convenience
export { ActionType, NotifType };
