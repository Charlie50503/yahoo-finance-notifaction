import * as dotenv from 'dotenv';
import { setupDependencies } from '../src/infrastructure/config/dependencies';

dotenv.config();

async function testNotificationIntegration() {
  console.log('🔔 Testing Notification Integration...\n');

  try {
    const { ruleRepository, scanUseCase } = await setupDependencies();

    // Create a test rule with very high thresholds to trigger alerts
    console.log('📝 Creating test rule with high thresholds...');
    const testRule = await ruleRepository.createRule({
      symbol: 'TEST_ALERT',
      normalized: 'QQQ', // Use QQQ data but with different symbol name
      market: 'US',
      enabled: true,
      kdThresholdK: 90, // Very high threshold to trigger alert
      kdUseCross: false,
      drawdownPct: 1, // Very low threshold to trigger alert
      drawdownWindow: '52w',
      sentimentMode: 'OR',
      fngEnabled: true,
      fngThreshold: 60, // High threshold to trigger alert
      vixEnabled: true,
      vixThreshold: 15, // Low threshold to trigger alert
      cooldownHours: 0, // No cooldown for testing
      notes: 'Test rule for notification integration'
    });

    console.log(`✅ Test rule created: ${testRule.id}`);

    // Run scan to trigger notifications
    console.log('\n🔍 Running scan to trigger notifications...');
    const results = await scanUseCase.execute();

    console.log(`📊 Scan completed:`);
    console.log(`   Total analyzed: ${results.length}`);
    
    const alertsTriggered = results.filter(r => r.triggeredConditions.length > 0);
    console.log(`   Alerts triggered: ${alertsTriggered.length}`);

    if (alertsTriggered.length > 0) {
      console.log('\n🚨 Triggered alerts:');
      alertsTriggered.forEach(alert => {
        console.log(`   ${alert.symbol}:`);
        console.log(`     Price: $${alert.price.toFixed(2)}`);
        console.log(`     K: ${alert.kdj.k.toFixed(2)}`);
        console.log(`     D: ${alert.kdj.d.toFixed(2)}`);
        console.log(`     Drawdown: ${alert.drawdown.toFixed(2)}%`);
        console.log(`     Conditions: ${alert.triggeredConditions.join(', ')}`);
      });
      
      console.log('\n📧 Email notifications should have been sent!');
      console.log('💡 Please check your email inbox for the alert notifications.');
    } else {
      console.log('\n⚠️  No alerts were triggered. This could be because:');
      console.log('   1. Current market conditions don\'t meet the criteria');
      console.log('   2. The test thresholds need adjustment');
      console.log('   3. There might be an issue with the trigger logic');
    }

    // Clean up: Delete the test rule
    console.log('\n🗑️  Cleaning up test rule...');
    await ruleRepository.deleteRule(testRule.id);
    console.log('✅ Test rule deleted');

    console.log('\n🎉 Notification integration test completed!');

  } catch (error) {
    console.error('\n❌ Notification integration test failed:', error);
  }
}

testNotificationIntegration();