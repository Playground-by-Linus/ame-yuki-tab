# 雨雪新分頁 ame-yuki-tab

把每一個新分頁變成一扇窗：深色主題是雨夜，淺色主題是雪日；窗邊是時鐘、日期和 Google 搜尋，右側是每天要看的開發、AI 與設計內容。

這是 [medyo/hackertab.dev](https://github.com/medyo/hackertab.dev) 2.1.2 的個人改作版，不是官方版本。安裝後在瀏覽器裡顯示的名稱是「Hackertab 個人版」。

| 雨夜（深色） | 雪日（淺色） |
| --- | --- |
| ![雨夜主題：左側是雨中街景與時鐘，右側是文章分欄](demo/rain.jpg) | ![雪日主題：左側是下雪的街景與時鐘，右側是文章分欄](demo/snow.jpg) |

## 和原版不一樣的地方

- **窗景**：左側是即時繪製的街景，有水滴、霧氣和雪，滑鼠滑過可以擦開霧氣。視窗寬度 1024px 以上才會出現；系統設為減少動態效果時會停在靜止畫面。
- **問 Google**：搜尋列預設用 Google 搜尋。也可以在「設定 → 搜尋列」改成 ChatGPT、Claude、Mistral、Perplexity、Grok，或加入自己的網址。
- **沒有廣告**：不顯示廣告，也不向廣告伺服器送出請求。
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

在 `src/config/defaultSources.ts` 加入新的 RSS 時，也要把網站加進 `public/base.manifest.json` 的 `host_permissions`，擴充功能才能直接讀取；沒有加的話會改由 Hackertab 的伺服器代為讀取。

## 資料從哪裡來

Hacker News、GitHub 等內容仍由原作者的 Hackertab API（`api.hackertab.dev`）提供，不在這個 repo 裡。那個服務停止時，這些欄位會讀不到內容。

## 授權與致謝

- 原始專案 [Hackertab](https://github.com/medyo/hackertab.dev) 由 [@medyo](https://github.com/medyo) 製作與維護，以 [Apache License 2.0](LICENSE) 授權；這個改作版沿用相同授權。
- 字型 Zen Kaku Gothic New 與 Zen Old Mincho 以 SIL Open Font License 1.1 授權，全文在 [`public/licenses`](public/licenses)。
