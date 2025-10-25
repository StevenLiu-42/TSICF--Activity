import { useEffect, useState } from 'react';
import { fetchVideos, postLike, toVideoModel } from '../utils/api.js';
import { getLikedSet, hasLiked, markLiked } from '../utils/storage.js';

export function useVideoData(config) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(Boolean(config));
  const [error, setError] = useState(null);
  const [pendingLikeId, setPendingLikeId] = useState(null);
  const [likedVideoIds, setLikedVideoIds] = useState(new Set());
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  useEffect(() => {
    if (!config) return;
    setLikedVideoIds(getLikedSet(config));
  }, [config]);

  useEffect(() => {
    if (!config) return;
    let active = true;

    async function loadVideos() {
      try {
        setLoading(true);
        setError(null);
        setIsUsingFallback(false);
        const data = await fetchVideos(config);
        if (active) {
          setVideos(data);
        }
      } catch (err) {
        if (!active) return;
        console.error('載入 Google Sheet 失敗，改用範例資料。', err);
        try {
          const fallbackResponse = await fetch('/sample-data.json');
          if (!fallbackResponse.ok) {
            throw new Error('範例資料讀取失敗');
          }
          const fallbackRows = await fallbackResponse.json();
          const mapped = fallbackRows.map((row) => toVideoModel(row));
          setVideos(mapped);
          setIsUsingFallback(true);
          setError(null);
        } catch (fallbackErr) {
          console.error('Fallback data unavailable', fallbackErr);
          setError(fallbackErr);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadVideos();

    return () => {
      active = false;
    };
  }, [config]);

  const likeVideo = async (video) => {
    if (!config) {
      console.warn('尚未載入設定，無法投票');
      return;
    }

    if (hasLiked(config, video.id)) {
      setLikedVideoIds(getLikedSet(config));
      return;
    }

    setPendingLikeId(video.id);
    try {
      const updated = await postLike(config, video);
      setVideos((prev) =>
        prev.map((entry) => {
          if (entry.id !== video.id) return entry;
          const mergedCounts = {
            ...entry.counts,
            ...updated.counts
          };
          return {
            ...entry,
            ...updated,
            counts: mergedCounts
          };
        })
      );
      markLiked(config, video.id);
      setLikedVideoIds(getLikedSet(config));
    } catch (err) {
      console.error('投票失敗', err);
      setError(err);
    } finally {
      setPendingLikeId(null);
    }
  };

  return {
    videos,
    loading,
    error,
    likeVideo,
    pendingLikeId,
    likedVideoIds,
    isUsingFallback
  };
}
