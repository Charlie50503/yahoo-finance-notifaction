import axios from 'axios';
import * as cheerio from 'cheerio';

async function testCNNFearGreed() {
  console.log('😨 Testing CNN Fear & Greed Index Scraping...\n');
  console.log('Target: https://edition.cnn.com/markets/fear-and-greed\n');

  // Method 1: Try to find the API endpoint
  console.log('📋 Method 1: Looking for CNN API endpoints');
  console.log('==========================================');
  
  const apiEndpoints = [
    'https://production.dataviz.cnn.io/index/fearandgreed/graphdata',
    'https://production.dataviz.cnn.io/index/fearandgreed/current',
    'https://money.cnn.com/data/fear-and-greed/ws/fear-and-greed.json',
    'https://edition.cnn.com/markets/fear-and-greed/data',
    'https://cnn.com/api/v1/markets/fear-and-greed'
  ];

  for (const endpoint of apiEndpoints) {
    try {
      console.log(`🔍 Trying: ${endpoint}`);
      const response = await axios.get(endpoint, {
        timeout: 5000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'en-US,en;q=0.9',
          'Referer': 'https://edition.cnn.com/markets/fear-and-greed',
          'Origin': 'https://edition.cnn.com'
        }
      });
      
      console.log(`   Status: ${response.status}`);
      console.log(`   Content-Type: ${response.headers['content-type']}`);
      
      if (response.status === 200) {
        const data = response.data;
        console.log(`   Response: ${JSON.stringify(data).substring(0, 200)}...`);
        
        // Try to extract Fear & Greed value
        if (typeof data === 'object') {
          const possibleKeys = ['score', 'value', 'current', 'fear_and_greed', 'index', 'rating'];
          for (const key of possibleKeys) {
            if (data[key] !== undefined) {
              console.log(`   ✅ Found ${key}: ${data[key]}`);
            }
          }
          
          // Check nested objects
          if (data.fear_and_greed) {
            console.log(`   ✅ Fear & Greed object:`, data.fear_and_greed);
          }
          if (data.data) {
            console.log(`   ✅ Data object:`, data.data);
          }
        }
      }
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.response?.status || error.code || error.message}`);
    }
  }

  // Method 2: HTML Scraping with detailed analysis
  console.log('\n📋 Method 2: HTML Scraping Analysis');
  console.log('===================================');
  
  try {
    console.log('🔍 Fetching CNN Fear & Greed page...');
    const response = await axios.get('https://edition.cnn.com/markets/fear-and-greed', {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none'
      }
    });

    console.log(`✅ Page loaded: ${response.status} ${response.statusText}`);
    console.log(`   Content length: ${response.data.length} characters`);

    const $ = cheerio.load(response.data);
    
    // Method 2a: Look for specific selectors
    console.log('\n🔍 Searching for Fear & Greed value with specific selectors...');
    const selectors = [
      '.fear-greed-index-value',
      '.fng-value',
      '.index-value',
      '.fear-greed-number',
      '[data-module="FearGreedIndex"] .index-value',
      '[data-module="FearGreedIndex"] .value',
      '.market-fng-gauge .value',
      '.gauge-value',
      '.fng-score',
      '#fear-greed-value',
      '.fear-and-greed-value'
    ];

    for (const selector of selectors) {
      const elements = $(selector);
      if (elements.length > 0) {
        elements.each((i, el) => {
          const text = $(el).text().trim();
          const number = text.match(/\d+/);
          console.log(`   Found with "${selector}": "${text}" ${number ? `-> ${number[0]}` : ''}`);
        });
      }
    }

    // Method 2b: Search for data attributes
    console.log('\n🔍 Searching for data attributes...');
    const dataAttributes = [
      'data-value',
      'data-score',
      'data-index',
      'data-fng',
      'data-fear-greed'
    ];

    for (const attr of dataAttributes) {
      const elements = $(`[${attr}]`);
      if (elements.length > 0) {
        elements.each((i, el) => {
          const value = $(el).attr(attr);
          console.log(`   Found ${attr}: ${value}`);
        });
      }
    }

    // Method 2c: Search in script tags for JSON data
    console.log('\n🔍 Searching in script tags for JSON data...');
    $('script').each((i, el) => {
      const scriptContent = $(el).html() || '';
      
      // Look for Fear & Greed related JSON
      const patterns = [
        /fear.*greed.*?(\d+)/gi,
        /"score"\s*:\s*(\d+)/gi,
        /"value"\s*:\s*(\d+)/gi,
        /"index"\s*:\s*(\d+)/gi,
        /fearAndGreed.*?(\d+)/gi,
        /fng.*?(\d+)/gi
      ];

      for (const pattern of patterns) {
        const matches = scriptContent.match(pattern);
        if (matches) {
          console.log(`   Found in script: ${matches[0]}`);
          const numbers = matches[0].match(/\d+/g);
          if (numbers) {
            console.log(`   -> Extracted numbers: ${numbers.join(', ')}`);
          }
        }
      }
    });

    // Method 2d: Look for specific text patterns
    console.log('\n🔍 Searching for text patterns in HTML...');
    const htmlText = response.data;
    const textPatterns = [
      /fear\s*&\s*greed\s*index[:\s]*(\d+)/gi,
      /fear\s*and\s*greed[:\s]*(\d+)/gi,
      /market\s*sentiment[:\s]*(\d+)/gi,
      /"fearAndGreedIndex"\s*:\s*(\d+)/gi,
      /"currentValue"\s*:\s*(\d+)/gi
    ];

    for (const pattern of textPatterns) {
      const matches = htmlText.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const number = match.match(/\d+/);
          if (number) {
            console.log(`   Found pattern: "${match}" -> ${number[0]}`);
          }
        });
      }
    }

    // Method 2e: Look for meta tags
    console.log('\n🔍 Searching in meta tags...');
    $('meta').each((i, el) => {
      const name = $(el).attr('name') || $(el).attr('property') || '';
      const content = $(el).attr('content') || '';
      
      if (name.toLowerCase().includes('fear') || name.toLowerCase().includes('greed') || 
          content.toLowerCase().includes('fear') || content.toLowerCase().includes('greed')) {
        console.log(`   Meta tag: ${name} = ${content}`);
      }
    });

  } catch (error: any) {
    console.log(`❌ HTML scraping failed: ${error.message}`);
  }

  // Method 3: Try mobile version
  console.log('\n📋 Method 3: Mobile Version');
  console.log('===========================');
  
  try {
    console.log('🔍 Trying mobile version...');
    const response = await axios.get('https://lite.cnn.com/en/article/fear-and-greed-index', {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1'
      }
    });
    
    if (response.status === 200) {
      console.log(`✅ Mobile page loaded: ${response.data.length} characters`);
      
      const $ = cheerio.load(response.data);
      const text = $.text();
      const fngMatch = text.match(/(\d+).*fear.*greed|fear.*greed.*(\d+)/i);
      if (fngMatch) {
        const value = fngMatch[1] || fngMatch[2];
        console.log(`   ✅ Found in mobile version: ${value}`);
      }
    }
  } catch (error: any) {
    console.log(`   ❌ Mobile version failed: ${error.message}`);
  }

  // Summary and next steps
  console.log('\n' + '='.repeat(50));
  console.log('📊 CNN Fear & Greed Index Analysis Summary');
  console.log('='.repeat(50));
  
  console.log('\n🎯 Findings:');
  console.log('• CNN uses dynamic content loading (JavaScript)');
  console.log('• The Fear & Greed value is likely loaded via AJAX');
  console.log('• Static HTML scraping may not capture the current value');
  console.log('• API endpoints may require specific authentication or headers');
  
  console.log('\n💡 Recommended Solutions:');
  console.log('1. Use Puppeteer for dynamic content scraping');
  console.log('2. Monitor network requests to find the actual API endpoint');
  console.log('3. Use browser developer tools to inspect the page loading');
  console.log('4. Consider using a headless browser service');
  
  console.log('\n🔧 Next Implementation Steps:');
  console.log('1. Install Puppeteer: npm install puppeteer');
  console.log('2. Create a headless browser scraper');
  console.log('3. Wait for dynamic content to load');
  console.log('4. Extract the Fear & Greed value from the rendered page');
  
  console.log('\n🎉 Analysis completed!');
}

testCNNFearGreed().catch(console.error);