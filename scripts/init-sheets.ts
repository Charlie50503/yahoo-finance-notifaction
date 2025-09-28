import dotenv from 'dotenv';

dotenv.config();

async function initializeGoogleSheets() {
  const {
    GOOGLE_SHEETS_SPREADSHEET_ID,
    GOOGLE_SHEETS_API_KEY
  } = process.env;

  if (!GOOGLE_SHEETS_SPREADSHEET_ID || !GOOGLE_SHEETS_API_KEY) {
    console.error('❌ Missing Google Sheets configuration in .env file');
    console.error('Required: GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SHEETS_API_KEY');
    process.exit(1);
  }

  const baseUrl = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_SPREADSHEET_ID}`;

  try {
    console.log('🔧 Initializing Google Sheets...');

    // Initialize rules sheet
    await initializeSheet('rules', [
      'id', 'symbol', 'normalized', 'market', 'enabled', 'kdThresholdK',
      'kdUseCross', 'drawdownPct', 'drawdownWindow', 'sentimentMode',
      'fngEnabled', 'fngThreshold', 'vixEnabled', 'vixThreshold',
      'cooldownHours', 'notes', 'updatedAt'
    ]);

    // Initialize alerts_log sheet
    await initializeSheet('alerts_log', [
      'id', 'ts', 'symbol', 'triggerType', 'values', 'sentTo', 'status', 'error'
    ]);

    // Initialize symbols_map sheet
    await initializeSheet('symbols_map', [
      'input', 'normalized', 'exchange', 'currency'
    ]);

    // Add default symbol mappings
    await addDefaultSymbolMappings();

    console.log('🎉 Google Sheets initialization completed successfully!');
    console.log(`📋 Spreadsheet URL: https://docs.google.com/spreadsheets/d/${GOOGLE_SHEETS_SPREADSHEET_ID}`);

  } catch (error) {
    console.error('❌ Failed to initialize Google Sheets:', error);
    process.exit(1);
  }

  async function initializeSheet(sheetName: string, headers: string[]) {
    try {
      // Check if sheet has headers
      const checkUrl = `${baseUrl}/values/${sheetName}!A1:Z1?key=${GOOGLE_SHEETS_API_KEY}`;
      const checkResponse = await fetch(checkUrl);
      
      if (checkResponse.ok) {
        const data = await checkResponse.json();
        if (data.values && data.values.length > 0) {
          console.log(`✅ Sheet "${sheetName}" already has headers`);
          return;
        }
      }

      // Add headers
      console.log(`📝 Adding headers to sheet "${sheetName}"...`);
      const updateUrl = `${baseUrl}/values/${sheetName}!A1?valueInputOption=RAW&key=${GOOGLE_SHEETS_API_KEY}`;
      const updateResponse = await fetch(updateUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [headers] }),
      });

      if (!updateResponse.ok) {
        throw new Error(`Failed to initialize sheet ${sheetName}: ${updateResponse.statusText}`);
      }

      console.log(`✅ Sheet "${sheetName}" initialized successfully`);
    } catch (error) {
      console.error(`❌ Error initializing sheet "${sheetName}":`, error);
      throw error;
    }
  }

  async function addDefaultSymbolMappings() {
    try {
      console.log('📊 Adding default symbol mappings...');
      
      const symbolMappings = [
        ['006208', '006208.TW', 'TPE', 'TWD'],
        ['QQQ', 'QQQ', 'NASDAQ', 'USD'],
        ['SOXX', 'SOXX', 'NASDAQ', 'USD'],
        ['VOO', 'VOO', 'NYSE', 'USD'],
        ['VT', 'VT', 'NYSE', 'USD'],
        ['00675L', '00675L.TW', 'TPE', 'TWD']
      ];

      const appendUrl = `${baseUrl}/values/symbols_map!A:D:append?valueInputOption=RAW&key=${GOOGLE_SHEETS_API_KEY}`;
      const appendResponse = await fetch(appendUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: symbolMappings }),
      });

      if (!appendResponse.ok) {
        throw new Error(`Failed to add symbol mappings: ${appendResponse.statusText}`);
      }

      console.log('✅ Default symbol mappings added successfully');
    } catch (error) {
      console.warn('⚠️ Could not add default symbol mappings (they might already exist):', error);
    }
  }
}

// Run the initialization
initializeGoogleSheets();