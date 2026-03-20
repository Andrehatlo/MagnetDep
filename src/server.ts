import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import mime from 'mime-types';
import parseRange from 'range-parser';
import WebTorrent from 'webtorrent';

// ---------------------------------------------------------------------------
// Singleton WebTorrent client
// ---------------------------------------------------------------------------

const client = new (WebTorrent as unknown as WebTorrent.WebTorrent)();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const VIDEO_MIME_PREFIXES = ['video/', 'application/ogg'];

function isVideo(filename: string): boolean {
  const mimeType = mime.lookup(filename);
  if (!mimeType) return false;
  return VIDEO_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix));
}

function pickVideoFile(
  files: WebTorrent.TorrentFile[],
): WebTorrent.TorrentFile | undefined {
  return files.find((f) => isVideo(f.name));
}

// ---------------------------------------------------------------------------
// Express app
// ---------------------------------------------------------------------------

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---------------------------------------------------------------------------
// POST /stream  — add torrent, return streaming URL
// ---------------------------------------------------------------------------

app.post('/stream', async (req: Request, res: Response): Promise<void> => {
  const { magnet } = req.body as { magnet?: string };

  if (!magnet || !magnet.trim().startsWith('magnet:')) {
    res.status(400).json({ error: 'A valid magnet URI is required.' });
    return;
  }

  const sanitized = magnet.trim();

  // Re-use an already-loaded torrent if possible
  const existing = await client.get(sanitized);
  if (existing) {
    const file = pickVideoFile(existing.files);
    if (!file) {
      res.status(422).json({ error: 'No playable video file found in torrent.' });
      return;
    }
    res.json({ fileUrl: `/stream/${existing.infoHash}` });
    return;
  }

  // Add new torrent — the callback fires once metadata is available
  client.add(sanitized, (torrent: WebTorrent.Torrent) => {
    const file = pickVideoFile(torrent.files);
    if (!file) {
      torrent.destroy();
      res.status(422).json({ error: 'No playable video file found in torrent.' });
      return;
    }
    res.json({ fileUrl: `/stream/${torrent.infoHash}` });
  });
});

// ---------------------------------------------------------------------------
// GET /stream/:infoHash  — stream video with Range support (RFC 7233)
// ---------------------------------------------------------------------------

app.get('/stream/:infoHash', async (req: Request, res: Response): Promise<void> => {
  const { infoHash } = req.params;
  const torrent = await client.get(infoHash);

  if (!torrent) {
    res.status(404).json({ error: 'Torrent not found. POST /stream first.' });
    return;
  }

  const file = pickVideoFile(torrent.files);
  if (!file) {
    res.status(422).json({ error: 'No playable video file in torrent.' });
    return;
  }

  const mimeType = mime.lookup(file.name) || 'application/octet-stream';
  const totalSize = file.length;
  const rangeHeader = req.headers['range'];

  if (!rangeHeader) {
    // Full-file response (initial load, some browsers)
    res.writeHead(200, {
      'Content-Type': mimeType,
      'Content-Length': totalSize,
      'Accept-Ranges': 'bytes',
    });
    file.createReadStream().pipe(res);
    return;
  }

  // Parse the Range header
  const ranges = parseRange(totalSize, rangeHeader, { combine: true });

  if (ranges === -1 || ranges === -2 || !Array.isArray(ranges) || ranges.length === 0) {
    // -1 = unsatisfiable, -2 = malformed
    res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
    res.end();
    return;
  }

  // Browser video players always send a single range
  const { start, end } = ranges[0];
  const chunkSize = end - start + 1;

  res.writeHead(206, {
    'Content-Type': mimeType,
    'Content-Length': chunkSize,
    'Content-Range': `bytes ${start}-${end}/${totalSize}`,
    'Accept-Ranges': 'bytes',
  });

  file.createReadStream({ start, end }).pipe(res);
});

// ---------------------------------------------------------------------------
// DELETE /stream/:infoHash  — remove torrent from client
// ---------------------------------------------------------------------------

app.delete('/stream/:infoHash', async (req: Request, res: Response): Promise<void> => {
  const { infoHash } = req.params;
  const torrent = await client.get(infoHash);

  if (!torrent) {
    res.status(404).json({ error: 'Torrent not found.' });
    return;
  }

  torrent.destroy({}, (err?: Error | string) => {
    if (err) {
      res.status(500).json({ error: typeof err === 'string' ? err : err.message });
      return;
    }
    res.json({ message: 'Torrent removed.' });
  });
});

// ---------------------------------------------------------------------------
// Generic error handler
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

const PORT = parseInt(process.env['PORT'] ?? '3000', 10);

app.listen(PORT, () => {
  console.log(`MagnetDep streamer listening on http://localhost:${PORT}`);
});

export default app;
