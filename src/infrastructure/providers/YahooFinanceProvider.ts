import yahooFinance from 'yahoo-finance2';
import { IPriceProvider } from '../../domain/services/IPriceProvider';
import { StockPrice } from '../../domain/entities/StockData';

export class YahooFinanceProvider implements IPriceProvider {
  async getHistoricalPrices(
    symbol: string, 
    startDate: Date, 
    endDate: Date, 
    interval: '1d' | '1wk' | '1mo'
  ): Promise<StockPrice[]> {
    try {
      const data = await yahooFinance.historical(symbol, {
        period1: startDate.toISOString().split('T')[0],
        period2: endDate.toISOString().split('T')[0],
        interval
      });

      return data.map(item => ({
        date: item.date,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volume
      }));
    } catch (error) {
      throw new Error(`Failed to fetch data for ${symbol}: ${error}`);
    }
  }

  async getCurrentPrice(symbol: string): Promise<number> {
    try {
      const quote = await yahooFinance.quote(symbol);
      return quote.regularMarketPrice || 0;
    } catch (error) {
      throw new Error(`Failed to fetch current price for ${symbol}: ${error}`);
    }
  }
}