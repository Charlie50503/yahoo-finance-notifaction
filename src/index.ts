import { CronJob } from 'cron';
import * as cron from 'cron';
import {
  StockAnalysisConfig,
  StockConfig,
  StockTechnicalAnalysis,
} from './app/stock-technical-analysis';
import { getTodayDate } from './helper/datetime';

// 使用範例
async function main() {
  // 可以輕鬆新增或移除要分析的股票
  const stocks: StockConfig[] = [
    { symbol: 'SPY', name: 'S&P 500 ETF', market: 'US' },
    { symbol: 'QQQ', name: 'Nasdaq 100 ETF', market: 'US' },
    { symbol: 'TLT', name: '20+ Year Treasury Bond ETF', market: 'US' },
    { symbol: 'SHV', name: 'Short Treasury Bond ETF', market: 'US' },
    { symbol: 'SOXX', name: 'Semiconductor ETF', market: 'US' },
    { symbol: '006208.TW', name: '富邦台灣50', market: 'TW' },
    // ... 可以加入更多股票
  ];
  const config: StockAnalysisConfig = {
    startDate: '2020-01-01',
    endDate: getTodayDate(),
    interval: '1wk',
    kdj: {
      periodDays: 9,
      kPeriod: 3,
      dPeriod: 3,
    },
    alert: {
      enabled: true,
      conditions: {
        k: 20,
        d: 20,
      },
    },
  };

  try {
    const analyzer = new StockTechnicalAnalysis(stocks, config);
    const results = await analyzer.analyzeBatch();

    // 輸出分析結果
    console.log('分析結果：');
    results.forEach((result) => {
      console.log(`\n${result.name} (${result.symbol}) - ${result.market}`);
      console.log(`日期: ${new Date(result.date).toLocaleDateString()}`);
      console.log(`K值: ${result.kValue.toFixed(2)}`);
      console.log(`D值: ${result.dValue.toFixed(2)}`);
      console.log(`J值: ${result.jValue.toFixed(2)}`);
    });
    console.log(new Date().getSeconds(),`---------------------------------`);

  } catch (error: any) {
    console.error('分析失敗：', error.message);
  }
}

// 每天台北時間22:35執行（美股開盤 9:30 ET + 約5分鐘延遲）
const openJob = new CronJob(
  '35 22 * * *', // 分鐘 小時 日 月 星期
  main,          // 要執行的函式
  null,          // 完成時回調（可選）
  true,          // 啟動時自動開始
  'Asia/Taipei'  // 設定時區
);

// 每天台北時間05:05執行（美股收盤 16:00 ET + 約5分鐘延遲）
const closeJob = new CronJob(
  '5 5 * * *',
  main,
  null,
  true,
  'Asia/Taipei'
);

job.start();
console.log('KD 監測器已啟動，每週檢查 SPY KD 值...');