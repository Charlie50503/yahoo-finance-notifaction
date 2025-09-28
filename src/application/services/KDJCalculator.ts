import { StockPrice, KDJData } from '../../domain/entities/StockData';

export class KDJCalculator {
  calculate(prices: StockPrice[], periodDays: number = 9, kPeriod: number = 3, dPeriod: number = 3): KDJData[] {
    const results: KDJData[] = [];
    const rsvValues: number[] = [];

    // Calculate RSV values
    for (let i = periodDays - 1; i < prices.length; i++) {
      const periodPrices = prices.slice(i - periodDays + 1, i + 1);
      const highest = Math.max(...periodPrices.map(p => p.high));
      const lowest = Math.min(...periodPrices.map(p => p.low));
      const current = prices[i].close;

      const rsv = ((current - lowest) / (highest - lowest)) * 100;
      rsvValues.push(rsv);
    }

    // Calculate K values
    const kValues: number[] = [];
    kValues[0] = rsvValues[0];
    for (let i = 1; i < rsvValues.length; i++) {
      kValues[i] = (2/3) * kValues[i-1] + (1/3) * rsvValues[i];
    }

    // Calculate D values
    const dValues: number[] = [];
    dValues[0] = kValues[0];
    for (let i = 1; i < kValues.length; i++) {
      dValues[i] = (2/3) * dValues[i-1] + (1/3) * kValues[i];
    }

    // Calculate J values and create results
    for (let i = 0; i < kValues.length; i++) {
      const j = 3 * kValues[i] - 2 * dValues[i];
      results.push({
        k: kValues[i],
        d: dValues[i],
        j: j
      });
    }

    return results;
  }
}