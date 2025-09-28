const yahooFinance = require('yahoo-finance2').default;
// const nodemailer = require("nodemailer");
// const cron = require("cron");
// const ta = require("ta");

// 設定 Email 發送資訊
// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: 'your_email@gmail.com',
//     pass: 'your_app_password', // 使用 Gmail 需開啟應用程式密碼
//   },
// });

(async () => {
  try {
     // 1. 使用 chart 方法取得資料
     const queryOptions = {
      // 注意：這裡的日期可以傳入 Date 物件或是可以轉換的字串
      period1: '2020-01-01',
      period2: new Date('2023-12-31'),
      interval: '1d'
    };
    // 第一個參數必須是字串，例如 'SPY'
    const result = await yahooFinance.chart('SPY', queryOptions);


    // 2. 根據日期排序（由舊到新）
    quotes.sort((a, b) => new Date(a.date) - new Date(b.date));

    // 3. 提取 high、low、close 陣列
    const highArr = quotes.map(q => q.high);
    const lowArr  = quotes.map(q => q.low);
    const closeArr = quotes.map(q => q.close);

    // 4. 設定隨機指標的參數，N=14, M=3（可根據需求調整）
    const stochInput = {
      high: highArr,
      low: lowArr,
      close: closeArr,
      period: 14,       // 週期
      signalPeriod: 3   // 訊號線平滑天數
    };

    // 5. 計算隨機指標
    const stochResults = Stochastic.calculate(stochInput);

    // 注意：因為有看回期數的關係，stochResults 的陣列比 quotes 少 (period - 1) 筆資料
    // 所以在對應日期時需要做調整，例如 index + (period - 1)
    stochResults.forEach((result, idx) => {
      // 例如，當 K 值低於 20 時做出處理
      if (result.k < 20) {
        const correspondingQuote = quotes[idx + 13]; // 14-1 = 13
        console.log(`日期：${correspondingQuote.date}，K 值：${result.k.toFixed(2)} 低於 20`);
      }
    });
  } catch (err) {
    console.error('發生錯誤：', err);
  }
})();

// 發送 Email 提醒
// function sendEmailAlert(k, d) {
//   const mailOptions = {
//     from: 'your_email@gmail.com',
//     to: 'your_email@gmail.com',
//     subject: 'SPY 週 KD 指標低於 20！',
//     text: `SPY 週 KD 指標觸發警報：\nK=${k.toFixed(2)}, D=${d.toFixed(
//       2
//     )}\n請檢查是否要買進！`,
//   };

//   transporter.sendMail(mailOptions, (error, info) => {
//     if (error) {
//       console.error('發送 Email 失敗：', error);
//     } else {
//       console.log('提醒 Email 已發送：' + info.response);
//     }
//   });
// }

// // 設定每週執行（週日凌晨 00:00）
// const job = new cron.CronJob(
//   '0 0 * * 0',
//   checkSpyKD,
//   null,
//   true,
//   'Asia/Taipei'
// );

// // 啟動
// console.log('KD 監測器已啟動，每週檢查 SPY KD 值...');
// job.start();
