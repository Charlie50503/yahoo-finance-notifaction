import * as dotenv from 'dotenv';
import { EmailNotificationService } from '../src/infrastructure/services/EmailNotificationService';
import { NotificationData } from '../src/domain/services/INotificationService';

dotenv.config();

async function testEmailNotification() {
  console.log('📧 Testing Email Notification System...\n');

  // Check environment variables
  const {
    MAIL_HOST,
    MAIL_PORT,
    MAIL_SECURE,
    MAIL_USER,
    MAIL_PASS,
    MAIL_FROM,
    MAIL_TO
  } = process.env;

  console.log('🔧 Email Configuration:');
  console.log(`   Host: ${MAIL_HOST}`);
  console.log(`   Port: ${MAIL_PORT}`);
  console.log(`   Secure: ${MAIL_SECURE}`);
  console.log(`   User: ${MAIL_USER}`);
  console.log(`   From: ${MAIL_FROM}`);
  console.log(`   To: ${MAIL_TO}`);
  console.log(`   Password: ${MAIL_PASS ? '***configured***' : 'NOT SET'}`);

  if (!MAIL_HOST || !MAIL_USER || !MAIL_PASS || !MAIL_TO) {
    console.error('\n❌ Missing email configuration. Please check your .env file.');
    console.error('Required: MAIL_HOST, MAIL_USER, MAIL_PASS, MAIL_TO');
    return;
  }

  try {
    // Initialize email service
    const emailService = new EmailNotificationService({
      host: MAIL_HOST,
      port: parseInt(MAIL_PORT || '587'),
      secure: MAIL_SECURE === 'true',
      user: MAIL_USER,
      pass: MAIL_PASS,
      from: MAIL_FROM || MAIL_USER,
      to: MAIL_TO
    });

    console.log('\n📋 Test 1: Single Alert Email');
    
    // Create test notification data
    const testAlert: NotificationData = {
      symbol: 'QQQ',
      price: 350.25,
      k: 22.5,
      d: 25.8,
      drawdown: 18.5,
      fng: 35,
      vix: 32.1,
      timestamp: new Date(),
      triggeredConditions: ['KD', 'Drawdown', 'VIX']
    };

    await emailService.sendAlert(testAlert);
    console.log('✅ Single alert email sent successfully!');

    console.log('\n📋 Test 2: Batch Alert Email');
    
    // Create multiple test alerts
    const batchAlerts: NotificationData[] = [
      {
        symbol: 'QQQ',
        price: 350.25,
        k: 22.5,
        d: 25.8,
        drawdown: 18.5,
        fng: 35,
        vix: 32.1,
        timestamp: new Date(),
        triggeredConditions: ['KD', 'Drawdown', 'VIX']
      },
      {
        symbol: '006208',
        price: 125.80,
        k: 18.2,
        d: 20.5,
        drawdown: 22.3,
        fng: 28,
        vix: 35.5,
        timestamp: new Date(),
        triggeredConditions: ['KD', 'Drawdown', 'FNG', 'VIX']
      },
      {
        symbol: 'SOXX',
        price: 180.45,
        k: 24.8,
        d: 28.1,
        drawdown: 16.7,
        fng: 32,
        timestamp: new Date(),
        triggeredConditions: ['KD', 'Drawdown', 'FNG']
      }
    ];

    await emailService.sendBatchAlert(batchAlerts);
    console.log('✅ Batch alert email sent successfully!');

    console.log('\n🎉 All email tests passed!');
    console.log('\n💡 Please check your email inbox to verify the emails were received.');
    console.log(`   Check: ${MAIL_TO}`);

  } catch (error: any) {
    console.error('\n❌ Email test failed:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n💡 Authentication failed. Please check:');
      console.log('   1. Email address is correct');
      console.log('   2. App password is correct (not your regular password)');
      console.log('   3. 2-factor authentication is enabled');
      console.log('   4. App-specific password is generated');
    } else if (error.code === 'ECONNECTION') {
      console.log('\n💡 Connection failed. Please check:');
      console.log('   1. SMTP host and port are correct');
      console.log('   2. Internet connection is working');
      console.log('   3. Firewall is not blocking SMTP');
    } else if (error.code === 'EMESSAGE') {
      console.log('\n💡 Message format error. Please check:');
      console.log('   1. From and To email addresses are valid');
      console.log('   2. Email content is properly formatted');
    }
    
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. For Gmail, use App Password instead of regular password');
    console.log('2. Enable 2-factor authentication');
    console.log('3. Generate App Password: https://myaccount.google.com/apppasswords');
    console.log('4. Use the App Password in MAIL_PASS environment variable');
  }
}

testEmailNotification();