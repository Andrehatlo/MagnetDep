const express = require('express');
const { body, param, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');

const { getTikTokVideoInfo } = require('../services/tiktokService');

const router = express.Router();

const VIDEOS_FILE = path.join(__dirname, '../data/videos.json');
const THUMBNAILS_DIR = path.join(__dirname, '../data/thumbnails');

// --- helpers ---

async function readVideos() {
  return fs.readJson(VIDEOS_FILE).catch(() => []);
}

async function writeVideos(videos) {
  await fs.writeJson(VIDEOS_FILE, videos, { spaces: 2 });
}

async function downloadThumbnail(url, id) {
  if (!url) return null;
  try {
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 10000 });
    const ext = 'jpg';
    const filename = `${id}.${ext}`;
    const dest = path.join(THUMBNAILS_DIR, filename);
    await fs.writeFile(dest, res.data);
    return `/thumbnails/${filename}`;
  } catch {
    return null;
  }
}

function validate(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return false;
  }
  return true;
}

// --- routes ---

// GET /api/videos — list all saved videos
router.get('/', async (req, res) => {
  try {
    const videos = await readVideos();
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read videos' });
  }
});

// POST /api/videos — save a new TikTok video
router.post(
  '/',
  body('url')
    .trim()
    .notEmpty()
    .withMessage('url is required')
    .custom((v) => /tiktok\.com/.test(v) || /vm\.tiktok|vt\.tiktok/.test(v))
    .withMessage('Must be a valid TikTok URL'),
  body('note').optional().trim().isLength({ max: 500 }),
  async (req, res) => {
    if (!validate(req, res)) return;

    const { url, note } = req.body;

    try {
      const info = await getTikTokVideoInfo(url);
      const id = uuidv4();
      const localThumbnail = await downloadThumbnail(info.thumbnailUrl, id);

      const video = {
        id,
        ...info,
        localThumbnail,
        note: note || null,
        savedAt: new Date().toISOString(),
        playCount: 0,
        isFavorite: false,
      };

      const videos = await readVideos();
      videos.unshift(video);
      await writeVideos(videos);

      res.status(201).json(video);
    } catch (err) {
      console.error('Error saving video:', err.message);
      res.status(422).json({ error: err.message });
    }
  }
);

// GET /api/videos/random — returns one random video (used by widget)
router.get('/random', async (req, res) => {
  try {
    const videos = await readVideos();
    if (videos.length === 0) return res.json(null);
    const pick = videos[Math.floor(Math.random() * videos.length)];
    res.json(pick);
  } catch {
    res.status(500).json({ error: 'Failed to get random video' });
  }
});

// GET /api/videos/:id
router.get('/:id', param('id').isUUID(), async (req, res) => {
  if (!validate(req, res)) return;
  const videos = await readVideos();
  const video = videos.find((v) => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: 'Not found' });
  res.json(video);
});

// PATCH /api/videos/:id/play — increment play count
router.patch('/:id/play', param('id').isUUID(), async (req, res) => {
  if (!validate(req, res)) return;
  const videos = await readVideos();
  const idx = videos.findIndex((v) => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  videos[idx].playCount = (videos[idx].playCount || 0) + 1;
  await writeVideos(videos);
  res.json(videos[idx]);
});

// PATCH /api/videos/:id/favorite — toggle favorite
router.patch('/:id/favorite', param('id').isUUID(), async (req, res) => {
  if (!validate(req, res)) return;
  const videos = await readVideos();
  const idx = videos.findIndex((v) => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  videos[idx].isFavorite = !videos[idx].isFavorite;
  await writeVideos(videos);
  res.json(videos[idx]);
});

// PATCH /api/videos/:id/note — update note
router.patch(
  '/:id/note',
  param('id').isUUID(),
  body('note').trim().isLength({ max: 500 }),
  async (req, res) => {
    if (!validate(req, res)) return;
    const videos = await readVideos();
    const idx = videos.findIndex((v) => v.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    videos[idx].note = req.body.note || null;
    await writeVideos(videos);
    res.json(videos[idx]);
  }
);

// DELETE /api/videos/:id
router.delete('/:id', param('id').isUUID(), async (req, res) => {
  if (!validate(req, res)) return;
  const videos = await readVideos();
  const idx = videos.findIndex((v) => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });

  const [removed] = videos.splice(idx, 1);
  await writeVideos(videos);

  // Clean up cached thumbnail
  if (removed.localThumbnail) {
    const thumbPath = path.join(__dirname, '..', 'data', removed.localThumbnail);
    fs.remove(thumbPath).catch(() => {});
  }

  res.json({ deleted: true, id: req.params.id });
});

module.exports = router;
