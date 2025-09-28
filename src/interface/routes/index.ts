import { Router } from 'express';
import { RuleController } from '../controllers/RuleController';
import { ScanController } from '../controllers/ScanController';
import { BacktestController } from '../controllers/BacktestController';

export function createRoutes(
  ruleController: RuleController,
  scanController: ScanController,
  backtestController: BacktestController
): Router {
  const router = Router();

  // Health check
  router.get('/healthz', scanController.getHealthCheck.bind(scanController));

  // Rules CRUD
  router.get('/rules', ruleController.getAllRules.bind(ruleController));
  router.get('/rules/:id', ruleController.getRuleById.bind(ruleController));
  router.post('/rules', ruleController.createRule.bind(ruleController));
  router.put('/rules/:id', ruleController.updateRule.bind(ruleController));
  router.delete('/rules/:id', ruleController.deleteRule.bind(ruleController));

  // Scan operations
  router.post('/run/scan', scanController.runScan.bind(scanController));

  // Backtest
  router.get('/backtest', backtestController.runBacktest.bind(backtestController));

  return router;
}