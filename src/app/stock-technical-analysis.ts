import yahooFinance from 'yahoo-finance2';
import {
  HistoricalHistoryResult,
  HistoricalOptions,
} from 'yahoo-finance2/dist/esm/src/modules/historical';
import { calculateKDJ } from '../helper/calculate-kdj';
import { sendEmailAlert } from '../helper/send-mail';
/**
 * 定義單一股票的設定介面
 */
export interface StockConfig {
  symbol: string; // 股票代號
  market: string; // 市場別（選填）
  name: string; // 股票名稱（選填）
}

/**
 * 定義股票分析的設定介面
 */
export interface StockAnalysisConfig {
  startDate: string; // 開始日期
  endDate: string; // 結束日期
  interval: '1d' | '1wk' | '1mo'; // 資料間隔
  kdj: {
    periodDays: number; // RSV期間
    kPeriod: number; // K值期間
    dPeriod: number; // D值期間
  };
  alert: {
    enabled: boolean; // 是否啟用警報
    conditions: {
      k: number; // K值警報條件
      d: number; // D值警報條件
    };
  };
}

/**
 * 分析結果介面
 */
export interface AnalysisResult {
  symbol: string;
  name: string;
  market: string;
  date: string;
  kValue: number;
  dValue: number;
  jValue: number;
}

export interface StockAlert {
  symbol: string;
  name: string;
  date: string;
  kValue: number;
  dValue: number;
  jValue: number;
}

/**
 * 股票技術分析類別
 */
export class StockTechnicalAnalysis {
  private stocks: StockConfig[];
  private config: StockAnalysisConfig;

  constructor(stocks: StockConfig[], config: StockAnalysisConfig) {
    this.stocks = stocks;
    this.config = config;
  }

  /**
   * 執行批次分析
   */
  async analyzeBatch(): Promise<AnalysisResult[]> {
    const results: AnalysisResult[] = [];
    const errors: { symbol: string; error: string }[] = [];

    // 使用 Promise.all 並行處理多個股票
    await Promise.all(
      this.stocks.map(async (stock) => {
        try {
          const result = await this.analyzeStock(stock);
          results.push(result);
        } catch (error: any) {
          errors.push({
            symbol: stock.symbol,
            error: error.message,
          });
        }
      })
    );

    // 如果有錯誤，將它們記錄下來
    if (errors.length > 0) {
      console.error('部分股票分析失敗：', errors);
    }
    // 加入這行
    await this.handleAlerts(results);
    return results;
  }

  /**
   * 分析單一股票
   */
  private async analyzeStock(stock: StockConfig): Promise<AnalysisResult> {
    const data = await this.fetchStockData(stock.symbol);
    const result = await this.calculateIndicators(data, stock);
    return result;
  }

  /**
   * 取得股票歷史資料
   */
  private async fetchStockData(
    symbol: string
  ): Promise<HistoricalHistoryResult> {
    const queryOptions: HistoricalOptions = {
      period1: this.config.startDate,
      period2: this.config.endDate,
      interval: this.config.interval,
    };

    const data = await yahooFinance.historical(symbol, queryOptions);

    if (!data || data.length < 20) {
      throw new Error('無法獲取足夠的數據進行分析');
    }

    return data;
  }

  /**
   * 計算技術指標
   */
  private async calculateIndicators(
    data: HistoricalHistoryResult,
    stock: StockConfig
  ): Promise<AnalysisResult> {
    const closePrices = data.map((d) => d.close);
    const highPrices = data.map((d) => d.high);
    const lowPrices = data.map((d) => d.low);

    const kdjResult = calculateKDJ({
      highPrices,
      lowPrices,
      closePrices,
      ...this.config.kdj,
    });

    return {
      symbol: stock.symbol,
      name: stock.name,
      market: stock.market,
      date: data[data.length - 1].date.toISOString(),
      kValue: kdjResult.kValues[kdjResult.kValues.length - 1],
      dValue: kdjResult.dValues[kdjResult.dValues.length - 1],
      jValue: kdjResult.jValues[kdjResult.jValues.length - 1],
    };
  }
  // 在 StockTechnicalAnalysis 類別中
  private async handleAlerts(results: AnalysisResult[]): Promise<void> {
    if (this.config.alert.enabled) {
      await this.sendKDJAlert(results);
    }
  }
  /**
   * 處理警報
   */
  private async sendKDJAlert(results: StockAlert[]): Promise<void> {
    // 建立 HTML 表格內容
    const tableRows = results
      .map(
        (result) => `
      <tr>
        <td>${result.name} (${result.symbol})</td>
        <td>${new Date(result.date).toLocaleDateString()}</td>
        <td>${result.kValue.toFixed(2)}</td>
        <td>${result.dValue.toFixed(2)}</td>
        <td>${result.jValue.toFixed(2)}</td>
      </tr>
    `
      )
      .join('');
    const htmlContent = /*html*/ `
        <h2>股票 KDJ 指標分析結果</h2>
        <table border="1" style="border-collapse: collapse; width: 100%;">
          <thead>
            <tr>
              <th>股票</th>
              <th>日期</th>
              <th>K值</th>
              <th>D值</th>
              <th>J值</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      `;
    // 發送郵件
    await sendEmailAlert('股票 KDJ 指標分析通知', htmlContent);
  }
}
