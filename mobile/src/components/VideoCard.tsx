import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TikTokVideo, getLocalThumbnailUrl } from '../services/api';

interface Props {
  video: TikTokVideo;
  onPress: () => void;
  onFavorite: () => void;
  onDelete: () => void;
}

export function VideoCard({ video, onPress, onFavorite, onDelete }: Props) {
  const thumb = getLocalThumbnailUrl(video);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {/* Thumbnail */}
      <View style={styles.thumbContainer}>
        {thumb ? (
          <Image source={{ uri: thumb }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Ionicons name="logo-tiktok" size={36} color="#fe2c55" />
          </View>
        )}

        {/* Play overlay */}
        <View style={styles.playOverlay}>
          <Ionicons name="play-circle" size={44} color="rgba(255,255,255,0.9)" />
        </View>

        {/* Play count badge */}
        {video.playCount > 0 && (
          <View style={styles.playBadge}>
            <Ionicons name="play" size={10} color="#fff" />
            <Text style={styles.playBadgeText}>{video.playCount}</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {video.title || 'TikTok Video'}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          @{video.author}
        </Text>
        {video.note ? (
          <Text style={styles.note} numberOfLines={1}>
            {video.note}
          </Text>
        ) : null}

        <Text style={styles.date}>
          {new Date(video.savedAt).toLocaleDateString()}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={onFavorite} hitSlop={8}>
          <Ionicons
            name={video.isFavorite ? 'heart' : 'heart-outline'}
            size={22}
            color={video.isFavorite ? '#fe2c55' : '#888'}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} hitSlop={8} style={{ marginTop: 12 }}>
          <Ionicons name="trash-outline" size={20} color="#555" />
        </TouchableOpacity>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: 'hidden',
  },
  thumbContainer: {
    width: 100,
    height: 130,
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  thumbPlaceholder: {
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  playBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
    gap: 3,
  },
  playBadgeText: {
    color: '#fff',
    fontSize: 10,
  },
  info: {
    flex: 1,
    padding: 10,
    justifyContent: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  author: {
    color: '#fe2c55',
    fontSize: 12,
    marginBottom: 4,
  },
  note: {
    color: '#aaa',
    fontSize: 11,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  date: {
    color: '#555',
    fontSize: 11,
  },
  actions: {
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
