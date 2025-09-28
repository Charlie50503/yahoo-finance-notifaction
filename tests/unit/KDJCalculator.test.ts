import { KDJCalculator } from '../../src/application/services/KDJCalculator';
import { StockPrice } from '../../src/domain/entities/StockData';

describe('KDJCalculator', () => {
  let calculator: KDJCalculator;
  let mockPrices: StockPrice[];

  beforeEach(() => {
    calculator = new KDJCalculator();
    
    // Create mock price data
    mockPrices = [
      { date: new Date('2023-01-01'), open: 100, high: 105, low: 95, close: 102, volume: 1000 },
      { date: new Date('2023-01-08'), open: 102, high: 108, low: 98, close: 106, volume: 1000 },
      { date: new Date('2023-01-15'), open: 106, high: 110, low: 100, close: 104, volume: 1000 },
      { date: new Date('2023-01-22'), open: 104, high: 107, low: 99, close: 101, volume: 1000 },
      { date: new Date('2023-01-29'), open: 101, high: 103, low: 96, close: 98, volume: 1000 },
      { date: new Date('2023-02-05'), open: 98, high: 102, low: 94, close: 100, volume: 1000 },
      { date: new Date('2023-02-12'), open: 100, high: 105, low: 97, close: 103, volume: 1000 },
      { date: new Date('2023-02-19'), open: 103, high: 108, low: 101, close: 107, volume: 1000 },
      { date: new Date('2023-02-26'), open: 107, high: 112, low: 105, close: 110, volume: 1000 },
      { date: new Date('2023-03-05'), open: 110, high: 115, low: 108, close: 113, volume: 1000 },
    ];
  });

  test('should calculate KDJ values correctly', () => {
    const results = calculator.calculate(mockPrices);
    
    expect(results).toHaveLength(2); // 10 prices - 9 period + 1 = 2 results
    expect(results[0]).toHaveProperty('k');
    expect(results[0]).toHaveProperty('d');
    expect(results[0]).toHaveProperty('j');
    
    // K, D, J values should be numbers
    expect(typeof results[0].k).toBe('number');
    expect(typeof results[0].d).toBe('number');
    expect(typeof results[0].j).toBe('number');
  });

  test('should handle minimum required data points', () => {
    const minPrices = mockPrices.slice(0, 9); // Exactly 9 data points
    const results = calculator.calculate(minPrices);
    
    expect(results).toHaveLength(1);
  });

  test('should return empty array for insufficient data', () => {
    const insufficientPrices = mockPrices.slice(0, 8); // Less than 9 data points
    const results = calculator.calculate(insufficientPrices);
    
    expect(results).toHaveLength(0);
  });

  test('should calculate J value as 3K - 2D', () => {
    const results = calculator.calculate(mockPrices);
    
    for (const result of results) {
      const expectedJ = 3 * result.k - 2 * result.d;
      expect(result.j).toBeCloseTo(expectedJ, 5);
    }
  });
});