import axios from 'axios';

// Change this to your backend URL
// For local dev with Android emulator use: http://10.0.2.2:3001
// For a physical device on the same Wi-Fi: http://<your-machine-ip>:3001
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3001';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
});

export interface TikTokVideo {
  id: string;
  originalUrl: string;
  canonicalUrl: string;
  title: string;
  author: string;
  authorUrl: string | null;
  thumbnailUrl: string | null;
  localThumbnail: string | null;
  videoUrl: string | null;
  embedUrl: string;
  embedHtml: string | null;
  note: string | null;
  savedAt: string;
  playCount: number;
  isFavorite: boolean;
  fetchedAt: string;
}

export const VideoAPI = {
  getAll: () => api.get<TikTokVideo[]>('/api/videos').then((r) => r.data),

  getOne: (id: string) =>
    api.get<TikTokVideo>(`/api/videos/${id}`).then((r) => r.data),

  getRandom: () =>
    api.get<TikTokVideo | null>('/api/videos/random').then((r) => r.data),

  save: (url: string, note?: string) =>
    api.post<TikTokVideo>('/api/videos', { url, note }).then((r) => r.data),

  incrementPlay: (id: string) =>
    api.patch<TikTokVideo>(`/api/videos/${id}/play`).then((r) => r.data),

  toggleFavorite: (id: string) =>
    api.patch<TikTokVideo>(`/api/videos/${id}/favorite`).then((r) => r.data),

  updateNote: (id: string, note: string) =>
    api
      .patch<TikTokVideo>(`/api/videos/${id}/note`, { note })
      .then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/api/videos/${id}`).then((r) => r.data),
};

export const getLocalThumbnailUrl = (video: TikTokVideo) => {
  if (video.localThumbnail) {
    return `${BASE_URL}${video.localThumbnail}`;
  }
  return video.thumbnailUrl || null;
};

export default api;
