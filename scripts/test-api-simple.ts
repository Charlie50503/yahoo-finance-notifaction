// Use built-in fetch (Node.js 18+) or polyfill
const nodeFetch = require('node-fetch');
const fetchApi = globalThis.fetch || nodeFetch;

const BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
  console.log('🚀 Testing Stock Alert System API...\n');
  
  let passedTests = 0;
  let totalTests = 0;

  // Test 1: Health Check
  console.log('📋 Test 1: Health Check');
  totalTests++;
  try {
    const response = await fetchApi(`${BASE_URL}/healthz`);
    const data: any = await response.json();
    
    if (response.ok) {
      passedTests++;
      console.log('✅ Health check passed');
      console.log(`   Status: ${data.status}`);
      console.log(`   Service: ${data.service}`);
    } else {
      console.log('❌ Health check failed');
      console.log(`   HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.log('❌ Health check failed - connection error');
    console.log('💡 Make sure the server is running on port 3000');
    return;
  }

  // Test 2: Get All Rules
  console.log('\n📋 Test 2: Get All Rules');
  totalTests++;
  try {
    const response = await fetchApi(`${BASE_URL}/rules`);
    const data: any = await response.json();
    
    if (response.ok) {
      passedTests++;
      console.log('✅ Get all rules passed');
      console.log(`   Found ${Array.isArray(data) ? data.length : 0} rules`);
      if (Array.isArray(data) && data.length > 0) {
        console.log(`   First rule: ${data[0].symbol} (${data[0].market})`);
      }
    } else {
      console.log('❌ Get all rules failed');
      console.log(`   HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.log('❌ Get all rules failed');
    console.log(`   Error: ${error}`);
  }

  // Test 3: Create New Rule
  console.log('\n📋 Test 3: Create New Rule');
  totalTests++;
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

    const response = await fetchApi(`${BASE_URL}/rules`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newRule),
    });
    
    const data: any = await response.json();
    
    if (response.ok) {
      passedTests++;
      createdRuleId = data.id;
      console.log('✅ Create rule passed');
      console.log(`   Created rule ID: ${data.id}`);
      console.log(`   Symbol: ${data.symbol}`);
    } else {
      console.log('❌ Create rule failed');
      console.log(`   HTTP ${response.status}: ${response.statusText}`);
      console.log(`   Error: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    console.log('❌ Create rule failed');
    console.log(`   Error: ${error}`);
  }

  // Test 4: Update Rule (if we created one)
  if (createdRuleId) {
    console.log('\n📋 Test 4: Update Rule');
    totalTests++;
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
      
      const data: any = await response.json();
      
      if (response.ok) {
        passedTests++;
        console.log('✅ Update rule passed');
        console.log(`   Updated notes: ${data.notes}`);
        console.log(`   Updated kdThresholdK: ${data.kdThresholdK}`);
      } else {
        console.log('❌ Update rule failed');
        console.log(`   HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.log('❌ Update rule failed');
      console.log(`   Error: ${error}`);
    }

    // Test 5: Delete Rule
    console.log('\n📋 Test 5: Delete Rule');
    totalTests++;
    try {
      const response = await fetch(`${BASE_URL}/rules/${createdRuleId}`, {
        method: 'DELETE',
      });
      
      if (response.ok || response.status === 204) {
        passedTests++;
        console.log('✅ Delete rule passed');
      } else {
        console.log('❌ Delete rule failed');
        console.log(`   HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.log('❌ Delete rule failed');
      console.log(`   Error: ${error}`);
    }
  }

  // Test 6: Manual Scan
  console.log('\n📋 Test 6: Manual Scan');
  totalTests++;
  try {
    const response = await fetch(`${BASE_URL}/run/scan`, {
      method: 'POST',
    });
    
    const data: any = await response.json();
    
    if (response.ok) {
      passedTests++;
      console.log('✅ Manual scan passed');
      console.log(`   Total analyzed: ${data.totalAnalyzed}`);
      console.log(`   Alerts triggered: ${data.alertsTriggered}`);
      if (data.results && data.results.length > 0) {
        console.log(`   First result: ${data.results[0].symbol} - K: ${data.results[0].kdj?.k?.toFixed(2)}`);
      }
    } else {
      console.log('❌ Manual scan failed');
      console.log(`   HTTP ${response.status}: ${response.statusText}`);
      console.log(`   Error: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    console.log('❌ Manual scan failed');
    console.log(`   Error: ${error}`);
  }

  // Test 7: Backtest
  console.log('\n📋 Test 7: Backtest');
  totalTests++;
  try {
    const response = await fetch(`${BASE_URL}/backtest?symbol=QQQ&weeks=12&drawdownPct=15`);
    const data: any = await response.json();
    
    if (response.ok) {
      passedTests++;
      console.log('✅ Backtest passed');
      console.log(`   Symbol: ${data.symbol}`);
      console.log(`   Period: ${data.period}`);
      console.log(`   Combined signals: ${data.combinedSignals}`);
      console.log(`   Signal frequency: ${data.statistics?.signalFrequency}`);
    } else {
      console.log('❌ Backtest failed');
      console.log(`   HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.log('❌ Backtest failed');
    console.log(`   Error: ${error}`);
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 API Test Summary');
  console.log('='.repeat(50));
  
  console.log(`✅ Passed: ${passedTests}/${totalTests} tests`);
  console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests} tests`);
  
  if (passedTests === totalTests) {
    console.log('\n🎉 All API tests passed! Your system is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Check the details above.');
  }

  console.log('\n🔗 Useful URLs:');
  console.log(`📚 API Documentation: http://localhost:3000/docs`);
  console.log(`🏠 API Root: http://localhost:3000/`);
  console.log(`❤️  Health Check: http://localhost:3000/api/healthz`);
}

testAPI().catch(console.error);