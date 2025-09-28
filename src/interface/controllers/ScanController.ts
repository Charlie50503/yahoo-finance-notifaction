import { Request, Response } from 'express';
import { ScanUseCase } from '../../application/usecases/ScanUseCase';

export class ScanController {
  constructor(private scanUseCase: ScanUseCase) {}

  async runScan(req: Request, res: Response): Promise<void> {
    try {
      console.log('Starting manual scan...');
      const results = await this.scanUseCase.execute();
      
      const summary = {
        totalAnalyzed: results.length,
        alertsTriggered: results.filter(r => r.triggeredConditions.length > 0).length,
        results: results.map(r => ({
          symbol: r.symbol,
          price: r.price,
          kdj: r.kdj,
          drawdown: r.drawdown,
          triggeredConditions: r.triggeredConditions
        }))
      };

      res.json(summary);
    } catch (error) {
      console.error('Scan failed:', error);
      res.status(500).json({ error: 'Scan failed' });
    }
  }

  async getHealthCheck(req: Request, res: Response): Promise<void> {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'Stock Alert System'
    });
  }
}