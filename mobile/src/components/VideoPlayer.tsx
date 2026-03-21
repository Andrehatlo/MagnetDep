import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { TikTokVideo } from '../services/api';

const { width, height } = Dimensions.get('window');

interface Props {
  video: TikTokVideo;
  onClose: () => void;
  autoPlay?: boolean;
}

export function VideoPlayer({ video, onClose, autoPlay = true }: Props) {
  const [loading, setLoading] = useState(true);
  const webRef = useRef<WebView>(null);

  // Build an embed URL with autoplay
  const embedUrl = `${video.embedUrl}?autoplay=${autoPlay ? 1 : 0}&music_info=1&description=1&rel=0&native_context_menu=1&open_author_likes=1&open_comment=1&lang=en-US`;

  // Inline HTML wrapping the TikTok embed with a dark background
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body {
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      overflow: hidden;
    }
    iframe {
      width: 100%;
      max-width: 340px;
      height: 700px;
      border: none;
      border-radius: 12px;
    }
  </style>
</head>
<body>
  <iframe
    src="${embedUrl}"
    allow="autoplay; fullscreen"
    allowfullscreen
    scrolling="no"
  ></iframe>
</body>
</html>`;

  return (
    <View style={styles.container}>
      {/* Close button */}
      <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
        <Ionicons name="close-circle" size={36} color="#fff" />
      </TouchableOpacity>

      {/* Video meta */}
      <View style={styles.meta}>
        <Text style={styles.metaAuthor} numberOfLines={1}>
          @{video.author}
        </Text>
        <Text style={styles.metaTitle} numberOfLines={2}>
          {video.title}
        </Text>
        {video.note ? (
          <Text style={styles.metaNote} numberOfLines={2}>
            "{video.note}"
          </Text>
        ) : null}
      </View>

      {/* Loading indicator */}
      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#fe2c55" />
          <Text style={styles.loaderText}>Loading video…</Text>
        </View>
      )}

      {/* WebView with TikTok embed */}
      <WebView
        ref={webRef}
        source={{ html }}
        style={styles.webview}
        onLoadEnd={() => setLoading(false)}
        onError={() => setLoading(false)}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState={false}
        mixedContentMode="compatibility"
        originWhitelist={['*']}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  closeBtn: {
    position: 'absolute',
    top: 50,
    right: 16,
    zIndex: 10,
  },
  meta: {
    position: 'absolute',
    bottom: 40,
    left: 16,
    right: 70,
    zIndex: 10,
  },
  metaAuthor: {
    color: '#fe2c55',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  metaTitle: {
    color: '#fff',
    fontSize: 13,
    marginBottom: 4,
  },
  metaNote: {
    color: '#aaa',
    fontSize: 12,
    fontStyle: 'italic',
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
    zIndex: 5,
  },
  loaderText: {
    color: '#888',
    marginTop: 12,
    fontSize: 14,
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
});
