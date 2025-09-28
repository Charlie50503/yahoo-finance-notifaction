export interface Rule {
  id: string;
  symbol: string;
  normalized: string;
  market: 'TW' | 'US';
  enabled: boolean;
  kdThresholdK: number;
  kdUseCross: boolean;
  drawdownPct: number;
  drawdownWindow: '52w' | 'All' | 'N';
  sentimentMode: 'NONE' | 'AND' | 'OR';
  fngEnabled: boolean;
  fngThreshold: number;
  vixEnabled: boolean;
  vixThreshold: number;
  cooldownHours: number;
  notes?: string;
  updatedAt: string;
}

export interface AlertLog {
  id: string;
  ts: string;
  symbol: string;
  triggerType: 'KD' | 'Drawdown' | 'FNG' | 'VIX' | 'Composite';
  values: {
    k?: number;
    d?: number;
    price?: number;
    drawdown?: number;
    fng?: number;
    vix?: number;
  };
  sentTo: string;
  status: 'SENT' | 'SKIPPED' | 'ERROR';
  error?: string;
}

export interface SymbolMap {
  input: string;
  normalized: string;
  exchange: string;
  currency: string;
}