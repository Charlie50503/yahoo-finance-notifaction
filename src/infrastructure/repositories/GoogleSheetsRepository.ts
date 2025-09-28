import { IRuleRepository } from '../../domain/repositories/IRuleRepository';
import { Rule, AlertLog, SymbolMap } from '../../domain/entities/Rule';
import { v4 as uuidv4 } from 'uuid';

interface SheetData {
  values: string[][];
}

export class GoogleSheetsRepository implements IRuleRepository {
  private spreadsheetId: string;
  private apiKey: string;
  private baseUrl: string;

  constructor(spreadsheetId: string, apiKey: string) {
    this.spreadsheetId = spreadsheetId;
    this.apiKey = apiKey;
    this.baseUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`;
  }

  async initialize(): Promise<void> {
    // Check if sheets exist and create headers if needed
    await this.ensureSheetExists('rules', [
      'id', 'symbol', 'normalized', 'market', 'enabled', 'kdThresholdK',
      'kdUseCross', 'drawdownPct', 'drawdownWindow', 'sentimentMode',
      'fngEnabled', 'fngThreshold', 'vixEnabled', 'vixThreshold',
      'cooldownHours', 'notes', 'updatedAt'
    ]);

    await this.ensureSheetExists('alerts_log', [
      'id', 'ts', 'symbol', 'triggerType', 'values', 'sentTo', 'status', 'error'
    ]);

    await this.ensureSheetExists('symbols_map', [
      'input', 'normalized', 'exchange', 'currency'
    ]);
  }

  private async ensureSheetExists(sheetName: string, headers: string[]): Promise<void> {
    try {
      const data = await this.getSheetData(sheetName, 'A1:Z1');
      if (!data.values || data.values.length === 0) {
        // Sheet is empty, add headers
        await this.updateSheetData(sheetName, 'A1', [headers]);
      }
    } catch (error) {
      console.warn(`Sheet ${sheetName} might not exist or is empty, attempting to create headers`);
      await this.updateSheetData(sheetName, 'A1', [headers]);
    }
  }

  private async getSheetData(sheetName: string, range: string): Promise<SheetData> {
    const url = `${this.baseUrl}/values/${sheetName}!${range}?key=${this.apiKey}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch sheet data: ${response.statusText}`);
    }
    
    return await response.json();
  }

  private async updateSheetData(sheetName: string, range: string, values: string[][]): Promise<void> {
    const url = `${this.baseUrl}/values/${sheetName}!${range}?valueInputOption=RAW&key=${this.apiKey}`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update sheet data: ${response.statusText}`);
    }
  }

  private async appendSheetData(sheetName: string, values: string[][]): Promise<void> {
    const url = `${this.baseUrl}/values/${sheetName}!A:Z:append?valueInputOption=RAW&key=${this.apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    });

    if (!response.ok) {
      throw new Error(`Failed to append sheet data: ${response.statusText}`);
    }
  }

  async getAllRules(): Promise<Rule[]> {
    const data = await this.getSheetData('rules', 'A:Q');
    
    if (!data.values || data.values.length <= 1) {
      return [];
    }

    const [headers, ...rows] = data.values;
    
    return rows.map(row => ({
      id: row[0] || '',
      symbol: row[1] || '',
      normalized: row[2] || '',
      market: (row[3] || 'US') as 'TW' | 'US',
      enabled: row[4] === 'true',
      kdThresholdK: parseFloat(row[5] || '25'),
      kdUseCross: row[6] === 'true',
      drawdownPct: parseFloat(row[7] || '15'),
      drawdownWindow: (row[8] || '52w') as '52w' | 'All' | 'N',
      sentimentMode: (row[9] || 'OR') as 'NONE' | 'AND' | 'OR',
      fngEnabled: row[10] === 'true',
      fngThreshold: parseFloat(row[11] || '40'),
      vixEnabled: row[12] === 'true',
      vixThreshold: parseFloat(row[13] || '30'),
      cooldownHours: parseFloat(row[14] || '24'),
      notes: row[15] || '',
      updatedAt: row[16] || ''
    }));
  }

  async getRuleById(id: string): Promise<Rule | null> {
    const rules = await this.getAllRules();
    return rules.find(rule => rule.id === id) || null;
  }

  async createRule(ruleData: Omit<Rule, 'id' | 'updatedAt'>): Promise<Rule> {
    const rule: Rule = {
      ...ruleData,
      id: uuidv4(),
      updatedAt: new Date().toISOString()
    };

    const rowData = [
      rule.id,
      rule.symbol,
      rule.normalized,
      rule.market,
      rule.enabled.toString(),
      rule.kdThresholdK.toString(),
      rule.kdUseCross.toString(),
      rule.drawdownPct.toString(),
      rule.drawdownWindow,
      rule.sentimentMode,
      rule.fngEnabled.toString(),
      rule.fngThreshold.toString(),
      rule.vixEnabled.toString(),
      rule.vixThreshold.toString(),
      rule.cooldownHours.toString(),
      rule.notes || '',
      rule.updatedAt
    ];

    await this.appendSheetData('rules', [rowData]);
    return rule;
  }

  async updateRule(id: string, updates: Partial<Rule>): Promise<Rule> {
    const rules = await this.getAllRules();
    const ruleIndex = rules.findIndex(rule => rule.id === id);
    
    if (ruleIndex === -1) {
      throw new Error(`Rule with id ${id} not found`);
    }

    const updatedRule = {
      ...rules[ruleIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const rowData = [
      updatedRule.id,
      updatedRule.symbol,
      updatedRule.normalized,
      updatedRule.market,
      updatedRule.enabled.toString(),
      updatedRule.kdThresholdK.toString(),
      updatedRule.kdUseCross.toString(),
      updatedRule.drawdownPct.toString(),
      updatedRule.drawdownWindow,
      updatedRule.sentimentMode,
      updatedRule.fngEnabled.toString(),
      updatedRule.fngThreshold.toString(),
      updatedRule.vixEnabled.toString(),
      updatedRule.vixThreshold.toString(),
      updatedRule.cooldownHours.toString(),
      updatedRule.notes || '',
      updatedRule.updatedAt
    ];

    // Update the specific row (row index + 2 because of header and 1-based indexing)
    const rowNumber = ruleIndex + 2;
    await this.updateSheetData('rules', `A${rowNumber}:Q${rowNumber}`, [rowData]);
    
    return updatedRule;
  }

  async deleteRule(id: string): Promise<void> {
    // Note: Google Sheets API doesn't easily support row deletion
    // For now, we'll mark the rule as disabled
    await this.updateRule(id, { enabled: false });
  }

  async createAlertLog(logData: Omit<AlertLog, 'id'>): Promise<AlertLog> {
    const log: AlertLog = {
      ...logData,
      id: uuidv4()
    };

    const rowData = [
      log.id,
      log.ts,
      log.symbol,
      log.triggerType,
      JSON.stringify(log.values),
      log.sentTo,
      log.status,
      log.error || ''
    ];

    await this.appendSheetData('alerts_log', [rowData]);
    return log;
  }

  async getRecentAlerts(symbol: string, triggerType: string, hours: number): Promise<AlertLog[]> {
    const data = await this.getSheetData('alerts_log', 'A:H');
    
    if (!data.values || data.values.length <= 1) {
      return [];
    }

    const [headers, ...rows] = data.values;
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);

    return rows
      .filter(row => 
        row[2] === symbol &&
        row[3] === triggerType &&
        new Date(row[1]) > cutoffTime
      )
      .map(row => ({
        id: row[0] || '',
        ts: row[1] || '',
        symbol: row[2] || '',
        triggerType: row[3] as any,
        values: JSON.parse(row[4] || '{}'),
        sentTo: row[5] || '',
        status: row[6] as any,
        error: row[7] || ''
      }));
  }

  async getSymbolMap(input: string): Promise<SymbolMap | null> {
    const data = await this.getSheetData('symbols_map', 'A:D');
    
    if (!data.values || data.values.length <= 1) {
      return null;
    }

    const [headers, ...rows] = data.values;
    const row = rows.find(r => r[0] === input);
    
    if (!row) return null;

    return {
      input: row[0] || '',
      normalized: row[1] || '',
      exchange: row[2] || '',
      currency: row[3] || ''
    };
  }

  async createSymbolMap(map: SymbolMap): Promise<SymbolMap> {
    const rowData = [
      map.input,
      map.normalized,
      map.exchange,
      map.currency
    ];

    await this.appendSheetData('symbols_map', [rowData]);
    return map;
  }
}