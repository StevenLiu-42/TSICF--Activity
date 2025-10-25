const DEFAULT_STORAGE_KEY = 'event-video-grid_likes';
const DEFAULT_EXPIRY_HOURS = 24;

function getLikeStorageKey(config) {
  return config?.likeStorageKey || DEFAULT_STORAGE_KEY;
}

function getExpiryMs(config) {
  const hours = Number(config?.likeStorageExpiryHours || DEFAULT_EXPIRY_HOURS);
  return hours * 60 * 60 * 1000;
}

function readStore(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('無法讀取 localStorage', err);
    return null;
  }
}

function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('無法寫入 localStorage', err);
  }
}

function ensureRecord(record, expiryMs) {
  if (!record) {
    return {
      expiresAt: Date.now() + expiryMs,
      votes: {}
    };
  }

  if (record.expiresAt && record.expiresAt < Date.now()) {
    return {
      expiresAt: Date.now() + expiryMs,
      votes: {}
    };
  }

  return record;
}

export function getLikedSet(config) {
  if (typeof window === 'undefined') return new Set();
  const key = getLikeStorageKey(config);
  const record = ensureRecord(readStore(key), getExpiryMs(config));
  return new Set(Object.keys(record.votes || {}));
}

export function hasLiked(config, videoId) {
  const likedSet = getLikedSet(config);
  return likedSet.has(videoId);
}

export function markLiked(config, videoId) {
  if (typeof window === 'undefined') return;
  const key = getLikeStorageKey(config);
  const expiryMs = getExpiryMs(config);
  const record = ensureRecord(readStore(key), expiryMs);
  record.votes[videoId] = Date.now();
  record.expiresAt = Date.now() + expiryMs;
  writeStore(key, record);
}

export function clearVotes(config) {
  if (typeof window === 'undefined') return;
  const key = getLikeStorageKey(config);
  window.localStorage.removeItem(key);
}
