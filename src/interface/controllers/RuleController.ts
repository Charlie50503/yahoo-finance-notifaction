import { Request, Response } from 'express';
import { IRuleRepository } from '../../domain/repositories/IRuleRepository';
import { Rule } from '../../domain/entities/Rule';

export class RuleController {
  constructor(private ruleRepository: IRuleRepository) {}

  async getAllRules(req: Request, res: Response): Promise<void> {
    try {
      const rules = await this.ruleRepository.getAllRules();
      res.json(rules);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch rules' });
    }
  }

  async getRuleById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const rule = await this.ruleRepository.getRuleById(id);
      
      if (!rule) {
        res.status(404).json({ error: 'Rule not found' });
        return;
      }
      
      res.json(rule);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch rule' });
    }
  }

  async createRule(req: Request, res: Response): Promise<void> {
    try {
      const ruleData = req.body;
      
      // Validate required fields
      if (!ruleData.symbol || !ruleData.normalized || !ruleData.market) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      // Set defaults
      const rule: Omit<Rule, 'id' | 'updatedAt'> = {
        symbol: ruleData.symbol,
        normalized: ruleData.normalized,
        market: ruleData.market,
        enabled: ruleData.enabled ?? true,
        kdThresholdK: ruleData.kdThresholdK ?? 25,
        kdUseCross: ruleData.kdUseCross ?? false,
        drawdownPct: ruleData.drawdownPct ?? 15,
        drawdownWindow: ruleData.drawdownWindow ?? '52w',
        sentimentMode: ruleData.sentimentMode ?? 'OR',
        fngEnabled: ruleData.fngEnabled ?? true,
        fngThreshold: ruleData.fngThreshold ?? 40,
        vixEnabled: ruleData.vixEnabled ?? true,
        vixThreshold: ruleData.vixThreshold ?? 30,
        cooldownHours: ruleData.cooldownHours ?? 24,
        notes: ruleData.notes
      };

      const createdRule = await this.ruleRepository.createRule(rule);
      res.status(201).json(createdRule);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create rule' });
    }
  }

  async updateRule(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedRule = await this.ruleRepository.updateRule(id, updates);
      res.json(updatedRule);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update rule' });
    }
  }

  async deleteRule(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.ruleRepository.deleteRule(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete rule' });
    }
  }
}