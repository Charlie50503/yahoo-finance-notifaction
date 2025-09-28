export interface StockPrice {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface KDJData {
  k: number;
  d: number;
  j: number;
}

export interface SentimentData {
  fng?: number;
  vix?: number;
  timestamp: Date;
}

export interface AnalysisResult {
  symbol: string;
  price: number;
  kdj: KDJData;
  drawdown: number;
  sentiment: SentimentData;
  triggeredConditions: string[];
}