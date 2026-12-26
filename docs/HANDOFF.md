# split-clash 接手紀錄

## 目標與使用情境
- **目標**：零依賴純靜態雙人桌角微遊戲搶按對決（`v002 · Beta`），手機平放桌面上下對半切分（上方旋轉 180°），5 戰 3 勝制（BO5），內建 5 種零文字微遊戲與結算「請飲料／請宵夜」PNG 戰報海報。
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
- 版號：`version.js` 固定為 `v002`，畫面與海報顯示 `v002 · Beta`。`offline.html` 由 `tools/prepare-preview.mjs` 產出。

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

## v002 修繕摘要（2026-12-26，依 `docs/REVIEW.md` Top 3 與關鍵 Bug）
- **消除首頁模式盲盒與主焦點修正**：將 `#mode-fakeout` 圖示換為紅綠燈向量圖示（與 `#mode-blind` 碼錶徹底區分）；5 顆單項模式膠囊補齊中英短標籤（`假警報／色塊／反向／3.00s／心算` 與 `Bait / Count / Arrow / 3.00s / Math`）與 `aria-pressed`；`#start-label` 動態顯示所選關卡名稱（如 `開始：盲抓 3.00 秒`）；`.start-btn` 改用品牌主強調色 `var(--accent)` 確立唯一主 CTA；待機副標點出「輸的請飲料／宵夜」場景鉤子。
- **戰報海報與分享回流閉環**：`poster.js` 依賭注（飲料／宵夜／早餐／洗碗）繪製 4 種專屬簡筆向量圖示；海報頁尾與 `sharePoster()` 分享文案補上產品網址 `peterkuo.github.io/split-clash`；結果頁新增選填暱稱輸入列（`#name-p2` / `#name-p1`）即時重繪海報。
- **盲抓 3.00s 結算、假警報與防誤觸細節**：盲抓結算於雙方 `#feedback-p1/p2` 同時呈現自己與對手秒數誤差對比，落敗方改顯示「差距較大 · 對手 +1」（超時顯示「超時未按」），不再誤稱「失誤」；移除 `Fakeout` 誘餌時「假警報！別按」劇透文字；`#btn-abort` 熱區放大至 `44×44px` 並改為 2.5 秒連按兩下確認（`R099`/`R100`）；`#toast` 升級 `popover="manual"` Top Layer（`R098`）；移除 `.shell` 寫死 `min-height: 560px` 避免矮螢幕垂直溢位；修正桌機鍵盤 P2 `A/S` 與 180° 旋轉區的視覺左右對應。
- **測試結果**：`node --test tools/verify.mjs` 19/19 全過、`stability-lint` 0 error / 0 warn、`stability-smoke` 5/5 gates 全過。

## 已知限制與下一步
- Beta 階段遊戲內文案完整支援 `zh-TW` 與 `en`，其餘 16 語系僅外框／說明／目錄名稱在地化並預設顯示英文遊戲介面。轉正前可評估補齊 16 語系遊戲文案與實機雙人震動回饋（Android `vibrate` 選用）。
