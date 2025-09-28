import { IRuleRepository } from '../../domain/repositories/IRuleRepository';
import { IPriceProvider, ISentimentProvider } from '../../domain/services/IPriceProvider';
import { INotificationService } from '../../domain/services/INotificationService';
import { AnalysisResult } from '../../domain/entities/StockData';
import { Rule } from '../../domain/entities/Rule';
import { KDJCalculator } from '../services/KDJCalculator';

export class ScanUseCase {
  constructor(
    private ruleRepository: IRuleRepository,
    private priceProvider: IPriceProvider,
    private sentimentProvider: ISentimentProvider,
    private notificationService: INotificationService,
    private kdjCalculator: KDJCalculator
  ) {}

  async execute(): Promise<AnalysisResult[]> {
    const rules = await this.ruleRepository.getAllRules();
    const enabledRules = rules.filter(rule => rule.enabled);
    
    const results: AnalysisResult[] = [];
    const alertsToSend: any[] = [];

    for (const rule of enabledRules) {
      try {
        const result = await this.analyzeRule(rule);
        results.push(result);

        if (result.triggeredConditions.length > 0) {
          const shouldSend = await this.checkCooldown(rule, result.triggeredConditions);
          if (shouldSend) {
            alertsToSend.push({
              symbol: result.symbol,
              price: result.price,
              k: result.kdj.k,
              d: result.kdj.d,
              drawdown: result.drawdown,
              fng: result.sentiment.fng,
              vix: result.sentiment.vix,
              timestamp: new Date(),
              triggeredConditions: result.triggeredConditions
            });

            // Log the alert
            await this.ruleRepository.createAlertLog({
              ts: new Date().toISOString(),
              symbol: rule.symbol,
              triggerType: 'Composite',
              values: {
                k: result.kdj.k,
                d: result.kdj.d,
                price: result.price,
                drawdown: result.drawdown,
                fng: result.sentiment.fng,
                vix: result.sentiment.vix
              },
              sentTo: 'email',
              status: 'SENT'
            });
          }
        }
      } catch (error) {
        console.error(`Error analyzing ${rule.symbol}:`, error);
      }
    }

    // Send batch notifications
    if (alertsToSend.length > 0) {
      await this.notificationService.sendBatchAlert(alertsToSend);
    }

    return results;
  }

  private async analyzeRule(rule: Rule): Promise<AnalysisResult> {
    // Get price data
    const endDate = new Date();
    const startDate = new Date();
    startDate.setFullYear(endDate.getFullYear() - 1); // Get 1 year of data

    const prices = await this.priceProvider.getHistoricalPrices(
      rule.normalized,
      startDate,
      endDate,
      '1wk'
    );

    // Calculate KDJ
    const kdj = this.kdjCalculator.calculate(prices);
    const currentKDJ = kdj[kdj.length - 1];

    // Calculate drawdown
    const drawdown = this.calculateDrawdown(prices, rule.drawdownWindow);

    // Get sentiment data
    const sentiment = await this.getSentimentData(rule);

    // Check conditions
    const triggeredConditions = this.checkConditions(rule, currentKDJ, drawdown, sentiment);

    return {
      symbol: rule.symbol,
      price: prices[prices.length - 1].close,
      kdj: currentKDJ,
      drawdown,
      sentiment,
      triggeredConditions
    };
  }

  private calculateDrawdown(prices: any[], window: string): number {
    if (window === '52w') {
      const high52w = Math.max(...prices.map(p => p.high));
      const currentPrice = prices[prices.length - 1].close;
      return ((high52w - currentPrice) / high52w) * 100;
    }
    // Add other window calculations as needed
    return 0;
  }

  private async getSentimentData(rule: Rule) {
    const sentiment: any = { timestamp: new Date() };
    
    if (rule.fngEnabled) {
      try {
        sentiment.fng = await this.sentimentProvider.getFearGreedIndex();
      } catch (error) {
        console.error('Failed to get FNG data:', error);
      }
    }

    if (rule.vixEnabled) {
      try {
        sentiment.vix = await this.sentimentProvider.getVIX();
      } catch (error) {
        console.error('Failed to get VIX data:', error);
      }
    }

    return sentiment;
  }

  private checkConditions(rule: Rule, kdj: any, drawdown: number, sentiment: any): string[] {
    const triggered: string[] = [];

    // Check KD condition
    if (kdj.k <= rule.kdThresholdK) {
      triggered.push('KD');
    }

    // Check drawdown condition
    if (drawdown >= rule.drawdownPct) {
      triggered.push('Drawdown');
    }

    // Check sentiment conditions (OR logic)
    if (rule.sentimentMode === 'OR') {
      if (rule.fngEnabled && sentiment.fng && sentiment.fng < rule.fngThreshold) {
        triggered.push('FNG');
      }
      if (rule.vixEnabled && sentiment.vix && sentiment.vix > rule.vixThreshold) {
        triggered.push('VIX');
      }
    }

    return triggered;
  }

  private async checkCooldown(rule: Rule, triggeredConditions: string[]): Promise<boolean> {
    for (const condition of triggeredConditions) {
      const recentAlerts = await this.ruleRepository.getRecentAlerts(
        rule.symbol,
        condition,
        rule.cooldownHours
      );
      if (recentAlerts.length > 0) {
        return false;
      }
    }
    return true;
  }
}