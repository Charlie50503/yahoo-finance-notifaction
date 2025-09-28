import * as dotenv from 'dotenv';

dotenv.config();

async function initializeGoogleSheets() {
  const {
    GOOGLE_SHEETS_SPREADSHEET_ID,
    GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY
  } = process.env;

  if (!GOOGLE_SHEETS_SPREADSHEET_ID || !GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY) {
    console.error('❌ Missing Google Sheets configuration in .env file');
    console.error('Required: GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY');
    process.exit(1);
  }

  try {
    console.log('🔧 Initializing Google Sheets using Service Account...');

    // Use the GoogleSheetsRepository to initialize
    const { GoogleSheetsRepository } = await import('../src/infrastructure/repositories/GoogleSheetsRepository');
    
    const repository = new GoogleSheetsRepository(
      GOOGLE_SHEETS_SPREADSHEET_ID,
      GOOGLE_CLIENT_EMAIL,
      GOOGLE_PRIVATE_KEY
    );

    await repository.initialize();

    // Add default symbol mappings
    await addDefaultSymbolMappings(repository);

    console.log('🎉 Google Sheets initialization completed successfully!');
    console.log(`📋 Spreadsheet URL: https://docs.google.com/spreadsheets/d/${GOOGLE_SHEETS_SPREADSHEET_ID}`);

  } catch (error) {
    console.error('❌ Failed to initialize Google Sheets:', error);
    process.exit(1);
  }

  async function addDefaultSymbolMappings(repository: any) {
    try {
      console.log('📊 Adding default symbol mappings...');
      
      const symbolMappings = [
        { input: '006208', normalized: '006208.TW', exchange: 'TPE', currency: 'TWD' },
        { input: 'QQQ', normalized: 'QQQ', exchange: 'NASDAQ', currency: 'USD' },
        { input: 'SOXX', normalized: 'SOXX', exchange: 'NASDAQ', currency: 'USD' },
        { input: 'VOO', normalized: 'VOO', exchange: 'NYSE', currency: 'USD' },
        { input: 'VT', normalized: 'VT', exchange: 'NYSE', currency: 'USD' },
        { input: '00675L', normalized: '00675L.TW', exchange: 'TPE', currency: 'TWD' }
      ];

      for (const mapping of symbolMappings) {
        try {
          const existing = await repository.getSymbolMap(mapping.input);
          if (!existing) {
            await repository.createSymbolMap(mapping);
            console.log(`✅ Added symbol mapping: ${mapping.input} -> ${mapping.normalized}`);
          } else {
            console.log(`⚠️ Symbol mapping already exists: ${mapping.input}`);
          }
        } catch (error) {
          console.warn(`⚠️ Could not add symbol mapping for ${mapping.input}:`, error);
        }
      }

      console.log('✅ Default symbol mappings processing completed');
    } catch (error) {
      console.warn('⚠️ Error processing default symbol mappings:', error);
    }
  }
}

// Run the initialization
initializeGoogleSheets();