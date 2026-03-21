import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar, Linking } from 'react-native';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import * as Notifications from 'expo-notifications';

import { HomeScreen } from './src/screens/HomeScreen';
import { widgetTaskHandler } from './widget/widgetTaskHandler';

// Register Android widget task handler
registerWidgetTaskHandler(widgetTaskHandler);

// Configure push notification behaviour
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export type RootStackParamList = {
  Home: { videoId?: string } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = React.createRef<NavigationContainerRef<RootStackParamList>>();

// Handle deep links (e.g. tiktokwidget://open?videoId=xxx from the widget click)
function handleUrl(url: string | null) {
  if (!url) return;
  try {
    const parsed = new URL(url);
    const videoId = parsed.searchParams.get('videoId');
    if (videoId && navigationRef.current?.isReady()) {
      navigationRef.current.navigate('Home', { videoId });
    }
  } catch {
    // Ignore malformed links
  }
}

export default function App() {
  useEffect(() => {
    // Handle deep link that opened the app
    Linking.getInitialURL().then(handleUrl);

    // Subscribe to deep links while app is running
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#000' },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
