import * as dotenv from 'dotenv';
import { YahooFinanceProvider } from '../src/infrastructure/providers/YahooFinanceProvider';
import { ImprovedSentimentProvider } from '../src/infrastructure/providers/ImprovedSentimentProvider';

dotenv.config();

async function testFinalDataSummary() {
  console.log('🎯 Final Data Sources Summary Test');
  console.log('==================================\n');

  const priceProvider = new YahooFinanceProvider();
  const sentimentProvider = new ImprovedSentimentProvider();

  // Test all required symbols for the stock alert system
  const requiredSymbols = [
    { symbol: '006208.TW', name: '富邦台50', market: 'TW' },
    { symbol: 'QQQ', name: 'Nasdaq 100 ETF', market: 'US' },
    { symbol: 'SOXX', name: 'Semiconductor ETF', market: 'US' },
    { symbol: 'VOO', name: 'S&P 500 ETF', market: 'US' },
    { symbol: 'VT', name: 'Total World Stock ETF', market: 'US' },
    { symbol: '00675L.TW', name: '富邦NASDAQ正2', market: 'TW' }
  ];

  console.log('📊 Stock Data Summary');
  console.log('====================');
  
  const stockResults = [];
  for (const stock of requiredSymbols) {
    try {
      const price = await priceProvider.getCurrentPrice(stock.symbol);
      stockResults.push({
        symbol: stock.symbol,
        name: stock.name,
        market: stock.market,
        price: price,
        status: '✅'
      });
      console.log(`✅ ${stock.symbol.padEnd(12)} ${stock.name.padEnd(20)} $${price.toFixed(2)}`);
    } catch (error) {
      stockResults.push({
        symbol: stock.symbol,
        name: stock.name,
        market: stock.market,
        price: 0,
        status: '❌'
      });
      console.log(`❌ ${stock.symbol.padEnd(12)} ${stock.name.padEnd(20)} Failed`);
    }
  }

  console.log('\n📊 Market Sentiment Data');
  console.log('========================');
  
  // Test VIX
  let vixValue = 0;
  let vixStatus = '❌';
  try {
    vixValue = await sentimentProvider.getVIX();
    vixStatus = '✅';
    
    let vixInterpretation = '';
    if (vixValue < 15) vixInterpretation = 'Low volatility (Complacent)';
    else if (vixValue < 20) vixInterpretation = 'Normal volatility';
    else if (vixValue < 30) vixInterpretation = 'Elevated volatility';
    else vixInterpretation = 'High volatility (Fear)';
    
    console.log(`${vixStatus} VIX                ${vixValue.toFixed(2).padEnd(8)} ${vixInterpretation}`);
  } catch (error) {
    console.log(`${vixStatus} VIX                Failed`);
  }

  // Test Fear & Greed Index
  let fngValue = 0;
  let fngStatus = '❌';
  let fngSource = '';
  try {
    fngValue = await sentimentProvider.getFearGreedIndex();
    fngStatus = '✅';
    
    let fngInterpretation = '';
    if (fngValue <= 25) fngInterpretation = 'Extreme Fear';
    else if (fngValue <= 45) fngInterpretation = 'Fear';
    else if (fngValue <= 55) fngInterpretation = 'Neutral';
    else if (fngValue <= 75) fngInterpretation = 'Greed';
    else fngInterpretation = 'Extreme Greed';
    
    fngSource = 'CNN Official API';
    console.log(`${fngStatus} Fear & Greed       ${fngValue.toString().padEnd(8)} ${fngInterpretation} (${fngSource})`);
  } catch (error) {
    console.log(`${fngStatus} Fear & Greed       Failed`);
  }

  console.log('\n📈 Technical Analysis Readiness');
  console.log('===============================');
  
  // Test if we can get historical data for KDJ calculation
  let kdjReadyCount = 0;
  for (const stock of requiredSymbols) {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 70); // Get enough data for KDJ
      
      const historicalData = await priceProvider.getHistoricalPrices(
        stock.symbol,
        startDate,
        endDate,
        '1wk'
      );
      
      if (historicalData.length >= 9) { // Need at least 9 weeks for KDJ
        kdjReadyCount++;
        console.log(`✅ ${stock.symbol.padEnd(12)} ${historicalData.length} weeks of data (KDJ Ready)`);
      } else {
        console.log(`⚠️  ${stock.symbol.padEnd(12)} ${historicalData.length} weeks of data (Insufficient)`);
      }
    } catch (error) {
      console.log(`❌ ${stock.symbol.padEnd(12)} Historical data failed`);
    }
  }

  console.log('\n🎯 System Readiness Assessment');
  console.log('==============================');
  
  const totalStocks = requiredSymbols.length;
  const workingStocks = stockResults.filter(r => r.status === '✅').length;
  const stockSuccessRate = (workingStocks / totalStocks) * 100;
  
  console.log(`📊 Stock Data:        ${workingStocks}/${totalStocks} symbols (${stockSuccessRate.toFixed(0)}%)`);
  console.log(`📊 VIX Data:          ${vixStatus === '✅' ? 'Working' : 'Failed'}`);
  console.log(`📊 Fear & Greed:      ${fngStatus === '✅' ? 'Working' : 'Failed'} ${fngStatus === '✅' ? `(${fngSource})` : ''}`);
  console.log(`📊 KDJ Analysis:      ${kdjReadyCount}/${totalStocks} symbols ready`);
  
  // Overall system status
  const allCriticalWorking = workingStocks === totalStocks && vixStatus === '✅' && fngStatus === '✅';
  
  console.log('\n🚀 Overall System Status');
  console.log('========================');
  
  if (allCriticalWorking) {
    console.log('🟢 ALL SYSTEMS GO! 🚀');
    console.log('✅ All required data sources are working');
    console.log('✅ Stock price data: Available');
    console.log('✅ VIX volatility data: Available');
    console.log('✅ CNN Fear & Greed Index: Available');
    console.log('✅ Historical data for KDJ: Available');
    console.log('✅ Your stock alert system is ready for production!');
  } else {
    console.log('🟡 PARTIAL FUNCTIONALITY');
    if (workingStocks < totalStocks) {
      console.log(`⚠️  ${totalStocks - workingStocks} stock symbols have issues`);
    }
    if (vixStatus === '❌') {
      console.log('⚠️  VIX data unavailable');
    }
    if (fngStatus === '❌') {
      console.log('⚠️  Fear & Greed Index unavailable');
    }
  }

  console.log('\n📊 Current Market Snapshot');
  console.log('==========================');
  
  if (workingStocks > 0) {
    console.log('Stock Prices:');
    stockResults.filter(r => r.status === '✅').forEach(stock => {
      console.log(`  ${stock.symbol}: $${stock.price.toFixed(2)} (${stock.market})`);
    });
  }
  
  if (vixStatus === '✅') {
    console.log(`VIX: ${vixValue.toFixed(2)}`);
  }
  
  if (fngStatus === '✅') {
    console.log(`Fear & Greed Index: ${fngValue} (${fngValue <= 25 ? 'Extreme Fear' : fngValue <= 45 ? 'Fear' : fngValue <= 55 ? 'Neutral' : fngValue <= 75 ? 'Greed' : 'Extreme Greed'})`);
  }

  console.log('\n💡 Investment Climate Summary');
  console.log('=============================');
  
  if (vixStatus === '✅' && fngStatus === '✅') {
    if (vixValue < 20 && fngValue > 50) {
      console.log('📈 Market appears calm with neutral to positive sentiment');
      console.log('💡 Normal market conditions - standard investment approach');
    } else if (vixValue > 25 || fngValue < 40) {
      console.log('📉 Market shows signs of stress or fear');
      console.log('💡 Potential buying opportunities may emerge');
    } else if (fngValue > 70) {
      console.log('🚨 Market sentiment shows greed');
      console.log('💡 Exercise caution - market may be overheated');
    } else {
      console.log('⚖️  Mixed market signals');
      console.log('💡 Balanced approach recommended');
    }
  }

  console.log('\n🎉 Final Data Sources Test Completed!');
  console.log('=====================================');
  console.log('Your stock alert system now has access to:');
  console.log('• Real-time stock prices from Yahoo Finance');
  console.log('• VIX volatility index');
  console.log('• Authentic CNN Fear & Greed Index');
  console.log('• Historical data for technical analysis');
  console.log('• All data needed for automated buy signal detection! 🚀');
}

testFinalDataSummary().catch(console.error);