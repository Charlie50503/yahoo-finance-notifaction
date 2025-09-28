import { Request, Response } from 'express';
import { BacktestUseCase } from '../../application/usecases/BacktestUseCase';

export class BacktestController {
  constructor(private backtestUseCase: BacktestUseCase) {}

  async runBacktest(req: Request, res: Response): Promise<void> {
    try {
      const {
        symbol,
        weeks = 52,
        drawdownPct = 15,
        k = 9,
        d = 3
      } = req.query;

      if (!symbol) {
        res.status(400).json({ error: 'Symbol parameter is required' });
        return;
      }

      const result = await this.backtestUseCase.execute({
        symbol: symbol as string,
        weeks: parseInt(weeks as string),
        drawdownPct: parseFloat(drawdownPct as string),
        kPeriod: parseInt(k as string),
        dPeriod: parseInt(d as string)
      });

      res.json(result);
    } catch (error) {
      console.error('Backtest failed:', error);
      res.status(500).json({ error: 'Backtest failed' });
    }
  }
}