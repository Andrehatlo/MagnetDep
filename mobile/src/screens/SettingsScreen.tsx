import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  requestNotificationPermission,
  scheduleMemoryReminder,
  cancelMemoryReminder,
  sendInstantReminder,
} from '../services/notifications';

export function SettingsScreen() {
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderHour, setReminderHour] = useState(20);

  useEffect(() => {
    // Assume reminders are enabled if we haven't toggled off
    // In production you'd persist this in AsyncStorage
  }, []);

  const toggleReminders = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'Permission Denied',
          'Please enable notifications in your device settings to receive memory reminders.'
        );
        return;
      }
      await scheduleMemoryReminder(reminderHour);
      setRemindersEnabled(true);
      Alert.alert('Reminders On', `You'll get a daily TikTok memory at ${reminderHour}:00.`);
    } else {
      await cancelMemoryReminder();
      setRemindersEnabled(false);
    }
  };

  const testReminder = async () => {
    await sendInstantReminder();
    Alert.alert('Test Sent', 'Check your notification shade!');
  };

  const hours = [8, 9, 12, 14, 18, 20, 21, 22];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      {/* Widget section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Home Screen Widget</Text>
        <View style={styles.card}>
          <Ionicons name="grid-outline" size={20} color="#fe2c55" style={styles.cardIcon} />
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Add Widget</Text>
            <Text style={styles.cardDesc}>
              Long-press your home screen → Widgets → TikTok Memory to add the widget.
              It shows a random saved video and refreshes hourly.
            </Text>
          </View>
        </View>
      </View>

      {/* Reminder section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Reminders</Text>
        <View style={styles.card}>
          <Ionicons name="notifications-outline" size={20} color="#fe2c55" style={styles.cardIcon} />
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Memory Reminder</Text>
            <Text style={styles.cardDesc}>
              Receive a daily notification to replay a random saved TikTok memory.
            </Text>
          </View>
          <Switch
            value={remindersEnabled}
            onValueChange={toggleReminders}
            trackColor={{ true: '#fe2c55', false: '#333' }}
            thumbColor="#fff"
          />
        </View>

        {remindersEnabled && (
          <View style={styles.hourPicker}>
            <Text style={styles.hourLabel}>Reminder time</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {hours.map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[
                    styles.hourChip,
                    reminderHour === h && styles.hourChipActive,
                  ]}
                  onPress={() => {
                    setReminderHour(h);
                    scheduleMemoryReminder(h);
                  }}
                >
                  <Text
                    style={[
                      styles.hourChipText,
                      reminderHour === h && styles.hourChipTextActive,
                    ]}
                  >
                    {h}:00
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <TouchableOpacity style={styles.testBtn} onPress={testReminder}>
          <Ionicons name="flash-outline" size={16} color="#fe2c55" />
          <Text style={styles.testBtnText}>Send Test Reminder</Text>
        </TouchableOpacity>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <Ionicons name="logo-tiktok" size={20} color="#fe2c55" style={styles.cardIcon} />
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>TikTok Memory</Text>
            <Text style={styles.cardDesc}>
              Save TikTok videos you love and replay them as home screen memories.
              Videos are saved locally — no data leaves your device.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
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
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardDesc: {
    color: '#888',
    fontSize: 12,
    lineHeight: 18,
  },
  hourPicker: {
    marginBottom: 12,
  },
  hourLabel: {
    color: '#666',
    fontSize: 12,
    marginBottom: 8,
  },
  hourChip: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 8,
  },
  hourChipActive: {
    backgroundColor: '#fe2c55',
  },
  hourChipText: {
    color: '#888',
    fontSize: 13,
  },
  hourChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  testBtnText: {
    color: '#fe2c55',
    fontSize: 13,
  },
});
