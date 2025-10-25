# Event Video Grid Front-End

This project delivers a pure front-end React application for an interactive event webpage that showcases YouTube video entries, synchronizes like counts with a Google Sheet (via Google Apps Script), and prevents duplicate voting by using browser storage.

## Features

- Responsive grid layout that blends Tailwind CSS utilities with Bootstrap components.
- Dynamic configuration via `public/config.json` so sensitive URLs remain outside the bundle.
- Fetches video rows and like counts from a Google Apps Script Web App backed by Google Sheets.
- In-card like button updates the sheet in real time and stores vote status in `localStorage`.
- Fallback sample data (`public/sample-data.json`) keeps the UI usable while the API is offline.

## Getting Started

1. Install dependencies:
   ```cmd
   npm install
   ```
2. Start the development server:
   ```cmd
   npm run dev
   ```
   Vite dev server runs at `http://localhost:5173` by default.
3. Build for production (outputs to `dist/`):
   ```cmd
   npm run build
   ```
4. Preview the production build locally:
   ```cmd
   npm run preview
   ```
5. Deploy the contents of `dist/` to your FTP-based school web server.

## Configuration (`public/config.json`)

The app loads configuration at runtime so you can swap API endpoints without rebuilding:

```json
{
  "apiBaseUrl": "https://script.google.com/macros/s/REPLACE_WITH_DEPLOYMENT_ID/exec",
  "likeStorageKey": "event-video-grid_likes",
  "likeStorageExpiryHours": 24,
  "request": {
    "listAction": "listVideos",
    "likeAction": "incrementLike"
  },
  "ui": {
    "eventTitle": "校園創意影像票選",
    "eventSubtitle": "請為你喜歡的影片按讚支持！",
    "brandColor": "#f97316"
  }
}
```

- `apiBaseUrl`: Google Apps Script Web App URL deployed from Google Sheet backend.
- `likeStorageKey`: Unique key for `localStorage` to track votes; change if you run multiple events.
- `likeStorageExpiryHours`: When the user may vote again (default 24 hours). Set to `null` to disable expiry.
- `request.listAction` / `request.likeAction`: Sent as the `action` query/POST value so one Apps Script endpoint can handle both GET and POST.
- `ui` values update hero copy and accent color.

## Data Flow

```
[使用者開啟活動網頁]
        ↓
[React 初始化 → 載入 config.json]
        ↓
[GET Google Apps Script → 取得 Google Sheet 資料]
        ↓
[產生 VideoCard 元件並顯示縮圖、連結與讚數]
        ↓
[使用者點擊「讚」]
        ↓
[檢查 localStorage 是否已投票]
        ↓
[若未投票 → POST Google Apps Script 更新讚數]
        ↓
[Apps Script 更新 Google Sheet]
        ↓
[前端更新畫面並記錄 voting 狀態]
```

## Component Structure

- `App.jsx`: Top-level layout, handles loading states and alerts.
- `Header.jsx`: Displays event title/subtitle and call-to-action banner.
- `VideoGrid.jsx`: Responsive grid using Bootstrap `Row`/`Col` and Tailwind utilities.
- `VideoCard.jsx`: Shows thumbnail, metadata, external links, and embeds `LikeButton`.
- `LikeButton.jsx`: Reusable like control that displays current like count and pending status.
- `Footer.jsx`: Event footer with reminders and dynamic brand color.

Supporting modules:
- `hooks/useConfig.js`: Fetches `config.json` once at startup.
- `hooks/useVideoData.js`: Coordinates data loading, fallback sample data, and like mutations.
- `utils/api.js`: REST helpers for GET/POST with the Google Apps Script endpoint, plus row parsing.
- `utils/storage.js`: Wraps `localStorage` to prevent duplicate likes and handle daily reset windows.
- `styles/index.css`: Tailwind directives plus a few custom utility combinations (e.g., `.btn-like`).

## Google Apps Script Setup

### Google Sheet Structure

Columns (must match headers exactly):

| 名稱 | Youtube ID | Facebook ID | 網頁讚數 | Youtube讚數 | Facebook讚數 | 總讚數 |
| ---- | ---------- | ----------- | -------- | ----------- | ------------ | ------ |

### Sample Apps Script (`Code.gs`)

```javascript
const SHEET_NAME = '工作表1';

function doGet(e) {
  const action = e.parameter.action || 'listVideos';
  if (action === 'listVideos') {
    const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    const rows = sheet.getDataRange().getValues();
    const headers = rows.shift();
    const records = rows.map((row) =>
      headers.reduce((acc, header, idx) => ({ ...acc, [header]: row[idx] }), {})
    );
    return ContentService.createTextOutput(JSON.stringify({ records })).setMimeType(
      ContentService.MimeType.JSON
    );
  }
  return ContentService.createTextOutput(JSON.stringify({ error: 'Unknown action' })).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  const body = JSON.parse(e.postData.contents || '{}');
  const action = body.action || 'incrementLike';
  if (action === 'incrementLike') {
    const youtubeId = body.youtubeId;
    if (!youtubeId) {
      return ContentService.createTextOutput(JSON.stringify({ error: 'Missing youtubeId' })).setMimeType(
        ContentService.MimeType.JSON
      );
    }

    const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    const headers = data.shift();
    const youtubeIndex = headers.indexOf('Youtube ID');
    const webLikeIndex = headers.indexOf('網頁讚數');
    const totalIndex = headers.indexOf('總讚數');

    const targetRowIndex = data.findIndex((row) => row[youtubeIndex] === youtubeId);
    if (targetRowIndex === -1) {
      return ContentService.createTextOutput(JSON.stringify({ error: 'Video not found' })).setMimeType(
        ContentService.MimeType.JSON
      );
    }

    const sheetRowNumber = targetRowIndex + 2; // account for header row
    const currentWebLikes = Number(sheet.getRange(sheetRowNumber, webLikeIndex + 1).getValue()) || 0;
    const currentTotalLikes = Number(sheet.getRange(sheetRowNumber, totalIndex + 1).getValue()) || 0;
    const newWebLikes = currentWebLikes + 1;
    const newTotalLikes = currentTotalLikes + 1;

    sheet.getRange(sheetRowNumber, webLikeIndex + 1).setValue(newWebLikes);
    sheet.getRange(sheetRowNumber, totalIndex + 1).setValue(newTotalLikes);

    const headersMap = headers.reduce((acc, header, idx) => {
      acc[header] = sheet.getRange(sheetRowNumber, idx + 1).getValue();
      return acc;
    }, {});

    return ContentService.createTextOutput(
      JSON.stringify({ updatedRow: headersMap })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({ error: 'Unknown action' })).setMimeType(
    ContentService.MimeType.JSON
  );
}
```

### Deployment Steps

1. In Google Apps Script, click **Deploy → Test deployments** and ensure execution succeeds.
2. Choose **Deploy → New deployment**, select **Web app**.
3. Set **Execute as** to **Me**, **Who has access** to **Anyone** (or anyone with link if sheet is accessible).
4. Copy the Web App URL and paste it into `public/config.json` → `apiBaseUrl`.
5. Whenever you update the script, deploy a new version so the Web App URL stays valid.

> ⚠️ If the sheet requires authentication, switch to using Google accounts and add client-side OAuth flow instead of open access. For school events it’s common to make the sheet accessible via the Web App for read/write.

## Preventing Duplicate Votes

- `utils/storage.js` stores a map of video IDs and timestamps in `localStorage` using `likeStorageKey`.
- Votes automatically expire after `likeStorageExpiryHours`; adjust the value or set it to `null` for permanent one-time voting.
- If you need cookie-based tracking instead, integrate a library such as `js-cookie` and update the utility module.

## Styling Notes

- Tailwind is processed at build time through `tailwind.config.cjs` and `postcss.config.cjs`.
- Bootstrap provides grid, cards, and components; Tailwind utility classes layer on top for fine-grained control.
- Custom classes such as `.btn-like` live in `src/styles/index.css` and leverage Tailwind’s `@apply` directive.
- To mirror the provided `Group 3.png` reference, drop that asset under `public/assets/` and apply it as a background image inside `Header.jsx` or a dedicated hero section.

## Hosting via FTP

1. Run `npm run build` to emit static assets in `dist/`.
2. Upload the entire `dist/` directory contents (HTML, JS, CSS, assets, plus `config.json`) to your FTP server.
3. Because `config.json` is fetched at runtime, you can edit it on the server without rebuilding the React bundle.

## Troubleshooting

- **CORS errors**: In Apps Script, ensure the response sets the JSON MIME type and deploy allows anonymous access.
- **Likes not updating**: Confirm the POST action string matches `config.request.likeAction` and that the sheet column headers match exactly.
- **Duplicate vote blocking**: Clear the relevant `localStorage` key or reduce `likeStorageExpiryHours` while testing.
- **Fallback data showing**: Means GET request failed; open DevTools Network tab to inspect the failing request and verify Web App URL.

## Next Steps / Extensions

- Add filtering or search across video titles.
- Implement modal playback (YouTube iframe) triggered on demand, ensuring `autoplay=0` in URLs.
- Record analytics (e.g., Google Analytics or Plausible) for button clicks while respecting privacy requirements.
