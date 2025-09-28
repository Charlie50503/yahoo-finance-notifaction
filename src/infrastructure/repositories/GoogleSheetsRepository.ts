import { google } from 'googleapis';
import { JWT } from 'google-auth-library';
import { IRuleRepository } from '../../domain/repositories/IRuleRepository';
import { Rule, AlertLog, SymbolMap } from '../../domain/entities/Rule';
import { v4 as uuidv4 } from 'uuid';

export class GoogleSheetsRepository implements IRuleRepository {
  private sheets: any;
  private spreadsheetId: string;

  constructor(spreadsheetId: string, clientEmail: string, privateKey: string) {
    this.spreadsheetId = spreadsheetId;
    
    // Create JWT auth client
    const auth = new JWT({
      email: clientEmail,
      key: privateKey.replace(/\\n/g, '\n'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    // Initialize Google Sheets API
    this.sheets = google.sheets({ version: 'v4', auth });
  }

  async initialize(): Promise<void> {
    console.log('🔧 Initializing Google Sheets...');
    
    try {
      // Get spreadsheet info to check if it exists
      const spreadsheet = await this.sheets.spreadsheets.get({
        spreadsheetId: this.spreadsheetId,
      });
      
      console.log(`📊 Connected to spreadsheet: ${spreadsheet.data.properties?.title}`);
      
      // Check and create sheets if needed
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
      
      console.log('✅ Google Sheets initialization completed');
    } catch (error) {
      console.error('❌ Failed to initialize Google Sheets:', error);
      throw error;
    }
  }

  private async ensureSheetExists(sheetName: string, headers: string[]): Promise<void> {
    try {
      // Try to get the sheet
      const spreadsheet = await this.sheets.spreadsheets.get({
        spreadsheetId: this.spreadsheetId,
      });
      
      const sheet = spreadsheet.data.sheets?.find((s: any) => s.properties.title === sheetName);
      
      if (!sheet) {
        // Create the sheet
        console.log(`📝 Creating sheet: ${sheetName}`);
        await this.sheets.spreadsheets.batchUpdate({
          spreadsheetId: this.spreadsheetId,
          requestBody: {
            requests: [{
              addSheet: {
                properties: {
                  title: sheetName
                }
              }
            }]
          }
        });
      }
      
      // Check if headers exist
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: `${sheetName}!A1:Z1`,
      });
      
      if (!response.data.values || response.data.values.length === 0) {
        // Add headers
        console.log(`📋 Adding headers to sheet: ${sheetName}`);
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: this.spreadsheetId,
          range: `${sheetName}!A1`,
          valueInputOption: 'RAW',
          requestBody: {
            values: [headers]
          }
        });
      } else {
        console.log(`✅ Sheet "${sheetName}" already has headers`);
      }
    } catch (error) {
      console.error(`❌ Error ensuring sheet "${sheetName}" exists:`, error);
      throw error;
    }
  }

  async getAllRules(): Promise<Rule[]> {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: 'rules!A:Q',
      });
      
      if (!response.data.values || response.data.values.length <= 1) {
        return [];
      }

      const [headers, ...rows] = response.data.values;
      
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
    } catch (error) {
      console.error('Error getting all rules:', error);
      throw error;
    }
  }

  async getRuleById(id: string): Promise<Rule | null> {
    const rules = await this.getAllRules();
    return rules.find(rule => rule.id === id) || null;
  }

  async createRule(ruleData: Omit<Rule, 'id' | 'updatedAt'>): Promise<Rule> {
    try {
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

      await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: 'rules!A:Q',
        valueInputOption: 'RAW',
        requestBody: {
          values: [rowData]
        }
      });

      return rule;
    } catch (error) {
      console.error('Error creating rule:', error);
      throw error;
    }
  }

  async updateRule(id: string, updates: Partial<Rule>): Promise<Rule> {
    try {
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
      await this.sheets.spreadsheets.values.update({
        spreadsheetId: this.spreadsheetId,
        range: `rules!A${rowNumber}:Q${rowNumber}`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [rowData]
        }
      });
      
      return updatedRule;
    } catch (error) {
      console.error('Error updating rule:', error);
      throw error;
    }
  }

  async deleteRule(id: string): Promise<void> {
    try {
      // For simplicity, we'll mark the rule as disabled instead of deleting the row
      await this.updateRule(id, { enabled: false });
    } catch (error) {
      console.error('Error deleting rule:', error);
      throw error;
    }
  }

  async createAlertLog(logData: Omit<AlertLog, 'id'>): Promise<AlertLog> {
    try {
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

      await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: 'alerts_log!A:H',
        valueInputOption: 'RAW',
        requestBody: {
          values: [rowData]
        }
      });

      return log;
    } catch (error) {
      console.error('Error creating alert log:', error);
      throw error;
    }
  }

  async getRecentAlerts(symbol: string, triggerType: string, hours: number): Promise<AlertLog[]> {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: 'alerts_log!A:H',
      });
      
      if (!response.data.values || response.data.values.length <= 1) {
        return [];
      }

      const [headers, ...rows] = response.data.values;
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
    } catch (error) {
      console.error('Error getting recent alerts:', error);
      throw error;
    }
  }

  async getSymbolMap(input: string): Promise<SymbolMap | null> {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: 'symbols_map!A:D',
      });
      
      if (!response.data.values || response.data.values.length <= 1) {
        return null;
      }

      const [headers, ...rows] = response.data.values;
      const row = rows.find(r => r[0] === input);
      
      if (!row) return null;

      return {
        input: row[0] || '',
        normalized: row[1] || '',
        exchange: row[2] || '',
        currency: row[3] || ''
      };
    } catch (error) {
      console.error('Error getting symbol map:', error);
      throw error;
    }
  }

  async createSymbolMap(map: SymbolMap): Promise<SymbolMap> {
    try {
      const rowData = [
        map.input,
        map.normalized,
        map.exchange,
        map.currency
      ];

      await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: 'symbols_map!A:D',
        valueInputOption: 'RAW',
        requestBody: {
          values: [rowData]
        }
      });

      return map;
    } catch (error) {
      console.error('Error creating symbol map:', error);
      throw error;
    }
  }
}