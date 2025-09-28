import * as dotenv from 'dotenv';

dotenv.config();

async function testGoogleSheetsAPI() {
  const {
    GOOGLE_SHEETS_SPREADSHEET_ID,
    GOOGLE_SHEETS_API_KEY
  } = process.env;

  if (!GOOGLE_SHEETS_SPREADSHEET_ID || !GOOGLE_SHEETS_API_KEY) {
    console.error('❌ Missing Google Sheets configuration');
    console.error('Required: GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SHEETS_API_KEY');
    process.exit(1);
  }

  console.log('🔧 Testing Google Sheets API connection...');
  console.log(`📊 Spreadsheet ID: ${GOOGLE_SHEETS_SPREADSHEET_ID}`);
  console.log(`🔑 API Key: ${GOOGLE_SHEETS_API_KEY.substring(0, 10)}...`);

  // Test 1: Get spreadsheet metadata
  try {
    console.log('\n📋 Test 1: Getting spreadsheet metadata...');
    const metadataUrl = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_SPREADSHEET_ID}?key=${GOOGLE_SHEETS_API_KEY}`;
    const metadataResponse = await fetch(metadataUrl);
    
    if (metadataResponse.ok) {
      const metadata = await metadataResponse.json();
      console.log('✅ Spreadsheet metadata retrieved successfully');
      console.log(`📄 Title: ${metadata.properties?.title}`);
      console.log(`📊 Sheets: ${metadata.sheets?.map((s: any) => s.properties.title).join(', ')}`);
    } else {
      const errorText = await metadataResponse.text();
      console.error('❌ Failed to get metadata:', metadataResponse.status, errorText);
    }
  } catch (error) {
    console.error('❌ Error getting metadata:', error);
  }

  // Test 2: Try to read from a sheet
  try {
    console.log('\n📖 Test 2: Trying to read from Sheet1...');
    const readUrl = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_SPREADSHEET_ID}/values/Sheet1!A1:C1?key=${GOOGLE_SHEETS_API_KEY}`;
    const readResponse = await fetch(readUrl);
    
    if (readResponse.ok) {
      const data = await readResponse.json();
      console.log('✅ Successfully read from sheet');
      console.log('📊 Data:', data);
    } else {
      const errorText = await readResponse.text();
      console.error('❌ Failed to read from sheet:', readResponse.status, errorText);
    }
  } catch (error) {
    console.error('❌ Error reading from sheet:', error);
  }

  // Test 3: Check if we can write (this will likely fail if permissions are wrong)
  try {
    console.log('\n✏️  Test 3: Trying to write to Sheet1...');
    const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_SPREADSHEET_ID}/values/Sheet1!A1?valueInputOption=RAW&key=${GOOGLE_SHEETS_API_KEY}`;
    const writeResponse = await fetch(writeUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        values: [['Test', 'Write', 'Access']] 
      }),
    });
    
    if (writeResponse.ok) {
      console.log('✅ Successfully wrote to sheet');
    } else {
      const errorText = await writeResponse.text();
      console.error('❌ Failed to write to sheet:', writeResponse.status, errorText);
      
      if (writeResponse.status === 403) {
        console.log('💡 This might be a permissions issue. Make sure:');
        console.log('   1. The spreadsheet is shared with "Anyone with the link can edit"');
        console.log('   2. Or use Service Account authentication instead of API Key');
      }
    }
  } catch (error) {
    console.error('❌ Error writing to sheet:', error);
  }

  console.log('\n🏁 Test completed');
}

testGoogleSheetsAPI();