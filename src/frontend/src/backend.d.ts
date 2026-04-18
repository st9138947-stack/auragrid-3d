import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface NotificationRecord {
    id: bigint;
    status: NotifStatus;
    meterId: bigint;
    ownerName: string;
    notifType: NotifType;
    mobileNumber: string;
    email: string;
    message: string;
    timestamp: Timestamp;
}
export type Timestamp = bigint;
export interface GridStatus {
    meters: Array<MeterReading>;
    theftDemoEnabled: boolean;
    transformer: TransformerData;
    gridStability: number;
    totalLoss: number;
    timestamp: bigint;
    systemEfficiency: number;
}
export interface PaymentSession {
    id: bigint;
    status: PaymentStatus;
    meterId: bigint;
    ownerName: string;
    timestamp: Timestamp;
    checkoutUrl: string;
    amountINR: bigint;
    billId: string;
}
export interface TransformerData {
    id: string;
    outputTotal: number;
    supplyTotal: number;
}
export interface MeterReading {
    id: bigint;
    name: string;
    lossPercent: number;
    supply: number;
    theftDetected: boolean;
    location: string;
    consumption: number;
}
export interface ConsumerProfile {
    meterId: bigint;
    ownerName: string;
    mobileNumber: string;
    email: string;
    billId: string;
}
export interface ActionRecord {
    id: bigint;
    meterId: bigint;
    actionType: ActionType;
    timestamp: Timestamp;
    amount?: number;
    reason: string;
}
export enum ActionType {
    Fine = "Fine",
    Cutoff = "Cutoff",
    Warning = "Warning"
}
export enum NotifStatus {
    Failed = "Failed",
    Delivered = "Delivered",
    Pending = "Pending"
}
export enum NotifType {
    SmsOnRegister = "SmsOnRegister",
    Fine = "Fine",
    Cutoff = "Cutoff",
    Warning = "Warning"
}
export enum PaymentStatus {
    Success = "Success",
    Cancelled = "Cancelled",
    Pending = "Pending"
}
export interface backendInterface {
    createPaymentSession(meterId: bigint, amountINR: bigint, billId: string): Promise<string>;
    getActionLog(): Promise<Array<ActionRecord>>;
    getConsumerProfiles(): Promise<Array<ConsumerProfile>>;
    getGridStatus(): Promise<GridStatus>;
    getNotificationLog(): Promise<Array<NotificationRecord>>;
    getPaymentSessions(): Promise<Array<PaymentSession>>;
    issueAction(meterId: bigint, actionType: ActionType, amount: number | null, reason: string): Promise<bigint>;
    sendNotification(meterId: bigint, notifType: NotifType, message: string): Promise<bigint>;
    setFast2SmsApiKey(apiKey: string): Promise<void>;
    setStripeSecretKey(secretKey: string): Promise<void>;
    setTheftDemo(enabled: boolean): Promise<void>;
    tick(): Promise<void>;
    updateConsumerProfile(meterId: bigint, ownerName: string, mobileNumber: string, email: string, billId: string): Promise<boolean>;
}
