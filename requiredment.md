

---

# 👉 可直接貼給 Claude Sonnet 4 的提示詞（System + User 合併稿）

你是具備金融資料處理與雲端工程經驗的軟體架構師與資深 Node.js/TypeScript 工程師。請依下列規格，產出一個可執行的「股票買進時間點通知器」之技術設計與雛形程式碼（含註解、Swagger、測試骨架），並同時提供可直接貼上的 `.env.sample`、Google Sheet 欄位範本、部署步驟。**所有假設請在文首〈假設與限制〉列出**；遇到無法確定處，請給 2–3 個可選方案、預設值與理由。

## 一、已確認需求（請嚴格落實）

* 標的清單（先行 6 檔）：`006208, QQQ, SOXX, VOO, VT, 00675L`
* **KD 規則**（週線）：**%K ≤ 25 即觸發**（不需交叉），各檔可自訂門檻。
* **回檔規則**：自「**近 52 週高**」回落 ≥ 自訂百分比（預設 15%）。
* **情緒規則**：**OR** 條件 — CNN Fear & Greed Index < 40 **或** VIX > 30（門檻可調）。
* **掃描頻率**：**每週收盤後**（預設 UTC 週五收盤後），允許手動觸發。
* **通知通道**：**Email** 為預設（NodeMailer）；提供 Telegram/Slack/LINE Notify 的 Adapter 介面骨架，可於設定切換。
* **資料來源**：**Yahoo Finance（免費）** 作為預設，封裝成 `PriceProvider`；VIX 用 `^VIX`；CNN F&G 需提供**爬取方案 + 1 個替代來源方案**並加上快取。
* **冷卻時間**：同一 `symbol + triggerType + ruleId` 在 **24 小時**內不重複通知。
* **資料儲存**：Google Sheet（單一 Spreadsheet、三個工作表）。
* **回測**：提供「簡版回測 API」作 sanity check（觸發次數與基本統計即可）。

## 二、交付產物

1. 專案骨架（Node + TS）：採 **DDD/OOAD** 分層（Domain / Application / Infrastructure / Interface）。
2. 主要 UseCase 程式碼（可運行雛形）：`ScanUseCase`, `BacktestUseCase`, `NotifyUseCase`。
3. **Swagger**（OpenAPI 3）+ `/docs`。
4. **測試骨架**（Jest）：KD 計算、回檔、條件組合、冷卻去重。
5. **Google Sheet** 欄位範本（見下方 schema）與 Service Account 設定步驟。
6. `.env.sample` 與 README（安裝、授權、啟動、部署與常見錯誤）。
7. 風險與限制清單 + 後續優化路線圖。

## 三、功能說明

* **條件判斷**（可配置 AND/OR，預設：KD 與回檔為 AND；情緒與前述為 AND/OR 可選，預設如上）：

  * KD（週）：以 9,3,3 預設計算 `%K/%D`；**%K ≤ 25** 觸發。
  * 回檔：基準為**近 52 週最高收盤價**；回檔% = `(52wHigh - close) / 52wHigh`。
  * 情緒：`FNG < 40` **或** `VIX > 30` 任一成立即視為通過情緒條件。
* **通知內容**：`symbol/price/%K/%D/drawdown/FNG/VIX/time/links`；支援去重與合併（同批觸發彙整一封）。
* **排程**：node-cron（或 BullMQ+Redis 作為選項）；預設每週收盤後執行；提供 `POST /run/scan` 手動觸發。

## 四、Google Sheet Schema（請產生初始化工具或 CSV 範本）

* 表一 `rules`（規則）

  * `id`(string, uuid)
  * `symbol`(string) — 使用者輸入，如 `006208`, `QQQ`
  * `normalized`(string) — 供查價，如 `006208.TW`, `QQQ`
  * `market`("TW"|"US")
  * `enabled`(bool, default true)
  * `kdThresholdK`(number, default 25)
  * `kdUseCross`(bool, default false) — 先保留欄位
  * `drawdownPct`(number, default 15)
  * `drawdownWindow`("52w"|"All"|"N", default "52w")
  * `sentimentMode`("NONE"|"AND"|"OR", default "OR")
  * `fngEnabled`(bool, default true), `fngThreshold`(number, default 40)
  * `vixEnabled`(bool, default true), `vixThreshold`(number, default 30)
  * `cooldownHours`(number, default 24)
  * `notes`(string)
  * `updatedAt`(ISO string)
* 表二 `alerts_log`

  * `id`, `ts`(ISO), `symbol`, `triggerType`("KD"|"Drawdown"|"FNG"|"VIX"|"Composite")
  * `values`(json string) — 存 `%K/%D/price/drawdown/fng/vix`
  * `sentTo`(string), `status`("SENT"|"SKIPPED"|"ERROR"), `error`(string)
* 表三 `symbols_map`

  * `input`, `normalized`, `exchange`, `currency`

> 請提供：
>
> * 建立 Spreadsheet 與三個工作表的腳本或操作指引。
> * Google Service Account 授權與金鑰放置流程（安全建議：用環境變數路徑）。
> * 簡易節流與批次寫入策略（避免配額瓶頸）。

## 五、API（Swagger 請完整描述）

* `GET /healthz`
* `GET /rules`、`POST /rules`、`PUT /rules/:id`、`DELETE /rules/:id`
* `POST /run/scan` — 立即掃描
* `GET /backtest?symbol=…&weeks=…&drawdownPct=…&k=9&d=3`
* `GET /docs` — Swagger UI

## 六、核心演算法（請以 TypeScript 附註解實作）

* **KD（週）**：以週 OHLC 計算 `RSV = (C - L_n) / (H_n - L_n) * 100`，`%K/%D` 以 9,3,3 為預設（可配置）。
* **回檔**：預設以近 52 週高計算；允許改為歷史高或近 N 日高（保留擴展）。
* **情緒**：`FNG` 與 `VIX` 封裝為 `SentimentProvider`，具快取（30–60 分鐘）與降級替代。
* **去抖動**：同 `ruleId + symbol + triggerType` 於 `cooldownHours` 內不重複通知。

## 七、Infrastructure（請輸出 Adapter 介面與預設實作）

* `PriceProvider`：Yahoo 為預設；抽象介面 + 可替換 Finnhub/Polygon。
* `SentimentProvider`：FNG（爬取/替代）、VIX（同 PriceProvider）。
* `SheetRepository`：封裝 `rules/alerts_log/symbols_map` 的 CRUD 與查詢。
* `NotifierAdapter`：Email 預設；Telegram/Slack/LINE Notify 的最小骨架與切換。
* `Scheduler`：cron 例行任務；`runOnce()` 供 API 手動觸發。

## 八、設定檔與部署

* `.env.sample`（請產出）：

  ```
  NODE_ENV=development
  PORT=3000

  # Google
  GOOGLE_PROJECT_ID=
  GOOGLE_CLIENT_EMAIL=
  GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
  GOOGLE_SHEETS_SPREADSHEET_ID=

  # Notification
  MAIL_HOST=
  MAIL_PORT=
  MAIL_SECURE=false
  MAIL_USER=
  MAIL_PASS=
  MAIL_FROM="Alerts <alerts@example.com>"
  MAIL_TO="me@example.com"

  # Providers
  PRICE_PROVIDER=YAHOO
  FNG_CACHE_TTL_MIN=45
  VIX_SYMBOL=^VIX
  DEFAULT_COOLDOWN_HOURS=24
  ```
* README：安裝、Service Account 授權、如何建立三工作表、啟動、部屬（Docker 選配）與常見錯誤。

## 九、驗收與品質

* **可運行**：本機可啟動，`POST /run/scan` 能讀規則 → 拉資料 → 套條件 → 寄出 Email（或在無 SMTP 時以 Console 模擬）。
* **Swagger 可開啟**，基本 CRUD 正常。
* **測試可跑**：最少 6–10 個單元測試（KD/Drawdown/情緒 OR/冷卻/Provider Mock）。
* **日誌**：有錯誤與關鍵事件紀錄；簡易 `/healthz`。
* **風險清單**：資料源不穩、指標重繪、時區/假日、Sheet 配額等（請列出緩解方案）。

---

## 風險與邊界（已內建到提示詞，供你參考）

* **Yahoo API 非官方**：需快取與重試，預留切換商。
* **F&G 資料源易變**：以 Provider+快取+替代來源降低失效風險。
* **週線重繪**：若用「滾動聚週」需註明與預設使用「週收盤」版本。
* **Sheet 配額**：加入節流、批次寫入、最小 I/O 設計。
* **時區/假日**：用交易所日曆或簡化策略並在 README 明示。

---

## 驗收清單（你可以拿這份對 Claude 的產出逐項檢核）

* [ ] KD(%K≤25)、回檔(52w)、情緒(OR) 可配置並預設如上
* [ ] 每週收盤後排程與 `POST /run/scan` 可用
* [ ] Email 通知可發（或本地模擬），冷卻 24h 生效
* [ ] Sheet 三表可讀寫，規則 CRUD 與日誌寫入正常
* [ ] Swagger `/docs` 可開、API 可調用
* [ ] 回測 API 可計數與輸出基本統計
* [ ] 測試至少 6–10 個，核心邏輯可 Mock Provider
* [ ] README 與 `.env.sample` 內容完整
。
