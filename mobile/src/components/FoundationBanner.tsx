import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FOUNDATION } from '../../../shared/provision/guide';
import { colors, spacing } from '../lib/theme';
import { useT } from '../i18n/I18nContext';

const ROTATE_MS = 12000;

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

  const v = FOUNDATION.verses[i];
  return (
    <Pressable
      onPress={() => setI((n) => (n + 1) % FOUNDATION.verses.length)}
      style={styles.band}
      accessibilityRole="button"
      accessibilityLabel={`${t(FOUNDATION.title)}: ${t(v.ref)}`}
    >
      <View style={styles.top}>
        <Text style={styles.label}>{t(FOUNDATION.title).toUpperCase()}</Text>
        <View style={styles.dots}>
          {FOUNDATION.verses.map((verse, n) => (
            <View key={verse.ref} style={[styles.dot, n === i && styles.dotOn]} />
          ))}
        </View>
      </View>
      <Text style={styles.verse}>"{v.kjv}"</Text>
      <Text style={styles.ref}>
        {t(v.ref)} (KJV) · {t(v.theme)}
      </Text>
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
  verse: { color: '#fff', fontSize: 12.5, fontStyle: 'italic', lineHeight: 17 },
  ref: { color: '#d7e4c4', fontSize: 10.5, fontWeight: '700' },
});
