import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { createActor } from "../backend";
import { ActionType, NotifType } from "../backend";
import type {
  ActionRecord,
  ConsumerProfile,
  NotificationRecord,
} from "../backend";
import type { PaymentSession } from "../types/consumer";

export function useConsumerProfiles() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ConsumerProfile[]>({
    queryKey: ["consumerProfiles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConsumerProfiles();
    },
    refetchInterval: 3000,
    enabled: !!actor && !isFetching,
  });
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
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["consumerProfiles"] });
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
    },
  });
}

export function useGetNotificationLog() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<NotificationRecord[]>({
    queryKey: ["notificationLog"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getNotificationLog();
    },
    refetchInterval: 3000,
    enabled: !!actor && !isFetching,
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
    },
  });
}

export function useGetActionLog() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ActionRecord[]>({
    queryKey: ["actionLog"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActionLog();
    },
    refetchInterval: 3000,
    enabled: !!actor && !isFetching,
  });
}

/* ── Payment Sessions (frontend-local store) ── */
const _paymentSessions: PaymentSession[] = [];

export function useGetPaymentSessions() {
  return useQuery<PaymentSession[]>({
    queryKey: ["paymentSessions"],
    queryFn: async () => [..._paymentSessions],
    refetchInterval: 5000,
  });
}

export function useCreatePaymentSession() {
  const queryClient = useQueryClient();
  const [counter, setCounter] = useState(0);

  return useMutation({
    mutationFn: async (params: {
      meterId: string;
      amountINR: number;
      billId: string;
      consumerName: string;
    }) => {
      // Simulate Stripe checkout session creation
      const session: PaymentSession = {
        id: `ps_${Date.now()}_${counter}`,
        meterId: params.meterId,
        billId: params.billId,
        consumerName: params.consumerName,
        amountINR: params.amountINR,
        checkoutUrl: `https://checkout.stripe.com/pay/demo_${params.billId}_${params.amountINR}`,
        createdAt: Date.now(),
        status: "pending",
      };
      _paymentSessions.unshift(session);
      setCounter((c) => c + 1);
      return session;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["paymentSessions"] });
    },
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

export function useSetStripeSecretKey() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (secretKey: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.setStripeSecretKey(secretKey);
    },
  });
}

// Re-export for convenience
export { ActionType, NotifType };
