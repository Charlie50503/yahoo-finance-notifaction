# 股票買進時間點通知器 (Stock Buy Signal Alert System)

基於技術分析指標（KDJ、回檔、市場情緒）的股票買進時機通知系統，採用 DDD/OOAD 架構設計。

## 🎯 功能特色

- **多重條件判斷**：KDJ 指標 + 回檔分析 + 市場情緒（Fear & Greed Index, VIX）
- **自動化掃描**：每週收盤後自動執行，支援手動觸發
- **智能通知**：Email 通知，支援冷卻機制避免重複通知
- **資料儲存**：Google Sheets 作為資料庫，支援規則管理和歷史記錄
- **回測功能**：提供簡版回測 API 進行策略驗證
- **RESTful API**：完整的 CRUD 操作和 Swagger 文件

## 📋 預設監控標的

- `006208` (富邦台50)
- `QQQ` (Nasdaq 100 ETF)
- `SOXX` (半導體 ETF)
- `VOO` (S&P 500 ETF)
- `VT` (全世界股票 ETF)
- `00675L` (富邦NASDAQ正2)

## 🏗️ 系統架構

```
src/
├── domain/           # 領域層
│   ├── entities/     # 實體定義
│   ├── repositories/ # 儲存庫介面
│   └── services/     # 領域服務介面
├── application/      # 應用層
│   ├── usecases/     # 使用案例
│   └── services/     # 應用服務
├── infrastructure/   # 基礎設施層
│   ├── providers/    # 外部資料提供者
│   ├── repositories/ # 儲存庫實作
│   ├── services/     # 基礎設施服務
│   ├── scheduler/    # 排程器
│   └── config/       # 配置
└── interface/        # 介面層
    ├── controllers/  # 控制器
    └── routes/       # 路由定義
```

## 🚀 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 環境設定

複製環境變數範例檔案：

```bash
cp .env.sample .env
```

編輯 `.env` 檔案，填入必要的配置：

```env
# Google Sheets 配置
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
GOOGLE_SHEETS_API_KEY=your-google-sheets-api-key

# Email 配置
MAIL_HOST=smtp.gmail.com
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password
MAIL_TO=recipient@example.com
```

### 3. Google Sheets 設定

#### 取得 Google Sheets API Key

1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 建立新專案或選擇現有專案
3. 啟用 Google Sheets API：
   - 前往「API 和服務」→「程式庫」
   - 搜尋「Google Sheets API」並啟用
4. 建立 API 金鑰：
   - 前往「API 和服務」→「憑證」
   - 點擊「建立憑證」→「API 金鑰」
   - 複製產生的 API 金鑰

#### 建立 Google Spreadsheet

1. 建立新的 Google Spreadsheet
2. 設定為「知道連結的使用者」可以檢視（或編輯）
3. 複製 Spreadsheet ID（URL 中的長字串）
4. 執行初始化腳本建立工作表：
   ```bash
   npm run init:sheets
   ```
5. 系統會自動建立三個工作表：
   - `rules`：規則設定
   - `alerts_log`：通知記錄
   - `symbols_map`：股票代號對應

### 4. 啟動應用程式

開發模式：
```bash
npm run dev
```

生產模式：
```bash
npm run build
npm start
```

### 5. 驗證安裝

- 健康檢查：http://localhost:3000/api/healthz
- API 文件：http://localhost:3000/docs
- 手動掃描：`POST http://localhost:3000/api/run/scan`

## 📊 API 端點

### 健康檢查
- `GET /api/healthz` - 系統狀態檢查

### 規則管理
- `GET /api/rules` - 取得所有規則
- `GET /api/rules/:id` - 取得特定規則
- `POST /api/rules` - 建立新規則
- `PUT /api/rules/:id` - 更新規則
- `DELETE /api/rules/:id` - 刪除規則

### 掃描操作
- `POST /api/run/scan` - 立即執行掃描

### 回測
- `GET /api/backtest?symbol=QQQ&weeks=52&drawdownPct=15` - 執行回測

## 🧪 測試

執行單元測試：
```bash
npm test
```

執行測試並監控變更：
```bash
npm run test:watch
```

## 📈 觸發條件說明

### KDJ 指標
- 使用週線資料計算（9,3,3 參數）
- 當 %K ≤ 25 時觸發（可自訂門檻）

### 回檔條件
- 基於近 52 週最高價計算
- 當回檔幅度 ≥ 15%（可自訂）時觸發

### 市場情緒
- **Fear & Greed Index** < 40 或
- **VIX** > 30
- 採用 OR 邏輯（任一條件成立即可）

### 冷卻機制
- 同一股票的相同觸發類型在 24 小時內不重複通知

## 🔧 配置選項

### 規則設定範例

```json
{
  "symbol": "QQQ",
  "normalized": "QQQ",
  "market": "US",
  "enabled": true,
  "kdThresholdK": 25,
  "drawdownPct": 15,
  "drawdownWindow": "52w",
  "sentimentMode": "OR",
  "fngEnabled": true,
  "fngThreshold": 40,
  "vixEnabled": true,
  "vixThreshold": 30,
  "cooldownHours": 24
}
```

### 排程設定
- 預設：每週五 UTC 21:30（美股收盤後 30 分鐘）
- 可透過環境變數調整或使用手動觸發

## ⚠️ 風險與限制

### 已知風險
1. **Yahoo Finance API 非官方**：可能不穩定，已實作重試機制
2. **Fear & Greed Index 資料源**：目前使用模擬資料，需實作實際爬取
3. **週線資料重繪**：使用收盤價計算，避免盤中資料變動
4. **Google Sheets 配額**：實作節流機制，避免超出 API 限制
5. **時區處理**：統一使用 UTC 時間，需注意各市場交易時間

### 緩解方案
- 實作快取機制減少 API 呼叫
- 提供多個資料源備援
- 加入錯誤處理和重試邏輯
- 定期備份 Google Sheets 資料

## 🛠️ 開發指南

### 新增通知通道

1. 實作 `INotificationService` 介面
2. 在 `dependencies.ts` 中註冊新服務
3. 更新環境變數配置

範例：Telegram 通知
```typescript
export class TelegramNotificationService implements INotificationService {
  async sendAlert(data: NotificationData): Promise<void> {
    // 實作 Telegram Bot API 呼叫
  }
}
```

### 新增資料提供者

1. 實作 `IPriceProvider` 或 `ISentimentProvider` 介面
2. 在配置中切換提供者

### 擴展觸發條件

1. 在 `ScanUseCase` 中新增條件檢查邏輯
2. 更新 `Rule` 實體定義
3. 修改 Google Sheets schema

## 📝 部署建議

### Docker 部署
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
CMD ["npm", "start"]
```

### 環境變數安全
- 使用 Docker secrets 或 Kubernetes secrets
- 避免在程式碼中硬編碼敏感資訊
- 定期輪換 API 金鑰

### 監控建議
- 設定健康檢查端點監控
- 記錄關鍵操作日誌
- 設定錯誤通知機制

## 🔮 後續優化路線圖

### 短期目標
- [ ] 實作真實的 Fear & Greed Index 爬取
- [ ] 新增 Telegram/Slack 通知支援
- [ ] 完善錯誤處理和重試機制
- [ ] 新增更多技術指標（RSI、MACD）

### 中期目標
- [ ] Web 管理介面
- [ ] 更詳細的回測功能
- [ ] 支援更多資料源（Finnhub、Alpha Vantage）
- [ ] 新增資料庫支援（PostgreSQL、MongoDB）

### 長期目標
- [ ] 機器學習預測模型整合
- [ ] 多策略組合管理
- [ ] 即時資料流處理
- [ ] 行動應用程式

## 📄 授權

ISC License

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

---

**免責聲明**：本系統僅供教育和研究用途，不構成投資建議。投資有風險，請謹慎決策。