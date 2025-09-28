import { sendEmailAlert } from '../src/helper/send-mail';

async function testLegacyEmail() {
  console.log('📧 Testing Legacy Email Function...\n');

  try {
    const subject = '測試郵件 - 股票通知系統';
    const htmlContent = `
      <h2>🚨 股票買進信號測試</h2>
      <p>這是一封測試郵件，用來驗證舊版 send-mail 功能是否正常運作。</p>
      
      <table border="1" style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr style="background-color: #f2f2f2;">
            <th>股票代號</th>
            <th>當前價格</th>
            <th>K值</th>
            <th>D值</th>
            <th>觸發條件</th>
            <th>時間</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>QQQ</td>
            <td>$350.25</td>
            <td>22.5</td>
            <td>25.8</td>
            <td>KD, 回檔</td>
            <td>${new Date().toLocaleString()}</td>
          </tr>
          <tr>
            <td>006208</td>
            <td>$125.80</td>
            <td>18.2</td>
            <td>20.5</td>
            <td>KD, 回檔, 恐慌指數</td>
            <td>${new Date().toLocaleString()}</td>
          </tr>
        </tbody>
      </table>
      
      <hr>
      <p><small>此為測試郵件，請忽略投資建議。</small></p>
    `;

    console.log('📤 Sending legacy email...');
    await sendEmailAlert(subject, htmlContent);
    console.log('✅ Legacy email sent successfully!');
    
    console.log('\n💡 Please check your email inbox to verify the email was received.');

  } catch (error: any) {
    console.error('\n❌ Legacy email test failed:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n💡 Authentication failed. Please check your SMTP credentials.');
    } else if (error.code === 'ECONNECTION') {
      console.log('\n💡 Connection failed. Please check your SMTP settings.');
    }
  }
}

testLegacyEmail();