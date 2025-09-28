# Google Sheets API 設定指南

## 問題診斷結果

根據測試結果，發現兩個問題：
1. API Key 有 HTTP Referrer 限制，阻止了後端請求
2. Google Sheets API 不支援使用 API Key 進行寫入操作

## 解決方案 1：修改 API Key 設定（推薦）

### 步驟 1：修改 API Key 限制
1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 選擇你的專案
3. 前往「API 和服務」→「憑證」
4. 找到你的 API Key 並點擊編輯
5. 在「應用程式限制」中：
   - 選擇「無」或「IP 位址」
   - 如果選擇 IP 位址，加入你的伺服器 IP
6. 在「API 限制」中：
   - 選擇「限制金鑰」
   - 只選擇「Google Sheets API」
7. 儲存變更

### 步驟 2：設定 Spreadsheet 權限
1. 開啟你的 Google Spreadsheet
2. 點擊右上角「共用」按鈕
3. 設定為「知道連結的使用者可以檢視」
4. 複製 Spreadsheet ID（URL 中的長字串）

### 限制
- 只能讀取資料，無法寫入
- 適合唯讀應用程式

## 解決方案 2：使用 Service Account（完整功能）

如果需要寫入功能，必須使用 Service Account：

### 步驟 1：建立 Service Account
1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 前往「IAM 與管理」→「服務帳戶」
3. 點擊「建立服務帳戶」
4. 填入名稱和描述
5. 建立並下載 JSON 金鑰檔案

### 步驟 2：設定環境變數
```env
# 使用 Service Account
GOOGLE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
```

### 步驟 3：共用 Spreadsheet
1. 將 Service Account 的 email 加入 Spreadsheet 共用權限
2. 設定為「編輯者」權限

## 建議

對於這個專案，建議使用 **解決方案 2（Service Account）**，因為需要寫入功能來：
- 建立和更新規則
- 記錄通知歷史
- 管理股票代號對應

如果只是測試讀取功能，可以先用解決方案 1。