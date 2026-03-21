import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Alert,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVideos } from '../hooks/useVideos';
import { VideoCard } from '../components/VideoCard';
import { AddVideoModal } from '../components/AddVideoModal';
import { VideoPlayer } from '../components/VideoPlayer';
import { TikTokVideo } from '../services/api';

type FilterMode = 'all' | 'favorites';

export function HomeScreen() {
  const { videos, favorites, loading, error, refresh, save, remove, toggleFavorite, incrementPlay } =
    useVideos();

  const [addVisible, setAddVisible] = useState(false);
  const [playerVideo, setPlayerVideo] = useState<TikTokVideo | null>(null);
  const [filter, setFilter] = useState<FilterMode>('all');

  const displayed = filter === 'favorites' ? favorites : videos;

  const handleOpen = useCallback(
    async (video: TikTokVideo) => {
      setPlayerVideo(video);
      try {
        await incrementPlay(video.id);
      } catch {
        // silently ignore
      }
    },
    [incrementPlay]
  );

  const handleDelete = useCallback(
    (video: TikTokVideo) => {
      Alert.alert('Delete Memory?', `Remove "${video.title}" from your memories?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => remove(video.id),
        },
      ]);
    },
    [remove]
  );

  const handleSurprise = useCallback(() => {
    if (videos.length === 0) return;
    const pick = videos[Math.floor(Math.random() * videos.length)];
    handleOpen(pick);
  }, [videos, handleOpen]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>TikTok Memories</Text>
          <Text style={styles.headerSub}>
            {videos.length} video{videos.length !== 1 ? 's' : ''} saved
          </Text>
        </View>
        <View style={styles.headerActions}>
          {videos.length > 0 && (
            <TouchableOpacity style={styles.surpriseBtn} onPress={handleSurprise}>
              <Ionicons name="shuffle" size={20} color="#fff" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setAddVisible(true)}
          >
            <Ionicons name="add" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, filter === 'all' && styles.tabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.tabText, filter === 'all' && styles.tabTextActive]}>
            All ({videos.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, filter === 'favorites' && styles.tabActive]}
          onPress={() => setFilter('favorites')}
        >
          <Text
            style={[styles.tabText, filter === 'favorites' && styles.tabTextActive]}
          >
            ♥ Favorites ({favorites.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Error */}
      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="wifi-outline" size={16} color="#fe2c55" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={refresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Empty state */}
      {!loading && displayed.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="logo-tiktok" size={64} color="#333" />
          <Text style={styles.emptyTitle}>
            {filter === 'favorites' ? 'No favourites yet' : 'No memories yet'}
          </Text>
          <Text style={styles.emptySub}>
            {filter === 'favorites'
              ? 'Heart a video to mark it as a favourite'
              : 'Tap + to save your first TikTok memory'}
          </Text>
          {filter === 'all' && (
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => setAddVisible(true)}
            >
              <Text style={styles.emptyBtnText}>Save a Video</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Video list */}
      <FlatList
        data={displayed}
        keyExtractor={(v) => v.id}
        renderItem={({ item }) => (
          <VideoCard
            video={item}
            onPress={() => handleOpen(item)}
            onFavorite={() => toggleFavorite(item.id)}
            onDelete={() => handleDelete(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#fe2c55" />
        }
        contentContainerStyle={{ paddingVertical: 8 }}
        showsVerticalScrollIndicator={false}
      />

      {/* Add video modal */}
      <AddVideoModal
        visible={addVisible}
        onClose={() => setAddVisible(false)}
        onSave={save}
      />

      {/* Full-screen player */}
      <Modal
        visible={!!playerVideo}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setPlayerVideo(null)}
      >
        {playerVideo && (
          <VideoPlayer
            video={playerVideo}
            onClose={() => setPlayerVideo(null)}
          />
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#222',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  headerSub: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  surpriseBtn: {
    backgroundColor: '#222',
    padding: 10,
    borderRadius: 20,
  },
  addBtn: {
    backgroundColor: '#fe2c55',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
  },
  tabActive: {
    backgroundColor: '#fe2c55',
  },
  tabText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a0005',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
    padding: 10,
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: '#fe2c55',
    fontSize: 12,
  },
  retryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySub: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyBtn: {
    marginTop: 24,
    backgroundColor: '#fe2c55',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
