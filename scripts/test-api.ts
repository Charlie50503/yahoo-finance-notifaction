const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000/api';

interface TestResult {
  name: string;
  success: boolean;
  message: string;
  data?: any;
}

async function testAPI() {
  console.log('🚀 Testing Stock Alert System API...\n');
  
  const results: TestResult[] = [];

  // Test 1: Health Check
  console.log('📋 Test 1: Health Check');
  try {
    const response = await fetch(`${BASE_URL}/healthz`);
    const data: any = await response.json();
    
    if (response.ok) {
      results.push({
        name: 'Health Check',
        success: true,
        message: 'API is healthy',
        data
      });
      console.log('✅ Health check passed');
      console.log(`   Status: ${data.status}`);
      console.log(`   Service: ${data.service}`);
    } else {
      results.push({
        name: 'Health Check',
        success: false,
        message: `HTTP ${response.status}: ${response.statusText}`
      });
      console.log('❌ Health check failed');
    }
  } catch (error) {
    results.push({
      name: 'Health Check',
      success: false,
      message: `Connection error: ${error}`
    });
    console.log('❌ Health check failed - connection error');
    console.log('💡 Make sure the server is running on port 3000');
    return;
  }

  console.log('\n📋 Test 2: Get All Rules');
  try {
    const response = await fetch(`${BASE_URL}/rules`);
    const data: any = await response.json();
    
    if (response.ok) {
      results.push({
        name: 'Get All Rules',
        success: true,
        message: `Found ${Array.isArray(data) ? data.length : 0} rules`,
        data
      });
      console.log('✅ Get all rules passed');
      console.log(`   Found ${Array.isArray(data) ? data.length : 0} rules`);
      if (Array.isArray(data) && data.length > 0) {
        console.log(`   First rule: ${data[0].symbol} (${data[0].market})`);
      }
    } else {
      results.push({
        name: 'Get All Rules',
        success: false,
        message: `HTTP ${response.status}: ${response.statusText}`
      });
      console.log('❌ Get all rules failed');
    }
  } catch (error) {
    results.push({
      name: 'Get All Rules',
      success: false,
      message: `Error: ${error}`
    });
    console.log('❌ Get all rules failed');
  }

  console.log('\n📋 Test 3: Create New Rule');
  let createdRuleId: string | null = null;
  try {
    const newRule = {
      symbol: 'TEST',
      normalized: 'TEST',
      market: 'US',
      enabled: true,
      kdThresholdK: 25,
      kdUseCross: false,
      drawdownPct: 15,
      drawdownWindow: '52w',
      sentimentMode: 'OR',
      fngEnabled: true,
      fngThreshold: 40,
      vixEnabled: true,
      vixThreshold: 30,
      cooldownHours: 24,
      notes: 'API Test Rule'
    };

    const response = await fetch(`${BASE_URL}/rules`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newRule),
    });
    
    const data = await response.json();
    
    if (response.ok) {
      createdRuleId = data.id;
      results.push({
        name: 'Create New Rule',
        success: true,
        message: `Rule created with ID: ${data.id}`,
        data
      });
      console.log('✅ Create rule passed');
      console.log(`   Created rule ID: ${data.id}`);
      console.log(`   Symbol: ${data.symbol}`);
    } else {
      results.push({
        name: 'Create New Rule',
        success: false,
        message: `HTTP ${response.status}: ${response.statusText}`,
        data
      });
      console.log('❌ Create rule failed');
      console.log(`   Error: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    results.push({
      name: 'Create New Rule',
      success: false,
      message: `Error: ${error}`
    });
    console.log('❌ Create rule failed');
  }

  // Test 4: Get Rule by ID
  if (createdRuleId) {
    console.log('\n📋 Test 4: Get Rule by ID');
    try {
      const response = await fetch(`${BASE_URL}/rules/${createdRuleId}`);
      const data = await response.json();
      
      if (response.ok) {
        results.push({
          name: 'Get Rule by ID',
          success: true,
          message: `Retrieved rule: ${data.symbol}`,
          data
        });
        console.log('✅ Get rule by ID passed');
        console.log(`   Rule: ${data.symbol} (${data.market})`);
        console.log(`   Enabled: ${data.enabled}`);
      } else {
        results.push({
          name: 'Get Rule by ID',
          success: false,
          message: `HTTP ${response.status}: ${response.statusText}`
        });
        console.log('❌ Get rule by ID failed');
      }
    } catch (error) {
      results.push({
        name: 'Get Rule by ID',
        success: false,
        message: `Error: ${error}`
      });
      console.log('❌ Get rule by ID failed');
    }

    // Test 5: Update Rule
    console.log('\n📋 Test 5: Update Rule');
    try {
      const updateData = {
        notes: 'Updated by API test',
        kdThresholdK: 20
      };

      const response = await fetch(`${BASE_URL}/rules/${createdRuleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        results.push({
          name: 'Update Rule',
          success: true,
          message: `Rule updated successfully`,
          data
        });
        console.log('✅ Update rule passed');
        console.log(`   Updated notes: ${data.notes}`);
        console.log(`   Updated kdThresholdK: ${data.kdThresholdK}`);
      } else {
        results.push({
          name: 'Update Rule',
          success: false,
          message: `HTTP ${response.status}: ${response.statusText}`
        });
        console.log('❌ Update rule failed');
      }
    } catch (error) {
      results.push({
        name: 'Update Rule',
        success: false,
        message: `Error: ${error}`
      });
      console.log('❌ Update rule failed');
    }

    // Test 6: Delete Rule
    console.log('\n📋 Test 6: Delete Rule');
    try {
      const response = await fetch(`${BASE_URL}/rules/${createdRuleId}`, {
        method: 'DELETE',
      });
      
      if (response.ok || response.status === 204) {
        results.push({
          name: 'Delete Rule',
          success: true,
          message: 'Rule deleted successfully'
        });
        console.log('✅ Delete rule passed');
      } else {
        results.push({
          name: 'Delete Rule',
          success: false,
          message: `HTTP ${response.status}: ${response.statusText}`
        });
        console.log('❌ Delete rule failed');
      }
    } catch (error) {
      results.push({
        name: 'Delete Rule',
        success: false,
        message: `Error: ${error}`
      });
      console.log('❌ Delete rule failed');
    }
  }

  // Test 7: Manual Scan
  console.log('\n📋 Test 7: Manual Scan');
  try {
    const response = await fetch(`${BASE_URL}/run/scan`, {
      method: 'POST',
    });
    
    const data = await response.json();
    
    if (response.ok) {
      results.push({
        name: 'Manual Scan',
        success: true,
        message: `Scan completed: ${data.totalAnalyzed} analyzed, ${data.alertsTriggered} alerts`,
        data
      });
      console.log('✅ Manual scan passed');
      console.log(`   Total analyzed: ${data.totalAnalyzed}`);
      console.log(`   Alerts triggered: ${data.alertsTriggered}`);
      if (data.results && data.results.length > 0) {
        console.log(`   First result: ${data.results[0].symbol} - K: ${data.results[0].kdj?.k?.toFixed(2)}`);
      }
    } else {
      results.push({
        name: 'Manual Scan',
        success: false,
        message: `HTTP ${response.status}: ${response.statusText}`,
        data
      });
      console.log('❌ Manual scan failed');
      console.log(`   Error: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    results.push({
      name: 'Manual Scan',
      success: false,
      message: `Error: ${error}`
    });
    console.log('❌ Manual scan failed');
  }

  // Test 8: Backtest
  console.log('\n📋 Test 8: Backtest');
  try {
    const response = await fetch(`${BASE_URL}/backtest?symbol=QQQ&weeks=12&drawdownPct=15`);
    const data = await response.json();
    
    if (response.ok) {
      results.push({
        name: 'Backtest',
        success: true,
        message: `Backtest completed for ${data.symbol}`,
        data
      });
      console.log('✅ Backtest passed');
      console.log(`   Symbol: ${data.symbol}`);
      console.log(`   Period: ${data.period}`);
      console.log(`   Combined signals: ${data.combinedSignals}`);
      console.log(`   Signal frequency: ${data.statistics?.signalFrequency}`);
    } else {
      results.push({
        name: 'Backtest',
        success: false,
        message: `HTTP ${response.status}: ${response.statusText}`
      });
      console.log('❌ Backtest failed');
    }
  } catch (error) {
    results.push({
      name: 'Backtest',
      success: false,
      message: `Error: ${error}`
    });
    console.log('❌ Backtest failed');
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 API Test Summary');
  console.log('='.repeat(50));
  
  const passed = results.filter(r => r.success).length;
  const total = results.length;
  
  console.log(`✅ Passed: ${passed}/${total} tests`);
  console.log(`❌ Failed: ${total - passed}/${total} tests`);
  
  if (passed === total) {
    console.log('\n🎉 All API tests passed! Your system is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Check the details above.');
  }

  console.log('\n📋 Test Details:');
  results.forEach((result, index) => {
    const status = result.success ? '✅' : '❌';
    console.log(`${index + 1}. ${status} ${result.name}: ${result.message}`);
  });

  console.log('\n🔗 Useful URLs:');
  console.log(`📚 API Documentation: http://localhost:3000/docs`);
  console.log(`🏠 API Root: http://localhost:3000/`);
  console.log(`❤️  Health Check: http://localhost:3000/api/healthz`);
}

// Add node-fetch types
declare module 'node-fetch' {
  const fetch: any;
  export default fetch;
}

testAPI().catch(console.error);