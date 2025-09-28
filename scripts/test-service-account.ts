import * as dotenv from 'dotenv';
import { GoogleSheetsRepository } from '../src/infrastructure/repositories/GoogleSheetsRepository';

dotenv.config();

async function testServiceAccount() {
  const {
    GOOGLE_SHEETS_SPREADSHEET_ID,
    GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY
  } = process.env;

  if (!GOOGLE_SHEETS_SPREADSHEET_ID || !GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY) {
    console.error('❌ Missing Google Sheets Service Account configuration');
    console.error('Required: GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY');
    process.exit(1);
  }

  console.log('🔧 Testing Google Sheets Service Account connection...');
  console.log(`📊 Spreadsheet ID: ${GOOGLE_SHEETS_SPREADSHEET_ID}`);
  console.log(`📧 Client Email: ${GOOGLE_CLIENT_EMAIL}`);
  console.log(`🔑 Private Key: ${GOOGLE_PRIVATE_KEY.substring(0, 50)}...`);

  try {
    const repository = new GoogleSheetsRepository(
      GOOGLE_SHEETS_SPREADSHEET_ID,
      GOOGLE_CLIENT_EMAIL,
      GOOGLE_PRIVATE_KEY
    );

    console.log('\n📋 Test 1: Initializing repository...');
    await repository.initialize();
    console.log('✅ Repository initialized successfully');

    console.log('\n📖 Test 2: Reading rules...');
    const rules = await repository.getAllRules();
    console.log(`✅ Successfully read ${rules.length} rules`);

    console.log('\n✏️  Test 3: Creating a test rule...');
    const testRule = {
      symbol: 'TEST',
      normalized: 'TEST',
      market: 'US' as const,
      enabled: true,
      kdThresholdK: 25,
      kdUseCross: false,
      drawdownPct: 15,
      drawdownWindow: '52w' as const,
      sentimentMode: 'OR' as const,
      fngEnabled: true,
      fngThreshold: 40,
      vixEnabled: true,
      vixThreshold: 30,
      cooldownHours: 24,
      notes: 'Test rule created by service account test'
    };

    const createdRule = await repository.createRule(testRule);
    console.log('✅ Successfully created test rule:', createdRule.id);

    console.log('\n🔄 Test 4: Updating the test rule...');
    const updatedRule = await repository.updateRule(createdRule.id, {
      notes: 'Updated by service account test'
    });
    console.log('✅ Successfully updated test rule');

    console.log('\n🗑️  Test 5: Deleting the test rule...');
    await repository.deleteRule(createdRule.id);
    console.log('✅ Successfully deleted test rule');

    console.log('\n🎉 All tests passed! Service Account is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('403')) {
        console.log('\n💡 Troubleshooting tips:');
        console.log('1. Make sure the Service Account email is added to the spreadsheet with Editor permissions');
        console.log('2. Check that the spreadsheet ID is correct');
        console.log('3. Verify that the Google Sheets API is enabled in your Google Cloud project');
      } else if (error.message.includes('404')) {
        console.log('\n💡 The spreadsheet might not exist or the ID is incorrect');
      }
    }
    
    process.exit(1);
  }
}

testServiceAccount();