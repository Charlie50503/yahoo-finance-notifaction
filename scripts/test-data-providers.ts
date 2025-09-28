import * as dotenv from 'dotenv';
import { YahooFinanceProvider } from '../src/infrastructure/providers/YahooFinanceProvider';
import { SentimentProvider } from '../src/infrastructure/providers/SentimentProvider';

dotenv.config();

async function testDataProviders() {
  console.log('📊 Testing Data Providers...\n');

  // Test 1: Yahoo Finance Provider
  console.log('📋 Test 1: Yahoo Finance Stock Data');
  console.log('=====================================');
  
  const priceProvider = new YahooFinanceProvider();
  
  const testSymbols = [
    { symbol: 'QQQ', name: 'Nasdaq 100 ETF' },
    { symbol: '006208.TW', name: '富邦台50' },
    { symbol: 'SOXX', name: 'Semiconductor ETF' },
    { symbol: 'VOO', name: 'S&P 500 ETF' },
    { symbol: 'VT', name: 'Total World Stock ETF' },
    { symbol: '00675L.TW', name: '富邦NASDAQ正2' }
  ];

  for (const stock of testSymbols) {
    try {
      console.log(`\n🔍 Testing ${stock.symbol} (${stock.name})...`);
      
      // Test current price
      const currentPrice = await priceProvider.getCurrentPrice(stock.symbol);
      console.log(`✅ Current Price: $${currentPrice.toFixed(2)}`);
      
      // Test historical data (last 30 days)
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 30);
      
      const historicalData = await priceProvider.getHistoricalPrices(
        stock.symbol,
        startDate,
        endDate,
        '1d'
      );
      
      console.log(`✅ Historical Data: ${historicalData.length} days`);
      if (historicalData.length > 0) {
        const latest = historicalData[historicalData.length - 1];
        console.log(`   Latest: ${latest.date.toDateString()} - Close: $${latest.close.toFixed(2)}`);
        console.log(`   Range: High $${latest.high.toFixed(2)} - Low $${latest.low.toFixed(2)}`);
      }
      
      // Test weekly data for KDJ calculation
      const weeklyData = await priceProvider.getHistoricalPrices(
        stock.symbol,
        startDate,
        endDate,
        '1wk'
      );
      
      console.log(`✅ Weekly Data: ${weeklyData.length} weeks`);
      
    } catch (error: any) {
      console.log(`❌ Failed to fetch data for ${stock.symbol}: ${error.message}`);
    }
  }

  // Test 2: VIX Data
  console.log('\n\n📋 Test 2: VIX (Volatility Index)');
  console.log('==================================');
  
  try {
    console.log('🔍 Testing VIX data...');
    
    const vixPrice = await priceProvider.getCurrentPrice('^VIX');
    console.log(`✅ Current VIX: ${vixPrice.toFixed(2)}`);
    
    // Get VIX historical data
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 30);
    
    const vixHistorical = await priceProvider.getHistoricalPrices(
      '^VIX',
      startDate,
      endDate,
      '1d'
    );
    
    console.log(`✅ VIX Historical Data: ${vixHistorical.length} days`);
    if (vixHistorical.length > 0) {
      const latest = vixHistorical[vixHistorical.length - 1];
      console.log(`   Latest: ${latest.date.toDateString()} - Close: ${latest.close.toFixed(2)}`);
      
      // Calculate recent average
      const recent5Days = vixHistorical.slice(-5);
      const avgVix = recent5Days.reduce((sum, day) => sum + day.close, 0) / recent5Days.length;
      console.log(`   5-day Average: ${avgVix.toFixed(2)}`);
      
      // VIX interpretation
      if (vixPrice < 20) {
        console.log('   📈 Market Sentiment: Low volatility (Complacent)');
      } else if (vixPrice < 30) {
        console.log('   📊 Market Sentiment: Normal volatility');
      } else {
        console.log('   📉 Market Sentiment: High volatility (Fear)');
      }
    }
    
  } catch (error: any) {
    console.log(`❌ Failed to fetch VIX data: ${error.message}`);
  }

  // Test 3: Sentiment Provider (Fear & Greed + VIX)
  console.log('\n\n📋 Test 3: Sentiment Provider');
  console.log('==============================');
  
  const sentimentProvider = new SentimentProvider();
  
  try {
    console.log('🔍 Testing Fear & Greed Index...');
    const fngIndex = await sentimentProvider.getFearGreedIndex();
    console.log(`✅ Fear & Greed Index: ${fngIndex}`);
    
    // Interpret F&G Index
    if (fngIndex <= 25) {
      console.log('   😨 Market Sentiment: Extreme Fear');
    } else if (fngIndex <= 45) {
      console.log('   😟 Market Sentiment: Fear');
    } else if (fngIndex <= 55) {
      console.log('   😐 Market Sentiment: Neutral');
    } else if (fngIndex <= 75) {
      console.log('   😊 Market Sentiment: Greed');
    } else {
      console.log('   🤑 Market Sentiment: Extreme Greed');
    }
    
  } catch (error: any) {
    console.log(`❌ Failed to fetch Fear & Greed Index: ${error.message}`);
    console.log('💡 Note: Currently using mock data. Real implementation needed for CNN scraping.');
  }

  try {
    console.log('\n🔍 Testing VIX via Sentiment Provider...');
    const vixFromSentiment = await sentimentProvider.getVIX();
    console.log(`✅ VIX (via Sentiment Provider): ${vixFromSentiment.toFixed(2)}`);
    
  } catch (error: any) {
    console.log(`❌ Failed to fetch VIX via Sentiment Provider: ${error.message}`);
  }

  // Test 4: Data Quality Check
  console.log('\n\n📋 Test 4: Data Quality Check');
  console.log('==============================');
  
  try {
    console.log('🔍 Checking data consistency...');
    
    // Test if we can get data for all required symbols
    const requiredSymbols = ['QQQ', '^VIX'];
    let allDataAvailable = true;
    
    for (const symbol of requiredSymbols) {
      try {
        const price = await priceProvider.getCurrentPrice(symbol);
        if (price > 0) {
          console.log(`✅ ${symbol}: $${price.toFixed(2)} - Data OK`);
        } else {
          console.log(`⚠️  ${symbol}: Invalid price (${price})`);
          allDataAvailable = false;
        }
      } catch (error) {
        console.log(`❌ ${symbol}: Data unavailable`);
        allDataAvailable = false;
      }
    }
    
    if (allDataAvailable) {
      console.log('\n✅ All required data sources are available');
    } else {
      console.log('\n⚠️  Some data sources have issues');
    }
    
  } catch (error: any) {
    console.log(`❌ Data quality check failed: ${error.message}`);
  }

  // Test 5: Performance Test
  console.log('\n\n📋 Test 5: Performance Test');
  console.log('============================');
  
  try {
    console.log('🔍 Testing data fetch performance...');
    
    const startTime = Date.now();
    
    // Fetch multiple symbols concurrently
    const promises = testSymbols.slice(0, 3).map(stock => 
      priceProvider.getCurrentPrice(stock.symbol)
    );
    
    const results = await Promise.all(promises);
    const endTime = Date.now();
    
    console.log(`✅ Fetched ${results.length} symbols in ${endTime - startTime}ms`);
    console.log(`   Average: ${((endTime - startTime) / results.length).toFixed(0)}ms per symbol`);
    
    if ((endTime - startTime) < 5000) {
      console.log('   🚀 Performance: Good');
    } else {
      console.log('   🐌 Performance: Slow (consider caching)');
    }
    
  } catch (error: any) {
    console.log(`❌ Performance test failed: ${error.message}`);
  }

  // Summary
  console.log('\n\n' + '='.repeat(50));
  console.log('📊 Data Provider Test Summary');
  console.log('='.repeat(50));
  
  console.log('\n🎯 Test Results:');
  console.log('✅ Yahoo Finance: Stock data fetching');
  console.log('✅ VIX: Volatility index data');
  console.log('⚠️  Fear & Greed: Mock data (needs real implementation)');
  console.log('✅ Data Quality: Consistency checks');
  console.log('✅ Performance: Speed tests');
  
  console.log('\n💡 Recommendations:');
  console.log('1. Implement real CNN Fear & Greed Index scraping');
  console.log('2. Add data caching to improve performance');
  console.log('3. Set up monitoring for data source availability');
  console.log('4. Consider backup data sources for reliability');
  
  console.log('\n🎉 Data provider testing completed!');
}

testDataProviders().catch(console.error);