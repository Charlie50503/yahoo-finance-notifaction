export interface NotificationData {
  symbol: string;
  price: number;
  k: number;
  d: number;
  drawdown: number;
  fng?: number;
  vix?: number;
  timestamp: Date;
  triggeredConditions: string[];
}

export interface INotificationService {
  sendAlert(data: NotificationData): Promise<void>;
  sendBatchAlert(data: NotificationData[]): Promise<void>;
}