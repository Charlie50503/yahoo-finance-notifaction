import { Rule, AlertLog, SymbolMap } from '../entities/Rule';

export interface IRuleRepository {
  // Rules CRUD
  getAllRules(): Promise<Rule[]>;
  getRuleById(id: string): Promise<Rule | null>;
  createRule(rule: Omit<Rule, 'id' | 'updatedAt'>): Promise<Rule>;
  updateRule(id: string, rule: Partial<Rule>): Promise<Rule>;
  deleteRule(id: string): Promise<void>;

  // Alert logs
  createAlertLog(log: Omit<AlertLog, 'id'>): Promise<AlertLog>;
  getRecentAlerts(symbol: string, triggerType: string, hours: number): Promise<AlertLog[]>;

  // Symbol mapping
  getSymbolMap(input: string): Promise<SymbolMap | null>;
  createSymbolMap(map: SymbolMap): Promise<SymbolMap>;
}