import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FOUNDATION } from '../../../shared/provision/guide';
import { colors, spacing } from '../lib/theme';
import { useT } from '../i18n/I18nContext';

const ROTATE_MS = 12000;
const LONGEST = FOUNDATION.verses.reduce((a, b) => (b.kjv.length > a.kjv.length ? b : a));

/**
 * The Back To Eden foundation, under the header on every screen. Cycles
 * through the verses; tapping moves to the next one. Verses stay in the KJV
 * wording (see FOUNDATION in shared/provision/guide.ts).
 */
export function FoundationBanner() {
  const t = useT();
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % FOUNDATION.verses.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [i]);

  return (
    <Pressable
      onPress={() => setI((n) => (n + 1) % FOUNDATION.verses.length)}
      style={styles.band}
      accessibilityRole="button"
      accessibilityLabel={`${t(FOUNDATION.title)}: ${t(FOUNDATION.verses[i].ref)}`}
    >
      <View style={styles.top}>
        <Text style={styles.label}>{t(FOUNDATION.title).toUpperCase()}</Text>
        <View style={styles.dots}>
          {FOUNDATION.verses.map((verse, n) => (
            <View key={verse.ref} style={[styles.dot, n === i && styles.dotOn]} />
          ))}
        </View>
      </View>
      {/* All verses share one spot; only the current one is visible, so the
          band keeps the height of the longest verse and the screen below does
          not jump when it changes. */}
      <View>
        {/* Invisible copy of the longest verse: sets the height. */}
        <View style={[styles.slide, styles.spacer]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.verse}>"{LONGEST.kjv}"</Text>
          <Text style={styles.ref}>
            {t(LONGEST.ref)} (KJV) · {t(LONGEST.theme)}
          </Text>
        </View>
        {FOUNDATION.verses.map((verse, n) => (
          <View
            key={verse.ref}
            style={[styles.slide, styles.layer, n !== i && styles.hidden]}
            accessibilityElementsHidden={n !== i}
          >
            <Text style={styles.verse}>"{verse.kjv}"</Text>
            <Text style={styles.ref}>
              {t(verse.ref)} (KJV) · {t(verse.theme)}
            </Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: colors.text, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2, gap: 3 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: '#d7e4c4' },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotOn: { width: 16, backgroundColor: '#d7e4c4' },
  slide: { gap: 3 },
  spacer: { opacity: 0 },
  layer: { position: 'absolute', left: 0, right: 0, top: 0 },
  hidden: { opacity: 0 },
  verse: { color: '#fff', fontSize: 12.5, fontStyle: 'italic', lineHeight: 17 },
  ref: { color: '#d7e4c4', fontSize: 10.5, fontWeight: '700' },
});
