import { useState, useEffect, useCallback } from 'react';
import { VideoAPI, TikTokVideo } from '../services/api';

export function useVideos() {
  const [videos, setVideos] = useState<TikTokVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await VideoAPI.getAll();
      setVideos(data);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load videos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save = useCallback(
    async (url: string, note?: string) => {
      const video = await VideoAPI.save(url, note);
      setVideos((prev) => [video, ...prev]);
      return video;
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    await VideoAPI.delete(id);
    setVideos((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    const updated = await VideoAPI.toggleFavorite(id);
    setVideos((prev) => prev.map((v) => (v.id === id ? updated : v)));
    return updated;
  }, []);

  const incrementPlay = useCallback(async (id: string) => {
    const updated = await VideoAPI.incrementPlay(id);
    setVideos((prev) => prev.map((v) => (v.id === id ? updated : v)));
    return updated;
  }, []);

  const favorites = videos.filter((v) => v.isFavorite);
  const recent = [...videos].sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );

  return {
    videos,
    favorites,
    recent,
    loading,
    error,
    refresh,
    save,
    remove,
    toggleFavorite,
    incrementPlay,
  };
}
