# OAuth2 vs Service Account 比較

## 🔍 兩種認證方式的差異

### OAuth2 客戶端認證（Google 官方範例）

#### 適用場景：
- ✅ 前端網頁應用程式
- ✅ 需要用戶授權的應用程式
- ✅ 互動式應用程式
- ✅ 用戶需要控制權限的應用程式

#### 設定需求：
```env
GOOGLE_CLIENT_ID=your-client-id.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
```

#### 優點：
- 🔐 用戶完全控制權限
- 🔄 可以撤銷授權
- 👤 以用戶身份操作
- 📱 適合前端應用程式

#### 缺點：
- ❌ 需要用戶手動授權
- ❌ Token 會過期需要刷新
- ❌ 不適合自動化系統
- ❌ 複雜的授權流程

---

### Service Account 認證（我的實作）

#### 適用場景：
- ✅ 後端伺服器應用程式
- ✅ 自動化系統
- ✅ 排程任務
- ✅ 不需要用戶互動的應用程式

#### 設定需求：
```env
GOOGLE_CLIENT_EMAIL=service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
```

#### 優點：
- 🤖 完全自動化，無需用戶互動
- 🔄 適合排程任務
- 🛡️ 長期有效的認證
- 🚀 簡單的設定流程

#### 缺點：
- 🔑 需要管理私鑰安全性
- 👤 無法以用戶身份操作
- 📊 需要手動共用 Spreadsheet

---

## 🎯 對於你的股票通知系統

### 推薦：Service Account ✅

**原因：**
1. **自動化需求**：系統需要每週自動執行，不能要求用戶授權
2. **後端服務**：這是 Node.js 後端服務，不是前端網頁
3. **排程任務**：需要在特定時間自動運行
4. **無人值守**：系統應該能夠獨立運行

### 如果你堅持使用 OAuth2

我已經為你創建了 `GoogleSheetsOAuth2Repository.ts`，但你需要：

1. **建立 OAuth2 客戶端**：
   - 前往 Google Cloud Console
   - 建立 OAuth2 客戶端 ID
   - 設定重定向 URI

2. **手動授權流程**：
   - 每次啟動都需要用戶授權
   - 或者實作 Token 刷新機制

3. **更新環境變數**：
   ```env
   GOOGLE_CLIENT_ID=your-client-id.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
   ```

4. **修改 dependencies.ts**：
   ```typescript
   const ruleRepository = new GoogleSheetsOAuth2Repository(
     GOOGLE_SHEETS_SPREADSHEET_ID,
     GOOGLE_CLIENT_ID,
     GOOGLE_CLIENT_SECRET
   );
   ```

---

## 🔄 如何切換到 OAuth2

如果你想使用 OAuth2 方式，執行以下步驟：

### 1. 建立 OAuth2 客戶端
1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 前往「API 和服務」→「憑證」
3. 點擊「建立憑證」→「OAuth 客戶端 ID」
4. 選擇「桌面應用程式」
5. 下載 JSON 檔案

### 2. 更新環境變數
```env
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnop
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
```

### 3. 修改 dependencies.ts
```typescript
import { GoogleSheetsOAuth2Repository } from '../repositories/GoogleSheetsOAuth2Repository';

// 在 setupDependencies 函數中
const ruleRepository = new GoogleSheetsOAuth2Repository(
  GOOGLE_SHEETS_SPREADSHEET_ID!,
  GOOGLE_CLIENT_ID!,
  GOOGLE_CLIENT_SECRET!
);
```

### 4. 處理授權流程
第一次運行時，系統會顯示授權 URL，你需要：
1. 複製 URL 到瀏覽器
2. 授權應用程式
3. 複製授權碼
4. 設定環境變數 `GOOGLE_AUTH_CODE`
5. 重新啟動應用程式

---

## 💡 建議

對於你的使用案例（自動化股票通知系統），我強烈建議繼續使用 **Service Account** 方式，因為：

1. **更適合自動化**：無需用戶互動
2. **更穩定**：不會因為 Token 過期而中斷
3. **更簡單**：設定一次就能長期使用
4. **更安全**：私鑰可以安全地儲存在伺服器上

如果你有特殊需求必須使用 OAuth2，我已經提供了完整的實作，你可以按照上述步驟切換。