// mailer.ts
import * as nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';
// 發送 Email 提醒
dotenv.config();
export async function sendEmailAlert(subject: string, content: string) {
  const mailUser = process.env.MAIL_USER || process.env.SMTP_USER;
  const mailPass = process.env.MAIL_PASS || process.env.SMTP_PASS;
  const mailTo = process.env.MAIL_TO || 'cate50503@gmail.com';

  console.log(`Sending email from: ${mailUser}`);

  const mailOptions = {
    from: mailUser,
    to: mailTo,
    subject: subject,
    html: content,
  };

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com', // 以 Gmail 為例
    port: 587, // SSL 使用 465，STARTTLS 使用 587
    secure: false, // true for SSL, false for STARTTLS
    auth: {
      user: mailUser, // 替換成你的 email
      pass: mailPass, // 替換成你的應用程式密碼
    },
    debug: true, // 顯示詳細錯誤訊息
    logger: true, // 記錄發送日誌
  });
  await transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error('發送 Email 失敗：', error);
    } else {
      console.log('提醒 Email 已發送：' + info.response);
    }
  });
}
