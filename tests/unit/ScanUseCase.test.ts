import { ScanUseCase } from '../../src/application/usecases/ScanUseCase';
import { IRuleRepository } from '../../src/domain/repositories/IRuleRepository';
import { IPriceProvider, ISentimentProvider } from '../../src/domain/services/IPriceProvider';
import { INotificationService } from '../../src/domain/services/INotificationService';
import { KDJCalculator } from '../../src/application/services/KDJCalculator';
import { Rule } from '../../src/domain/entities/Rule';

describe('ScanUseCase', () => {
  let scanUseCase: ScanUseCase;
  let mockRuleRepository: jest.Mocked<IRuleRepository>;
  let mockPriceProvider: jest.Mocked<IPriceProvider>;
  let mockSentimentProvider: jest.Mocked<ISentimentProvider>;
  let mockNotificationService: jest.Mocked<INotificationService>;
  let mockKDJCalculator: jest.Mocked<KDJCalculator>;

  beforeEach(() => {
    mockRuleRepository = {
      getAllRules: jest.fn(),
      getRuleById: jest.fn(),
      createRule: jest.fn(),
      updateRule: jest.fn(),
      deleteRule: jest.fn(),
      createAlertLog: jest.fn(),
      getRecentAlerts: jest.fn(),
      getSymbolMap: jest.fn(),
      createSymbolMap: jest.fn(),
    };

    mockPriceProvider = {
      getHistoricalPrices: jest.fn(),
      getCurrentPrice: jest.fn(),
    };

    mockSentimentProvider = {
      getFearGreedIndex: jest.fn(),
      getVIX: jest.fn(),
    };

    mockNotificationService = {
      sendAlert: jest.fn(),
      sendBatchAlert: jest.fn(),
    };

    mockKDJCalculator = {
      calculate: jest.fn(),
    } as any;

    scanUseCase = new ScanUseCase(
      mockRuleRepository,
      mockPriceProvider,
      mockSentimentProvider,
      mockNotificationService,
      mockKDJCalculator
    );
  });

  test('should process enabled rules only', async () => {
    const mockRules: Rule[] = [
      {
        id: '1',
        symbol: 'QQQ',
        normalized: 'QQQ',
        market: 'US',
        enabled: true,
        kdThresholdK: 25,
        kdUseCross: false,
        drawdownPct: 15,
        drawdownWindow: '52w',
        sentimentMode: 'OR',
        fngEnabled: true,
        fngThreshold: 40,
        vixEnabled: true,
        vixThreshold: 30,
        cooldownHours: 24,
        updatedAt: '2023-01-01T00:00:00Z'
      },
      {
        id: '2',
        symbol: 'SPY',
        normalized: 'SPY',
        market: 'US',
        enabled: false, // This should be skipped
        kdThresholdK: 25,
        kdUseCross: false,
        drawdownPct: 15,
        drawdownWindow: '52w',
        sentimentMode: 'OR',
        fngEnabled: true,
        fngThreshold: 40,
        vixEnabled: true,
        vixThreshold: 30,
        cooldownHours: 24,
        updatedAt: '2023-01-01T00:00:00Z'
      }
    ];

    mockRuleRepository.getAllRules.mockResolvedValue(mockRules);
    mockPriceProvider.getHistoricalPrices.mockResolvedValue([
      { date: new Date(), open: 100, high: 105, low: 95, close: 102, volume: 1000 }
    ]);
    mockKDJCalculator.calculate.mockReturnValue([{ k: 30, d: 25, j: 40 }]);
    mockSentimentProvider.getFearGreedIndex.mockResolvedValue(50);
    mockSentimentProvider.getVIX.mockResolvedValue(20);
    mockRuleRepository.getRecentAlerts.mockResolvedValue([]);

    const results = await scanUseCase.execute();

    expect(results).toHaveLength(1);
    expect(results[0].symbol).toBe('QQQ');
    expect(mockPriceProvider.getHistoricalPrices).toHaveBeenCalledTimes(1);
  });

  test('should trigger KD condition when K <= threshold', async () => {
    const mockRule: Rule = {
      id: '1',
      symbol: 'QQQ',
      normalized: 'QQQ',
      market: 'US',
      enabled: true,
      kdThresholdK: 25,
      kdUseCross: false,
      drawdownPct: 15,
      drawdownWindow: '52w',
      sentimentMode: 'OR',
      fngEnabled: true,
      fngThreshold: 40,
      vixEnabled: true,
      vixThreshold: 30,
      cooldownHours: 24,
      updatedAt: '2023-01-01T00:00:00Z'
    };

    mockRuleRepository.getAllRules.mockResolvedValue([mockRule]);
    mockPriceProvider.getHistoricalPrices.mockResolvedValue([
      { date: new Date(), open: 100, high: 105, low: 95, close: 102, volume: 1000 }
    ]);
    mockKDJCalculator.calculate.mockReturnValue([{ k: 20, d: 25, j: 10 }]); // K <= 25
    mockSentimentProvider.getFearGreedIndex.mockResolvedValue(50);
    mockSentimentProvider.getVIX.mockResolvedValue(20);
    mockRuleRepository.getRecentAlerts.mockResolvedValue([]);

    const results = await scanUseCase.execute();

    expect(results[0].triggeredConditions).toContain('KD');
  });

  test('should respect cooldown period', async () => {
    const mockRule: Rule = {
      id: '1',
      symbol: 'QQQ',
      normalized: 'QQQ',
      market: 'US',
      enabled: true,
      kdThresholdK: 25,
      kdUseCross: false,
      drawdownPct: 15,
      drawdownWindow: '52w',
      sentimentMode: 'OR',
      fngEnabled: true,
      fngThreshold: 40,
      vixEnabled: true,
      vixThreshold: 30,
      cooldownHours: 24,
      updatedAt: '2023-01-01T00:00:00Z'
    };

    mockRuleRepository.getAllRules.mockResolvedValue([mockRule]);
    mockPriceProvider.getHistoricalPrices.mockResolvedValue([
      { date: new Date(), open: 100, high: 105, low: 95, close: 102, volume: 1000 }
    ]);
    mockKDJCalculator.calculate.mockReturnValue([{ k: 20, d: 25, j: 10 }]);
    mockSentimentProvider.getFearGreedIndex.mockResolvedValue(50);
    mockSentimentProvider.getVIX.mockResolvedValue(20);
    
    // Mock recent alert exists (within cooldown)
    mockRuleRepository.getRecentAlerts.mockResolvedValue([
      {
        id: '1',
        ts: new Date().toISOString(),
        symbol: 'QQQ',
        triggerType: 'KD',
        values: {},
        sentTo: 'email',
        status: 'SENT'
      }
    ]);

    const results = await scanUseCase.execute();

    expect(mockNotificationService.sendBatchAlert).not.toHaveBeenCalled();
  });
});