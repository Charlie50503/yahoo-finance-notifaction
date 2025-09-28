import * as dotenv from 'dotenv';
import { createApp } from './app';
import { setupDependencies } from './infrastructure/config/dependencies';
import { CronScheduler } from './infrastructure/scheduler/CronScheduler';

// Load environment variables
dotenv.config();

async function main() {
  try {
    console.log('🚀 Starting Stock Alert System...');

    // Create Express app
    const app = await createApp();
    const port = Number(process.env.PORT) || 3000; // 修正：轉換為數字型別
    const host = '0.0.0.0'; // 新增：明確指定監聽地址

    // Setup scheduler
    const { scanUseCase } = await setupDependencies();
    const scheduler = new CronScheduler(scanUseCase);
    
    // Start scheduler
    scheduler.start();

    // Start server
    app.listen(port, host, () => {
      console.log(`✅ Server running on port ${port}`);
      console.log(`📚 API Documentation: http://localhost:${port}/docs`);
      console.log(`🔍 Health Check: http://localhost:${port}/api/healthz`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('Received SIGTERM, shutting down gracefully...');
      scheduler.stop();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      console.log('Received SIGINT, shutting down gracefully...');
      scheduler.stop();
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Failed to start application:', error);
    process.exit(1);
  }
}

// Initialize default rules if needed
async function initializeDefaultRules() {
  try {
    const { ruleRepository } = await setupDependencies();
    const existingRules = await ruleRepository.getAllRules();
    
    if (existingRules.length === 0) {
      console.log('📝 Initializing default rules...');
      
      const defaultRules = [
        {
          symbol: '006208',
          normalized: '006208.TW',
          market: 'TW' as const,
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
          notes: '富邦台50'
        },
        {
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
          notes: 'Nasdaq 100 ETF'
        },
        {
          symbol: 'SOXX',
          normalized: 'SOXX',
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
          notes: 'Semiconductor ETF'
        },
        {
          symbol: 'VOO',
          normalized: 'VOO',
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
          notes: 'S&P 500 ETF'
        },
        {
          symbol: 'VT',
          normalized: 'VT',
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
          notes: 'Total World Stock ETF'
        },
        {
          symbol: '00675L',
          normalized: '00675L.TW',
          market: 'TW' as const,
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
          notes: '富邦NASDAQ正2'
        }
      ];

      for (const rule of defaultRules) {
        await ruleRepository.createRule(rule);
      }
      
      console.log(`✅ Created ${defaultRules.length} default rules`);
    }
  } catch (error) {
    console.error('Failed to initialize default rules:', error);
  }
}

// Run initialization and start app
initializeDefaultRules().then(() => {
  main();
});