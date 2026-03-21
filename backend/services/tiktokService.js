/**
 * TikTok Video Service
 * Extracts video metadata and direct download URLs from TikTok links.
 * Uses TikTok's oEmbed API + a no-watermark extraction approach.
 */

const axios = require('axios');

const TIKTOK_OEMBED = 'https://www.tiktok.com/oembed';

// Headers that mimic a real browser request
const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Linux; Android 10; SM-G975U) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  Referer: 'https://www.tiktok.com/',
};

/**
 * Normalise various TikTok URL formats into a canonical form:
 *   https://www.tiktok.com/@user/video/<id>
 */
async function resolveUrl(rawUrl) {
  // Handle short links (vm.tiktok.com, vt.tiktok.com)
  if (/vm\.|vt\./.test(rawUrl)) {
    try {
      const res = await axios.get(rawUrl, {
        maxRedirects: 5,
        headers: BROWSER_HEADERS,
        validateStatus: () => true,
      });
      const finalUrl = res.request?.res?.responseUrl || res.config.url;
      if (finalUrl && finalUrl !== rawUrl) return finalUrl;
    } catch {
      // Fall through and try with the original URL
    }
  }
  return rawUrl;
}

/**
 * Extract the numeric video ID from a TikTok URL.
 */
function extractVideoId(url) {
  const match = url.match(/\/video\/(\d+)/);
  return match ? match[1] : null;
}

/**
 * Fetch basic metadata via TikTok's public oEmbed endpoint.
 */
async function fetchOEmbed(url) {
  const res = await axios.get(TIKTOK_OEMBED, {
    params: { url },
    headers: BROWSER_HEADERS,
    timeout: 10000,
  });
  return res.data;
}

/**
 * Attempt to fetch the raw page HTML and pull out the __UNIVERSAL_DATA__
 * blob that contains the actual CDN video URL.
 */
async function extractVideoUrl(canonicalUrl) {
  try {
    const res = await axios.get(canonicalUrl, {
      headers: {
        ...BROWSER_HEADERS,
        'Accept-Encoding': 'gzip, deflate, br',
      },
      timeout: 15000,
    });

    const html = res.data;

    // TikTok embeds JSON in a <script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"> tag
    const jsonMatch =
      html.match(
        /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
      ) ||
      html.match(/window\['SIGI_STATE'\]\s*=\s*(\{[\s\S]+?\});\s*<\/script>/) ||
      html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);

    if (!jsonMatch) return null;

    const data = JSON.parse(jsonMatch[1]);

    // Walk the nested structure looking for a playAddr or downloadAddr
    const videoUrl = deepFind(data, [
      'playAddr',
      'downloadAddr',
      'playUrl',
      'play_addr',
    ]);
    return videoUrl;
  } catch {
    return null;
  }
}

/**
 * Recursively search an object for the first matching key.
 */
function deepFind(obj, keys, depth = 0) {
  if (depth > 10 || !obj || typeof obj !== 'object') return null;
  for (const key of keys) {
    if (obj[key] && typeof obj[key] === 'string' && obj[key].startsWith('http')) {
      return obj[key];
    }
  }
  for (const val of Object.values(obj)) {
    const found = deepFind(val, keys, depth + 1);
    if (found) return found;
  }
  return null;
}

/**
 * Main entry point — given any TikTok URL, return structured video info.
 */
async function getTikTokVideoInfo(rawUrl) {
  const canonicalUrl = await resolveUrl(rawUrl);
  const videoId = extractVideoId(canonicalUrl);

  const [oembed, videoUrl] = await Promise.allSettled([
    fetchOEmbed(canonicalUrl),
    extractVideoUrl(canonicalUrl),
  ]);

  const oembedData = oembed.status === 'fulfilled' ? oembed.value : {};
  const directVideoUrl = videoUrl.status === 'fulfilled' ? videoUrl.value : null;

  if (!oembedData.title && !directVideoUrl) {
    throw new Error(
      'Unable to fetch TikTok video info. The video may be private or unavailable.'
    );
  }

  return {
    id: videoId,
    originalUrl: rawUrl,
    canonicalUrl,
    title: oembedData.title || 'TikTok Video',
    author: oembedData.author_name || 'Unknown',
    authorUrl: oembedData.author_url || null,
    thumbnailUrl: oembedData.thumbnail_url || null,
    thumbnailWidth: oembedData.thumbnail_width || null,
    thumbnailHeight: oembedData.thumbnail_height || null,
    embedHtml: oembedData.html || null,
    videoUrl: directVideoUrl,
    // Fallback embed URL for WebView
    embedUrl: `https://www.tiktok.com/embed/v2/${videoId}`,
    providerName: oembedData.provider_name || 'TikTok',
    fetchedAt: new Date().toISOString(),
  };
}

module.exports = { getTikTokVideoInfo, resolveUrl, extractVideoId };
