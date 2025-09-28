# Google Service Account 設定指南

## 🎯 目標
設定 Google Service Account 來獲得 Google Sheets 的完整讀寫權限。

## 📋 步驟

### 1. 建立 Google Cloud 專案
1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 建立新專案或選擇現有專案
3. 記下專案 ID

### 2. 啟用 Google Sheets API
1. 在 Google Cloud Console 中，前往「API 和服務」→「程式庫」
2. 搜尋「Google Sheets API」
3. 點擊並啟用 API

### 3. 建立 Service Account
1. 前往「IAM 與管理」→「服務帳戶」
2. 點擊「建立服務帳戶」
3. 填入服務帳戶詳細資訊：
   - **名稱**：`stock-alert-service`
   - **描述**：`Service account for stock alert system`
4. 點擊「建立並繼續」
5. 跳過角色設定（點擊「繼續」）
6. 點擊「完成」

### 4. 建立並下載金鑰
1. 在服務帳戶列表中，點擊剛建立的服務帳戶
2. 前往「金鑰」分頁
3. 點擊「新增金鑰」→「建立新金鑰」
4. 選擇「JSON」格式
5. 點擊「建立」並下載 JSON 檔案

### 5. 設定環境變數
從下載的 JSON 檔案中提取以下資訊：

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "stock-alert-service@your-project.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  ...
}
```

將以下資訊加入 `.env` 檔案：

```env
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
GOOGLE_CLIENT_EMAIL=stock-alert-service@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
```

⚠️ **重要**：`GOOGLE_PRIVATE_KEY` 必須包含完整的私鑰，包括 `-----BEGIN PRIVATE KEY-----` 和 `-----END PRIVATE KEY-----` 標記。

### 6. 建立並設定 Google Spreadsheet
1. 建立新的 Google Spreadsheet
2. 複製 Spreadsheet ID（URL 中的長字串）
   - 例如：`https://docs.google.com/spreadsheets/d/1ELtvtMnfJwkj6YIbsDBbsQcUH83F6M7BXe4jFlsNIwQ/edit`
   - ID 是：`1ELtvtMnfJwkj6YIbsDBbsQcUH83F6M7BXe4jFlsNIwQ`
3. 點擊右上角「共用」按鈕
4. 將 Service Account 的 email 加入共用權限：
   - 輸入：`stock-alert-service@your-project.iam.gserviceaccount.com`
   - 權限設定為：**編輯者**
5. 點擊「傳送」

### 7. 測試連接
執行測試腳本來驗證設定：

```bash
npm run test:service-account
```

如果設定正確，你應該會看到：
```
✅ Repository initialized successfully
✅ Successfully read 0 rules
✅ Successfully created test rule: xxx-xxx-xxx
✅ Successfully updated test rule
✅ Successfully deleted test rule
🎉 All tests passed! Service Account is working correctly.
```

### 8. 初始化 Google Sheets
執行初始化腳本來建立必要的工作表：

```bash
npm run init:sheets
```

### 9. 啟動應用程式
```bash
npm run dev
```

## 🔧 故障排除

### 錯誤：403 Forbidden
- 確認 Service Account email 已加入 Spreadsheet 共用權限
- 確認權限設定為「編輯者」
- 檢查 Google Sheets API 是否已啟用

### 錯誤：404 Not Found
- 檢查 Spreadsheet ID 是否正確
- 確認 Spreadsheet 存在且可存取

### 錯誤：Invalid private key
- 確認私鑰格式正確，包含完整的 BEGIN/END 標記
- 檢查私鑰中的 `\n` 字符是否正確轉義

### 錯誤：Invalid client email
- 確認 client_email 從 JSON 檔案中正確複製
- 檢查 email 格式是否正確

## 🔒 安全性建議

1. **不要將 JSON 金鑰檔案提交到版本控制**
2. **定期輪換 Service Account 金鑰**
3. **只給予必要的最小權限**
4. **在生產環境中使用環境變數或密鑰管理服務**

## 📝 範例 .env 檔案

```env
NODE_ENV=development
PORT=3000

# Google Sheets Configuration (Service Account)
GOOGLE_SHEETS_SPREADSHEET_ID=1ELtvtMnfJwkj6YIbsDBbsQcUH83F6M7BXe4jFlsNIwQ
GOOGLE_CLIENT_EMAIL=stock-alert-service@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"

# Email Notification Configuration
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password
MAIL_FROM="Stock Alerts <alerts@example.com>"
MAIL_TO="recipient@example.com"

# Provider Configuration
PRICE_PROVIDER=YAHOO
FNG_CACHE_TTL_MIN=45
VIX_SYMBOL=^VIX
DEFAULT_COOLDOWN_HOURS=24
```