import { IPriceProvider } from '../../domain/services/IPriceProvider';
import { KDJCalculator } from '../services/KDJCalculator';

export interface BacktestParams {
  symbol: string;
  weeks: number;
  drawdownPct: number;
  kPeriod: number;
  dPeriod: number;
}

export interface BacktestResult {
  symbol: string;
  period: string;
  totalSignals: number;
  kdSignals: number;
  drawdownSignals: number;
  combinedSignals: number;
  statistics: {
    avgDaysBetweenSignals: number;
    signalFrequency: string;
  };
}

export class BacktestUseCase {
  constructor(
    private priceProvider: IPriceProvider,
    private kdjCalculator: KDJCalculator
  ) {}

  async execute(params: BacktestParams): Promise<BacktestResult> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - (params.weeks * 7));

    // Get historical data
    const prices = await this.priceProvider.getHistoricalPrices(
      params.symbol,
      startDate,
      endDate,
      '1wk'
    );

    // Calculate KDJ
    const kdjData = this.kdjCalculator.calculate(prices, 9, params.kPeriod, params.dPeriod);

    // Calculate signals
    let kdSignals = 0;
    let drawdownSignals = 0;
    let combinedSignals = 0;
    const signalDates: Date[] = [];

    for (let i = 0; i < prices.length && i < kdjData.length; i++) {
      const price = prices[i];
      const kdj = kdjData[i];

      // Check KD signal (K <= 25)
      const hasKdSignal = kdj.k <= 25;
      if (hasKdSignal) kdSignals++;

      // Check drawdown signal
      const high52w = Math.max(...prices.slice(Math.max(0, i - 51), i + 1).map(p => p.high));
      const drawdown = ((high52w - price.close) / high52w) * 100;
      const hasDrawdownSignal = drawdown >= params.drawdownPct;
      if (hasDrawdownSignal) drawdownSignals++;

      // Check combined signal
      if (hasKdSignal && hasDrawdownSignal) {
        combinedSignals++;
        signalDates.push(price.date);
      }
    }

    // Calculate statistics
    const avgDaysBetweenSignals = signalDates.length > 1 
      ? (signalDates[signalDates.length - 1].getTime() - signalDates[0].getTime()) / (1000 * 60 * 60 * 24) / (signalDates.length - 1)
      : 0;

    const signalFrequency = combinedSignals > 0 
      ? `${(combinedSignals / params.weeks * 52).toFixed(1)} signals per year`
      : 'No signals';

    return {
      symbol: params.symbol,
      period: `${params.weeks} weeks`,
      totalSignals: kdSignals + drawdownSignals,
      kdSignals,
      drawdownSignals,
      combinedSignals,
      statistics: {
        avgDaysBetweenSignals: Math.round(avgDaysBetweenSignals),
        signalFrequency
      }
    };
  }
}