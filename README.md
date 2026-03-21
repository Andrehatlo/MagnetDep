# TikTok Memory Widget

Save TikTok videos you love and replay them as **home screen memories** on Android.

```
┌─────────────────────────────────────┐
│  📱 Home Screen Widget              │
│  ┌──────┬───────────────────────┐   │
│  │ 🎬  │ Remember This ♥       │   │
│  │thumb│ @user                 │   │
│  │nail │ "That cooking trick…" │   │
│  └──────┴───────────────────────┘   │
└─────────────────────────────────────┘
```

## Architecture

```
MagnetDep/
├── backend/          Node.js + Express API
│   ├── server.js
│   ├── routes/
│   │   └── videos.js        CRUD + /random endpoint
│   └── services/
│       └── tiktokService.js  URL resolver + oEmbed fetcher
│
└── mobile/           React Native (Expo) app
    ├── App.tsx               Navigation + deep-link handler
    ├── widget/
    │   ├── TikTokMemoryWidget.tsx   Android home-screen widget UI
    │   └── widgetTaskHandler.ts     Widget lifecycle events
    └── src/
        ├── screens/
        │   ├── HomeScreen.tsx     Video list + player modal
        │   └── SettingsScreen.tsx  Reminders + widget help
        ├── components/
        │   ├── VideoCard.tsx      List item with thumbnail
        │   ├── VideoPlayer.tsx    Full-screen TikTok embed
        │   └── AddVideoModal.tsx  Paste URL sheet
        ├── hooks/
        │   └── useVideos.ts       State management
        └── services/
            ├── api.ts             Axios client
            └── notifications.ts   Scheduled reminders
```

## Quick Start

### 1. Backend

```bash
cd backend
npm install
npm run dev       # starts on http://localhost:3001
```

### 2. Mobile (Expo)

```bash
cd mobile
npm install
npm start         # Expo dev server
```

Open on a **physical Android device** (recommended) or Android emulator.

> **Physical device:** set `EXPO_PUBLIC_API_URL=http://<your-machine-ip>:3001` in `mobile/.env`
> **Android emulator:** the default `http://10.0.2.2:3001` works out of the box.

### 3. Build for Android (release APK)

```bash
cd mobile
npx eas build --platform android
```

## Features

| Feature | Description |
|---------|-------------|
| **Save any TikTok URL** | Paste short links (vm.tiktok.com) or full URLs |
| **Full-screen playback** | TikTok embed in-app player with autoplay |
| **Android home screen widget** | Shows a random memory, tap to open |
| **Shuffle** | Play a random saved video at any time |
| **Favourites** | Heart videos to filter them separately |
| **Notes** | Attach a personal note to each memory |
| **Daily reminders** | Push notification at your chosen hour |
| **Offline thumbnails** | Thumbnails cached locally on the backend |

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/videos` | List all saved videos |
| POST | `/api/videos` | Save a new video `{ url, note? }` |
| GET | `/api/videos/random` | Random video (widget polling) |
| GET | `/api/videos/:id` | Single video |
| PATCH | `/api/videos/:id/play` | Increment play count |
| PATCH | `/api/videos/:id/favorite` | Toggle favourite |
| PATCH | `/api/videos/:id/note` | Update note |
| DELETE | `/api/videos/:id` | Remove video |

## Widget Setup (Android)

1. Long-press your home screen
2. Tap **Widgets**
3. Find **TikTok Memory** and drag it onto the home screen
4. The widget shows a random saved memory and auto-refreshes every hour
5. Tap ↺ to refresh immediately
6. Tap the video area to open it full-screen in the app
