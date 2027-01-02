<img src="public/logos/logo128.png" width="72" alt="ame-yuki-tab 圖示：雨夜與雪日之間的一把紅傘">

# ame-yuki-tab

把每一個新分頁變成一扇窗：深色主題是雨夜，淺色主題是雪日；窗邊是時鐘、日期和 Google 搜尋，右側是每天要看的開發、AI 與設計內容。

改作自 [medyo/hackertab.dev](https://github.com/medyo/hackertab.dev) 2.1.2，與原專案沒有隸屬關係。

| 雨夜（深色） | 雪日（淺色） |
| --- | --- |
| ![雨夜主題：左側是雨中街景與時鐘，右側是文章分欄](demo/rain.jpg) | ![雪日主題：左側是下雪的街景與時鐘，右側是文章分欄](demo/snow.jpg) |

## 和原版不一樣的地方

- **窗景**：左側是即時繪製的街景，有水滴、霧氣和雪，滑鼠滑過可以擦開霧氣。視窗寬度 1024px 以上才會出現；系統設為減少動態效果時會停在靜止畫面。
- **問 Google**：搜尋列預設用 Google 搜尋。也可以在「設定 → 搜尋列」改成 ChatGPT、Claude、Mistral、Perplexity、Grok，或加入自己的網址。
- **沒有廣告和推廣**：廣告、贊助按鈕、更新日誌和初次導覽的程式都已移除，開啟文章時也不會在網址加上來源標記。
- **內建來源**：Hacker News、GitHub、Simon Willison、Spoon & Tamago、iThome、Sidebar、Codrops、Dezeen。可以在設定裡增減，或加入自己的 RSS。
- **繁體中文介面**：日期直排，內文使用 Zen Kaku Gothic New，時鐘使用 Zen Old Mincho。

## 安裝到 Chrome

需要 Node.js 22.12 以上、Yarn 1.22、`jq` 和 `zip`。

```bash
git clone https://github.com/Playground-by-Linus/ame-yuki-tab.git
cd ame-yuki-tab
yarn
VITE_API_URL=https://api.hackertab.dev/ yarn build:chrome
```

1. 打開 `chrome://extensions`，開啟右上角的「開發人員模式」。
2. 按「載入未封裝項目」，選擇 `dist/chrome` 資料夾。
3. 開一個新分頁。

`yarn build:chrome` 也會產生 `chrome_extension.zip`，可以搬到其他電腦解壓縮後載入。

## 開發

在專案根目錄建立 `.env`：

```dotenv
VITE_API_URL=https://api.hackertab.dev/
VITE_BUILD_TARGET=web
```

```bash
yarn start         # 開發伺服器
npx tsc --noEmit   # 型別檢查
```

| 想改什麼 | 檔案 |
| --- | --- |
| 窗景的畫面與配色 | `src/features/window/scene/WindowScene.ts` |
| 窗景出現的最小寬度 | `src/features/window/hooks/useWindowPanelVisible.ts` |
| 搜尋列的引擎 | `src/config/SearchEngines.ts` |
| 內建 RSS 與預設順序 | `src/config/defaultSources.ts` |
| 介面配色 | `src/assets/variables.css` |

在 `src/config/defaultSources.ts` 加入新的 RSS 時，也要把網站加進 `public/base.manifest.json` 的 `host_permissions`，擴充功能才能直接讀取；沒有加的話會改由原作者的伺服器代為讀取。

## 資料從哪裡來

| 內容 | 來源 |
| --- | --- |
| 內建與自訂的 RSS | 直接向各網站讀取；讀不到時改由 `api.hackertab.dev` 代讀 |
| Hacker News | 直接讀官方公開 API |
| GitHub 熱門專案 | 直接讀 `github.com/trending`；讀不到時改用 GitHub 搜尋 API |
| 其他內建欄位、推薦牆 | 原作者的 `api.hackertab.dev` |
| 「主題」設定的清單 | 原作者的 `api.hackertab.dev` |

原作者的服務停止時，後兩項會讀不到內容。

使用統計、錯誤回報和登入的程式還在，但需要各自的金鑰才會運作；依上面的指令建置時沒有金鑰，所以不會送出資料，也不能登入。

## 授權與致謝

- 原始專案 [Hackertab](https://github.com/medyo/hackertab.dev) 由 [@medyo](https://github.com/medyo) 製作與維護，以 [Apache License 2.0](LICENSE) 授權；這個改作版沿用相同授權。
- 字型 Zen Kaku Gothic New 與 Zen Old Mincho 以 SIL Open Font License 1.1 授權，全文在 [`public/licenses`](public/licenses)。
