import { GoogleSheetsRepository } from '../../src/infrastructure/repositories/GoogleSheetsRepository';

// Mock fetch globally
global.fetch = jest.fn();

describe('GoogleSheetsRepository', () => {
  let repository: GoogleSheetsRepository;
  const mockSpreadsheetId = 'test-spreadsheet-id';
  const mockApiKey = 'test-api-key';

  beforeEach(() => {
    repository = new GoogleSheetsRepository(mockSpreadsheetId, mockApiKey);
    jest.clearAllMocks();
  });

  describe('getAllRules', () => {
    it('should return empty array when no rules exist', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ values: [['id', 'symbol', 'normalized']] }) // Only headers
      });

      const rules = await repository.getAllRules();
      expect(rules).toEqual([]);
    });

    it('should parse rules correctly', async () => {
      const mockResponse = {
        values: [
          ['id', 'symbol', 'normalized', 'market', 'enabled', 'kdThresholdK', 'kdUseCross', 'drawdownPct', 'drawdownWindow', 'sentimentMode', 'fngEnabled', 'fngThreshold', 'vixEnabled', 'vixThreshold', 'cooldownHours', 'notes', 'updatedAt'],
          ['test-id', 'QQQ', 'QQQ', 'US', 'true', '25', 'false', '15', '52w', 'OR', 'true', '40', 'true', '30', '24', 'Test note', '2023-01-01T00:00:00Z']
        ]
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const rules = await repository.getAllRules();
      
      expect(rules).toHaveLength(1);
      expect(rules[0]).toEqual({
        id: 'test-id',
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
        notes: 'Test note',
        updatedAt: '2023-01-01T00:00:00Z'
      });
    });
  });

  describe('createRule', () => {
    it('should create a new rule', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      });

      const ruleData = {
        symbol: 'QQQ',
        normalized: 'QQQ',
        market: 'US' as const,
        enabled: true,
        kdThresholdK: 25,
        kdUseCross: false,
        drawdownPct: 15,
        drawdownWindow: '52w' as const,
        sentimentMode: 'OR' as const,
        fngEnabled: true,
        fngThreshold: 40,
        vixEnabled: true,
        vixThreshold: 30,
        cooldownHours: 24,
        notes: 'Test rule'
      };

      const createdRule = await repository.createRule(ruleData);

      expect(createdRule.id).toBeDefined();
      expect(createdRule.symbol).toBe('QQQ');
      expect(createdRule.updatedAt).toBeDefined();
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('append'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      );
    });
  });

  describe('initialize', () => {
    it('should initialize sheets with headers', async () => {
      // Mock responses for checking existing headers (empty sheets)
      (fetch as jest.Mock)
        .mockResolvedValueOnce({ ok: true, json: async () => ({ values: [] }) }) // rules sheet
        .mockResolvedValueOnce({ ok: true, json: async () => ({}) }) // update rules headers
        .mockResolvedValueOnce({ ok: true, json: async () => ({ values: [] }) }) // alerts sheet
        .mockResolvedValueOnce({ ok: true, json: async () => ({}) }) // update alerts headers
        .mockResolvedValueOnce({ ok: true, json: async () => ({ values: [] }) }) // symbols sheet
        .mockResolvedValueOnce({ ok: true, json: async () => ({}) }); // update symbols headers

      await repository.initialize();

      expect(fetch).toHaveBeenCalledTimes(6);
    });
  });
});