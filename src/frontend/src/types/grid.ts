export interface TransformerData {
  id: string;
  supplyTotal: number;
  outputTotal: number;
}

export interface MeterReading {
  id: bigint;
  name: string;
  supply: number;
  consumption: number;
  lossPercent: number;
  theftDetected: boolean;
  location: string;
}

export interface GridStatus {
  transformer: TransformerData;
  meters: MeterReading[];
  systemEfficiency: number;
  totalLoss: number;
  gridStability: number;
  timestamp: bigint;
  theftDemoEnabled: boolean;
}

export interface ChartDataPoint {
  time: string;
  supply: number;
  consumption: number;
  loss: number;
}

export interface AlertEntry {
  id: string;
  meterName: string;
  location: string;
  timestamp: string;
  type: "theft" | "anomaly";
  probability?: number;
  estimatedLossINR?: number;
  lossPercent?: number;
}
