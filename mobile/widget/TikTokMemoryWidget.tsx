/**
 * Android Home Screen Widget
 *
 * Renders using react-native-android-widget.
 * Shows a random saved TikTok memory with thumbnail, author, and a tap-to-open action.
 *
 * The widget updates every hour (see app.json updatePeriodMillis).
 * A background task also lets the user force-refresh.
 */

import React from 'react';
import {
  FlexWidget,
  ImageWidget,
  TextWidget,
  SvgWidget,
} from 'react-native-android-widget';

export interface WidgetVideoData {
  id: string;
  title: string;
  author: string;
  thumbnailUrl: string | null;
  localThumbnailUrl: string | null;
  note: string | null;
}

interface Props {
  video: WidgetVideoData | null;
}

const TIKTOK_ICON_SVG = `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.19 8.19 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.02-.07z" fill="#FE2C55"/>
</svg>`;

export function TikTokMemoryWidget({ video }: Props) {
  if (!video) {
    return (
      <FlexWidget
        style={{
          height: 'match_parent',
          width: 'match_parent',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#111111',
          borderRadius: 16,
        }}
        clickAction="OPEN_APP"
      >
        <SvgWidget svg={TIKTOK_ICON_SVG} style={{ width: 40, height: 40 }} />
        <TextWidget
          text="No memories yet"
          style={{
            fontSize: 12,
            fontFamily: 'sans-serif',
            color: '#888888',
            marginTop: 8,
          }}
        />
        <TextWidget
          text="Tap to add one"
          style={{
            fontSize: 11,
            fontFamily: 'sans-serif',
            color: '#555555',
            marginTop: 4,
          }}
        />
      </FlexWidget>
    );
  }

  const thumb = video.localThumbnailUrl || video.thumbnailUrl;

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'row',
        backgroundColor: '#111111',
        borderRadius: 16,
        overflow: 'hidden',
      }}
      clickAction="OPEN_VIDEO"
      clickActionData={{ videoId: video.id }}
    >
      {/* Thumbnail */}
      <FlexWidget
        style={{
          width: 90,
          height: 'match_parent',
          position: 'relative',
        }}
      >
        {thumb ? (
          <ImageWidget
            image={thumb}
            imageWidth={90}
            imageHeight={130}
            style={{ width: 90, height: 'match_parent' }}
          />
        ) : (
          <FlexWidget
            style={{
              width: 90,
              height: 'match_parent',
              backgroundColor: '#1a1a1a',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SvgWidget svg={TIKTOK_ICON_SVG} style={{ width: 32, height: 32 }} />
          </FlexWidget>
        )}

        {/* Play icon overlay */}
        <FlexWidget
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.3)',
          }}
        >
          <SvgWidget
            svg={`<svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="12" fill="rgba(0,0,0,0.5)"/><polygon points="9,7 18,12 9,17" fill="white"/></svg>`}
            style={{ width: 32, height: 32 }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Info */}
      <FlexWidget
        style={{
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 10,
        }}
      >
        {/* "Remember This" label */}
        <FlexWidget
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <SvgWidget
            svg={`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#FE2C55"/></svg>`}
            style={{ width: 12, height: 12 }}
          />
          <TextWidget
            text="  Remember This"
            style={{
              fontSize: 10,
              fontFamily: 'sans-serif-medium',
              color: '#FE2C55',
            }}
          />
        </FlexWidget>

        <TextWidget
          text={`@${video.author}`}
          style={{
            fontSize: 11,
            fontFamily: 'sans-serif-medium',
            color: '#FE2C55',
            marginBottom: 4,
          }}
          maxLines={1}
        />

        <TextWidget
          text={video.title}
          style={{
            fontSize: 12,
            fontFamily: 'sans-serif',
            color: '#FFFFFF',
            marginBottom: 4,
          }}
          maxLines={2}
        />

        {video.note ? (
          <TextWidget
            text={`"${video.note}"`}
            style={{
              fontSize: 10,
              fontFamily: 'sans-serif-light-italic',
              color: '#AAAAAA',
            }}
            maxLines={1}
          />
        ) : null}

        {/* Refresh button */}
        <FlexWidget
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
          }}
          clickAction="REFRESH_WIDGET"
        >
          <SvgWidget
            svg={`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" fill="#555555"/></svg>`}
            style={{ width: 16, height: 16 }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}
