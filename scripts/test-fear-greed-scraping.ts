import * as dotenv from 'dotenv';

dotenv.config();

async function testFearGreedScraping() {
  console.log('😨 Testing CNN Fear & Greed Index Scraping...\n');

  // Method 1: Try CNN Money API (if available)
  console.log('📋 Method 1: CNN Money API');
  console.log('==========================');
  
  try {
    // CNN sometimes has API endpoints, let's try a few
    const apiUrls = [
      'https://production.dataviz.cnn.io/index/fearandgreed/graphdata',
      'https://money.cnn.com/data/fear-and-greed/',
      'https://edition.cnn.com/markets/fear-and-greed'
    ];
    
    for (const url of apiUrls) {
      try {
        console.log(`🔍 Trying: ${url}`);
        const response = await fetch(url);
        console.log(`   Status: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
          const contentType = response.headers.get('content-type');
          console.log(`   Content-Type: ${contentType}`);
          
          if (contentType?.includes('application/json')) {
            const data = await response.json();
            console.log(`   JSON Response: ${JSON.stringify(data).substring(0, 200)}...`);
            
            // Try to extract Fear & Greed value
            if (data.fear_and_greed) {
              console.log(`✅ Found Fear & Greed Index: ${data.fear_and_greed.score}`);
            } else if (data.score) {
              console.log(`✅ Found Score: ${data.score}`);
            }
          } else {
            const text = await response.text();
            console.log(`   Text Response Length: ${text.length} characters`);
            
            // Try to extract from HTML
            const fngMatch = text.match(/fear.*greed.*?(\d+)/i) || text.match(/(\d+).*fear.*greed/i);
            if (fngMatch) {
              console.log(`✅ Extracted from HTML: ${fngMatch[1]}`);
            }
          }
        }
      } catch (error: any) {
        console.log(`   ❌ Error: ${error.message}`);
      }
    }
  } catch (error: any) {
    console.log(`❌ Method 1 failed: ${error.message}`);
  }

  // Method 2: Alternative Fear & Greed APIs
  console.log('\n📋 Method 2: Alternative APIs');
  console.log('=============================');
  
  try {
    // Try some alternative sources
    const alternativeApis = [
      {
        name: 'Alternative.me Crypto Fear & Greed',
        url: 'https://api.alternative.me/fng/',
        description: 'Crypto Fear & Greed (as reference)'
      },
      {
        name: 'FRED Economic Data',
        url: 'https://api.stlouisfed.org/fred/series/observations?series_id=VIXCLS&api_key=demo&file_type=json&limit=1',
        description: 'VIX from Federal Reserve (as sentiment proxy)'
      }
    ];
    
    for (const api of alternativeApis) {
      try {
        console.log(`\n🔍 Testing: ${api.name}`);
        console.log(`   Description: ${api.description}`);
        console.log(`   URL: ${api.url}`);
        
        const response = await fetch(api.url);
        console.log(`   Status: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
          const data = await response.json();
          console.log(`   ✅ Response received: ${JSON.stringify(data).substring(0, 150)}...`);
          
          // Extract relevant data
          if (api.name.includes('alternative.me')) {
            if (data.data && data.data[0]) {
              console.log(`   📊 Crypto Fear & Greed: ${data.data[0].value} (${data.data[0].value_classification})`);
            }
          } else if (api.name.includes('FRED')) {
            if (data.observations && data.observations[0]) {
              console.log(`   📊 VIX Value: ${data.observations[0].value}`);
            }
          }
        }
      } catch (error: any) {
        console.log(`   ❌ Error: ${error.message}`);
      }
    }
  } catch (error: any) {
    console.log(`❌ Method 2 failed: ${error.message}`);
  }

  // Method 3: Web Scraping Simulation
  console.log('\n📋 Method 3: Web Scraping Approach');
  console.log('==================================');
  
  try {
    console.log('🔍 Simulating web scraping approach...');
    
    // In a real implementation, you would use a library like puppeteer or cheerio
    console.log('💡 For real implementation, consider:');
    console.log('   1. Using Puppeteer for dynamic content');
    console.log('   2. Using Cheerio for HTML parsing');
    console.log('   3. Setting up proper headers and user agents');
    console.log('   4. Implementing rate limiting and caching');
    console.log('   5. Having fallback mechanisms');
    
    // Mock implementation
    const mockFearGreedValue = Math.floor(Math.random() * 100);
    console.log(`   🎭 Mock Fear & Greed Index: ${mockFearGreedValue}`);
    
    // Classify the value
    let classification = '';
    if (mockFearGreedValue <= 25) classification = 'Extreme Fear';
    else if (mockFearGreedValue <= 45) classification = 'Fear';
    else if (mockFearGreedValue <= 55) classification = 'Neutral';
    else if (mockFearGreedValue <= 75) classification = 'Greed';
    else classification = 'Extreme Greed';
    
    console.log(`   📊 Classification: ${classification}`);
    
  } catch (error: any) {
    console.log(`❌ Method 3 failed: ${error.message}`);
  }

  // Method 4: Create a Real Implementation Template
  console.log('\n📋 Method 4: Implementation Template');
  console.log('====================================');
  
  console.log('🔧 Here\'s how to implement real Fear & Greed scraping:');
  console.log(`
// Install required packages:
// npm install puppeteer cheerio axios

import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import axios from 'axios';

async function scrapeFearGreedIndex(): Promise<number> {
  try {
    // Method A: Direct API call (if available)
    const apiResponse = await axios.get('https://production.dataviz.cnn.io/index/fearandgreed/graphdata');
    if (apiResponse.data && apiResponse.data.fear_and_greed) {
      return apiResponse.data.fear_and_greed.score;
    }
    
    // Method B: Web scraping with Puppeteer
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    await page.goto('https://edition.cnn.com/markets/fear-and-greed', { waitUntil: 'networkidle0' });
    
    const fngValue = await page.evaluate(() => {
      // Look for the Fear & Greed value in the DOM
      const element = document.querySelector('[data-module="FearGreedIndex"] .index-value') ||
                     document.querySelector('.fear-greed-index-value') ||
                     document.querySelector('#fng-index-value');
      return element ? parseInt(element.textContent || '0') : null;
    });
    
    await browser.close();
    
    if (fngValue !== null) {
      return fngValue;
    }
    
    // Method C: HTML parsing with Cheerio
    const htmlResponse = await axios.get('https://edition.cnn.com/markets/fear-and-greed');
    const $ = cheerio.load(htmlResponse.data);
    
    const fngText = $('.fear-greed-index-value').text() || 
                   $('[data-module="FearGreedIndex"]').text();
    
    const match = fngText.match(/\\d+/);
    if (match) {
      return parseInt(match[0]);
    }
    
    throw new Error('Could not extract Fear & Greed Index');
    
  } catch (error) {
    console.error('Failed to scrape Fear & Greed Index:', error);
    throw error;
  }
}
  `);

  // Summary and Recommendations
  console.log('\n' + '='.repeat(50));
  console.log('📊 Fear & Greed Index Test Summary');
  console.log('='.repeat(50));
  
  console.log('\n🎯 Current Status:');
  console.log('❌ Real CNN Fear & Greed scraping not implemented');
  console.log('✅ Mock data generation working');
  console.log('✅ Alternative APIs explored');
  console.log('✅ Implementation template provided');
  
  console.log('\n💡 Next Steps:');
  console.log('1. Install scraping dependencies: npm install puppeteer cheerio axios');
  console.log('2. Implement real scraping logic in SentimentProvider');
  console.log('3. Add error handling and fallback mechanisms');
  console.log('4. Set up caching to avoid frequent scraping');
  console.log('5. Monitor for website structure changes');
  
  console.log('\n⚠️  Important Notes:');
  console.log('• Web scraping should respect robots.txt and rate limits');
  console.log('• Consider using official APIs when available');
  console.log('• Implement proper error handling and fallbacks');
  console.log('• Cache results to minimize requests');
  
  console.log('\n🎉 Fear & Greed Index testing completed!');
}

testFearGreedScraping().catch(console.error);