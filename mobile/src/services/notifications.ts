/**
 * Notification Service
 *
 * Schedules periodic "Remember this video" notifications so the user
 * is nudged to re-watch a random saved memory.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { VideoAPI } from './api';

const CHANNEL_ID = 'tiktok-memory-reminders';
const REMINDER_TRIGGER_ID = 'daily-memory-reminder';

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'TikTok Memory Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#fe2c55',
    });
  }

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleMemoryReminder(hour = 20) {
  // Cancel previous daily reminder if any
  await Notifications.cancelScheduledNotificationAsync(REMINDER_TRIGGER_ID).catch(
    () => {}
  );

  let video = null;
  try {
    video = await VideoAPI.getRandom();
  } catch {
    // use generic copy if backend is unreachable
  }

  const title = video ? `Remember @${video.author}?` : 'Time to revisit a memory!';
  const body = video?.title || 'Tap to replay one of your saved TikTok memories.';

  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_TRIGGER_ID,
    content: {
      title,
      body,
      data: { videoId: video?.id },
      categoryIdentifier: 'memory_reminder',
    },
    trigger: {
      hour,
      minute: 0,
      repeats: true,
      channelId: CHANNEL_ID,
    } as any,
  });
}

export async function cancelMemoryReminder() {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_TRIGGER_ID).catch(
    () => {}
  );
}

export async function sendInstantReminder(videoId?: string) {
  let video = null;
  if (videoId) {
    try {
      video = await VideoAPI.getOne(videoId);
    } catch {
      //
    }
  }
  if (!video) {
    try {
      video = await VideoAPI.getRandom();
    } catch {
      //
    }
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: video ? `Remember @${video.author}?` : 'Remember this video?',
      body: video?.title || 'Tap to replay a saved TikTok memory.',
      data: { videoId: video?.id },
    },
    trigger: null, // fire immediately
  });
}
