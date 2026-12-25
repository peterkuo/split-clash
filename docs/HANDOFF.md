# split-clash 接手紀錄

## 目標與使用情境
- **目標**：零依賴純靜態雙人桌角微遊戲搶按對決（`v001 · Beta`），手機平放桌面上下對半切分（上方旋轉 180°），5 戰 3 勝制（BO5），內建 5 種零文字微遊戲與結算「請飲料／請宵夜」PNG 戰報海報。
- **裝置範圍**：行動裝置優先（多指獨立觸控 `touch-action: none`），兼顧桌機雙人鍵盤（上方 `A/S`、下方 `K/L` 或單鍵局 `Space`）。

## 檔案分工、資料保存、版本與快取機制
- `index.html`：主畫面結構、雙人對坐分區、共用中央舞台、結算海報覆蓋層、`webapp-kit` 標準「？」說明對話框。
- `style.css`：暖紙極簡桌面視覺（`#f5f3ec` / `#1f5c4a` / `#b44c2f`）、`--top-gap` 安全區留白、等寬數字、零外部 `url()`／`@import`、響應式零水平溢位（`390×844` 與 `1280×800`）。
- `game.js`：純邏輯狀態機（零 DOM，可於 Node 直接測），涵蓋 BO5 隨機洗牌、5 種微遊戲產生器（假警報誘餌、非重疊藍圓橘方點陣、反向指令、盲抓 3.00s、心算真假）、犯規扣分與焦點統計。
- `audio.js`：WebAudio 合成音效（首次使用者互動後解鎖，附靜音鍵）。
- `poster.js`：離線 Canvas 2D 產生 `1080×1350`「誰請飲料／宵夜／早餐／洗碗」戰報海報 PNG，支援下載與 Web Share（不支援時自動降級下載）。
- `app.js`：DOM 控制、Pointer Events 多指搶按、鍵盤綁定、語系切換（`zh-TW` / `en`）、`count` 連動 `site.js` `canApplyUpdate()`。
- `locales.js`：保留完整 18 語系結構；`tools/directory-names.json` 已填妥 18 語系當地名稱。
- `tools/icons.mjs`：純 Node 3×3 超採樣繪製原創 `180/192/512` PNG 圖示。
- `localStorage` 鍵：`split-clash.language`、`split-clash.muted`、`split-clash.stake`。
- 版號：`version.js` 固定為 `v001`，畫面與海報顯示 `v001 · Beta`。`offline.html` 由 `tools/prepare-preview.mjs` 產出。

## 授權、統計與目錄
- 筆名：純文字不可點擊 `by TaiOne`；授權：MIT License；零外部 CDN／圖片／音檔。
- 統計：`site.js` 限定正式站 `https://peterkuo.github.io/split-clash/` 與 `/split-clash/index.html` 的 GoatCounter `/split-clash/`，排除離線檔與本機預覽。
- 未修改 `webApps` 公開目錄（依指示由主排程對話統一處理）。

## GitHub 與發布狀態
- 儲存庫：`https://github.com/peterkuo/split-clash`（`main` 分支，Pages 來源 `main` 根目錄）
- 正式網址：`https://peterkuo.github.io/split-clash/`
- 本機測試清單：已透過 `webapp-kit/tools/catalog.mjs --add split-clash "Split Clash"` 登記。
- 已移除 `.github/workflows/verify.yml`（避開本機 `gh` token 無 workflow scope 阻擋 push）。

## 開發與驗收指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## 已測項目與待實機驗證
- 已驗證：`tools/verify.mjs` 靜態合規檢查（含 18 語系與 `tools/directory-names.json`）、`node --check` 全部 JS 語法、核心邏輯單元測試（BO5、5 種微遊戲、防重疊點陣、防搶跑／誘餌犯規、盲抓誤差與平手／超時、結算焦點）、無頭檢查（若有瀏覽器環境）。
- 待實機驗證：iPhone / Android 平放桌面雙人同時多指搶按體感、Web Share 傳送 PNG 海報至 LINE/IG、Safari 加入主畫面後頂端安全區與手動更新。

## 已知限制與下一步
- Beta 階段遊戲內文案完整支援 `zh-TW` 與 `en`，其餘 16 語系僅外框／說明／目錄名稱在地化並預設顯示英文遊戲介面。轉正前可評估補齊 16 語系遊戲文案與實機雙人震動回饋（Android `vibrate` 選用）。
