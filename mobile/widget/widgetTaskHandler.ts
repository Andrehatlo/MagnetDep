/**
 * Widget Task Handler
 *
 * This module handles widget lifecycle events:
 *  - WIDGET_ADDED    — first render when user places the widget
 *  - WIDGET_UPDATE   — periodic update (every hour per app.json config)
 *  - WIDGET_RESIZED  — widget was resized by the user
 *  - WIDGET_DELETED  — widget was removed
 *  - WIDGET_CLICK    — user tapped an action area
 *
 * Register this with registerWidgetTaskHandler() in your Expo entry file.
 */

import { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { renderWidget } from 'react-native-android-widget';
import { TikTokMemoryWidget, WidgetVideoData } from './TikTokMemoryWidget';
import React from 'react';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3001';

async function fetchRandomVideo(): Promise<WidgetVideoData | null> {
  try {
    const res = await fetch(`${BASE_URL}/api/videos/random`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data) return null;
    return {
      id: data.id,
      title: data.title || 'TikTok Video',
      author: data.author || 'Unknown',
      thumbnailUrl: data.thumbnailUrl || null,
      localThumbnailUrl: data.localThumbnail ? `${BASE_URL}${data.localThumbnail}` : null,
      note: data.note || null,
    };
  } catch {
    return null;
  }
}

async function renderMemoryWidget(widgetName: string) {
  const video = await fetchRandomVideo();
  await renderWidget({
    widgetName,
    // @ts-ignore – JSX element compatible
    renderFunction: () => React.createElement(TikTokMemoryWidget, { video }),
  });
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetAction, widgetName, widgetInfo, clickActionData } = props;

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      await renderMemoryWidget(widgetName);
      break;

    case 'WIDGET_DELETED':
      // Nothing to clean up
      break;

    case 'WIDGET_CLICK': {
      const action = (clickActionData as any)?.action || '';

      if (action === 'REFRESH_WIDGET') {
        await renderMemoryWidget(widgetName);
      }
      // OPEN_VIDEO and OPEN_APP are handled by the main React Native app
      // via the deep-link scheme defined in app.json
      break;
    }

    default:
      break;
  }
}
