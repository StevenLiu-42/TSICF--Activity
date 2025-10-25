import axios from 'axios';

const SHEET_COLUMNS = {
  name: '名稱',
  youtubeId: 'Youtube ID',
  facebookId: 'Facebook ID',
  webLikes: '網頁讚數',
  youtubeLikes: 'Youtube讚數',
  facebookLikes: 'Facebook讚數',
  totalLikes: '總讚數'
};

function ensureNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function extractRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.values)) return payload.values;
  return [];
}

export function toVideoModel(row, previous = null) {
  if (!row && previous) return previous;
  const name = row?.[SHEET_COLUMNS.name] ?? previous?.name ?? '未命名影片';
  const youtubeId = row?.[SHEET_COLUMNS.youtubeId] ?? previous?.youtubeId ?? '';
  const facebookId = row?.[SHEET_COLUMNS.facebookId] ?? previous?.facebookId ?? '';

  const counts = {
    web: ensureNumber(row?.[SHEET_COLUMNS.webLikes], previous?.counts?.web ?? 0),
    youtube: ensureNumber(row?.[SHEET_COLUMNS.youtubeLikes], previous?.counts?.youtube ?? 0),
    facebook: ensureNumber(row?.[SHEET_COLUMNS.facebookLikes], previous?.counts?.facebook ?? 0),
    total: ensureNumber(row?.[SHEET_COLUMNS.totalLikes], previous?.counts?.total ?? 0)
  };

  if (!counts.total) {
    counts.total = counts.web + counts.youtube + counts.facebook;
  }

  return {
    id: youtubeId || name,
    name,
    youtubeId,
    facebookId,
    counts
  };
}

export async function fetchVideos(config) {
  if (!config?.apiBaseUrl) {
    throw new Error('未設定 API URL，請確認 config.json');
  }

  const params = new URLSearchParams({
    action: config?.request?.listAction || 'listVideos'
  });

  const response = await axios.get(config.apiBaseUrl, {
    params
  });

  const rows = extractRows(response.data);
  if (!rows.length) {
    throw new Error('Google Apps Script 未回傳任何資料');
  }

  return rows.map((row) => toVideoModel(row));
}

export async function postLike(config, video) {
  if (!config?.apiBaseUrl) {
    throw new Error('未設定 API URL，請確認 config.json');
  }

  const body = new URLSearchParams({
    action: config?.request?.likeAction || 'incrementLike',
    youtubeId: video.youtubeId,
    name: video.name
  });

  const response = await axios.post(config.apiBaseUrl, body);

  // 後端回傳整列資料或新的讚數
  const updatedRow = response.data?.updatedRow || response.data?.record || response.data;

  if (!updatedRow) {
    return {
      counts: {
        ...video.counts,
        web: video.counts.web + 1,
        total: video.counts.total + 1
      }
    };
  }

  const mapped = toVideoModel(updatedRow, video);
  if (mapped.counts.web <= video.counts.web) {
    mapped.counts.web = video.counts.web + 1;
  }
  if (mapped.counts.total <= video.counts.total) {
    mapped.counts.total = mapped.counts.web + mapped.counts.youtube + mapped.counts.facebook;
  }
  return mapped;
}
