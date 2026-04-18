// Re-export backend types for use across frontend
export type {
  ConsumerProfile,
  NotificationRecord,
  ActionRecord,
} from "../backend";
export {
  ActionType,
  NotifStatus,
  NotifType,
} from "../backend";

/** Frontend-only PaymentSession type (Stripe checkout) */
export interface PaymentSession {
  id: string;
  meterId: string;
  billId: string;
  consumerName: string;
  amountINR: number;
  checkoutUrl: string;
  createdAt: number;
  status: "pending" | "paid" | "failed";
}

export function getNotifTypeLabel(t: import("../backend").NotifType): string {
  return t as string;
}

export function getNotifStatusLabel(
  s: import("../backend").NotifStatus,
): "Delivered" | "Pending" | "Failed" {
  return s as "Delivered" | "Pending" | "Failed";
}

export function getActionTypeLabel(t: import("../backend").ActionType): string {
  return t as string;
}
