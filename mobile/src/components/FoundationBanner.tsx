import React, { useEffect, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FOUNDATION } from '../../../shared/provision/guide';
import { colors, spacing } from '../lib/theme';
import { useT } from '../i18n/I18nContext';

const ROTATE_MS = 9000;
const COUNT = FOUNDATION.verses.length;

/**
 * The Back To Eden foundation as a slideshow under the header on every
 * screen. It moves on its own; people can swipe it or tap a dot. The slides
 * sit side by side in one row, so the band is as tall as the longest verse.
 * Verses stay in the KJV wording (see FOUNDATION in shared/provision/guide.ts).
 */
export function FoundationBanner() {
  const t = useT();
  const [i, setI] = useState(0);
  const [width, setWidth] = useState(0);
  const [paused, setPaused] = useState(false);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const go = (n: number) => {
    const next = ((n % COUNT) + COUNT) % COUNT;
    setI(next);
    scroller.current?.scrollTo({ x: next * width, animated: true });
  };

  useEffect(() => {
    if (paused || !width) return;
    const id = setTimeout(() => go(i + 1), ROTATE_MS);
    return () => clearTimeout(id);
  }, [i, paused, width]);

  const onSwipeEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    setI(Math.round(e.nativeEvent.contentOffset.x / width));
    // Resume a little after the person lets go.
    setTimeout(() => setPaused(false), 4000);
  };

  return (
    <View style={styles.band} accessibilityLabel={t(FOUNDATION.title)}>
      <View style={styles.top}>
        <Text style={styles.label}>{t(FOUNDATION.title).toUpperCase()}</Text>
        <View style={styles.dots}>
          {FOUNDATION.verses.map((verse, n) => (
            <Pressable
              key={verse.ref}
              onPress={() => go(n)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t(verse.ref)}
              accessibilityState={{ selected: n === i }}
            >
              <View style={[styles.dot, n === i && styles.dotOn]} />
            </Pressable>
          ))}
        </View>
      </View>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <ScrollView
            ref={scroller}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScrollBeginDrag={() => setPaused(true)}
            onMomentumScrollEnd={onSwipeEnd}
          >
            {FOUNDATION.verses.map((verse, n) => (
              <View
                key={verse.ref}
                style={[styles.slide, { width }]}
                accessibilityElementsHidden={n !== i}
                importantForAccessibility={n === i ? 'auto' : 'no-hide-descendants'}
              >
                <Text style={styles.verse}>"{verse.kjv}"</Text>
                <Text style={styles.ref}>
                  {t(verse.ref)} (KJV) · {t(verse.theme)}
                </Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: colors.text, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2, gap: 4 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: '#d7e4c4' },
  dots: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotOn: { width: 16, backgroundColor: '#d7e4c4' },
  slide: { gap: 3, justifyContent: 'center' },
  verse: { color: '#fff', fontSize: 12.5, fontStyle: 'italic', lineHeight: 17 },
  ref: { color: '#d7e4c4', fontSize: 10.5, fontWeight: '700' },
});
