import * as dotenv from 'dotenv';
import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

dotenv.config();

async function testSimpleConnection() {
  const {
    GOOGLE_SHEETS_SPREADSHEET_ID,
    GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY
  } = process.env;

  if (!GOOGLE_SHEETS_SPREADSHEET_ID || !GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY) {
    console.error('❌ Missing Google Sheets Service Account configuration');
    process.exit(1);
  }

  console.log('🔧 Testing basic Google Sheets connection...');
  console.log(`📊 Spreadsheet ID: ${GOOGLE_SHEETS_SPREADSHEET_ID}`);
  console.log(`📧 Client Email: ${GOOGLE_CLIENT_EMAIL}`);

  try {
    // Create JWT auth client
    const auth = new JWT({
      email: GOOGLE_CLIENT_EMAIL,
      key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    // Initialize Google Sheets API
    const sheets = google.sheets({ version: 'v4', auth });

    console.log('\n📋 Test 1: Getting spreadsheet metadata...');
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
    });
    
    console.log('✅ Successfully connected to spreadsheet!');
    console.log(`📄 Title: ${spreadsheet.data.properties?.title}`);
    console.log(`📊 Sheets: ${spreadsheet.data.sheets?.map(s => s.properties?.title).join(', ')}`);

    console.log('\n📖 Test 2: Reading from existing sheets...');
    for (const sheet of spreadsheet.data.sheets || []) {
      const sheetName = sheet.properties?.title;
      if (sheetName) {
        try {
          const response = await sheets.spreadsheets.values.get({
            spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
            range: `${sheetName}!A1:C3`,
          });
          
          console.log(`✅ Successfully read from "${sheetName}": ${response.data.values?.length || 0} rows`);
          if (response.data.values && response.data.values.length > 0) {
            console.log(`   First row: ${JSON.stringify(response.data.values[0])}`);
          }
        } catch (error) {
          console.log(`⚠️ Could not read from "${sheetName}": ${error}`);
        }
      }
    }

    console.log('\n✏️  Test 3: Testing write permissions...');
    // Try to write to the first available sheet
    const firstSheet = spreadsheet.data.sheets?.[0];
    if (firstSheet?.properties?.title) {
      const sheetName = firstSheet.properties.title;
      try {
        const testData = [['Test', 'Write', new Date().toISOString()]];
        
        await sheets.spreadsheets.values.update({
          spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
          range: `${sheetName}!A1:C1`,
          valueInputOption: 'RAW',
          requestBody: {
            values: testData
          }
        });
        
        console.log(`✅ Successfully wrote test data to "${sheetName}"`);
        
        // Read it back to confirm
        const readBack = await sheets.spreadsheets.values.get({
          spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
          range: `${sheetName}!A1:C1`,
        });
        
        console.log(`✅ Read back: ${JSON.stringify(readBack.data.values?.[0])}`);
        
      } catch (error: any) {
        console.log(`❌ Write test failed: ${error.message}`);
        if (error.code === 403) {
          console.log('💡 This indicates a permissions issue. Make sure:');
          console.log(`   1. The Service Account email (${GOOGLE_CLIENT_EMAIL}) is shared with the spreadsheet`);
          console.log('   2. The permission level is set to "Editor"');
        }
      }
    }

    console.log('\n🎉 Connection test completed!');

  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
    
    if (error.code === 403) {
      console.log('\n💡 Troubleshooting tips:');
      console.log('1. Make sure the Service Account email is added to the spreadsheet with Editor permissions');
      console.log('2. Check that the spreadsheet ID is correct');
      console.log('3. Verify that the Google Sheets API is enabled in your Google Cloud project');
      console.log(`4. Service Account email: ${GOOGLE_CLIENT_EMAIL}`);
    } else if (error.code === 404) {
      console.log('\n💡 The spreadsheet might not exist or the ID is incorrect');
    }
    
    process.exit(1);
  }
}

testSimpleConnection();