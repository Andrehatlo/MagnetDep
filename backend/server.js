const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs-extra');

const videosRouter = require('./routes/videos');

const app = express();
const PORT = process.env.PORT || 3001;

// Ensure data directory exists
const DATA_DIR = path.join(__dirname, 'data');
const VIDEOS_FILE = path.join(DATA_DIR, 'videos.json');
const THUMBNAILS_DIR = path.join(DATA_DIR, 'thumbnails');

fs.ensureDirSync(DATA_DIR);
fs.ensureDirSync(THUMBNAILS_DIR);
if (!fs.existsSync(VIDEOS_FILE)) {
  fs.writeJsonSync(VIDEOS_FILE, []);
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use('/thumbnails', express.static(THUMBNAILS_DIR));

app.use('/api/videos', videosRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`TikTok Memory Backend running on http://localhost:${PORT}`);
});

module.exports = app;
