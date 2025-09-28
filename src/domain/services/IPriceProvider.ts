import { StockPrice } from '../entities/StockData';

export interface IPriceProvider {
  getHistoricalPrices(symbol: string, startDate: Date, endDate: Date, interval: '1d' | '1wk' | '1mo'): Promise<StockPrice[]>;
  getCurrentPrice(symbol: string): Promise<number>;
}

export interface ISentimentProvider {
  getFearGreedIndex(): Promise<number>;
  getVIX(): Promise<number>;
}