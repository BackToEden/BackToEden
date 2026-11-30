import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  FOUNDATION,
  FRAMEWORK,
  COOK_SAFELY,
  LABEL_GUIDE,
  PROCESSING_GUIDE,
  PROCESSING_NOTE,
  PROVISION_CATEGORIES,
  PROVISION_FOODS,
  PROVISION_INTRO,
  PROVISION_PHOTO_CREDITS,
  PROVISION_SWAPS,
  ProvisionCategoryId,
  REVIEW_STATUS,
  matchMeals,
  provisionFoodById,
} from '../../../shared/provision/guide';
import { absoluteUrl } from '../lib/config';
import { colors, radius, spacing } from '../lib/theme';
import { useT } from '../i18n/I18nContext';

type Part = 'foods' | 'meals' | 'swaps' | 'processing' | 'labels' | 'safety';

const PARTS: { id: Part; label: string }[] = [
  { id: 'foods', label: 'Food cards' },
  { id: 'meals', label: 'What can I make?' },
  { id: 'swaps', label: 'Instead of...' },
  { id: 'processing', label: 'How food is processed' },
  { id: 'labels', label: 'Read the label' },
  { id: 'safety', label: 'Cook safely' },
];

/**
 * Natural Food Provision Guide on the phone: the same content as the web
 * guide (shared/provision/guide.ts). Photos load from the server, which
 * serves the web app's public images.
 */
export function ProvisionScreen() {
  const t = useT();
  const [part, setPart] = useState<Part>('foods');
  const [category, setCategory] = useState<ProvisionCategoryId>('animal');
  const [openId, setOpenId] = useState<string | null>(null);
  const [have, setHave] = useState<Set<string>>(new Set());
  const { ready, almost } = useMemo(() => matchMeals(have), [have]);

  const toggle = (id: string) =>
    setHave((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <ScrollView contentContainerStyle={styles.page}>
      {/* Our foundation: the basis of Back To Eden, first and always open */}
      <View style={[styles.card, styles.cardBody, styles.foundation]}>
        <Text style={styles.h3}>{t(FOUNDATION.title)}</Text>
        <Text style={styles.body}>{t(FOUNDATION.intro)}</Text>
        {FOUNDATION.verses.map((v) => (
          <View key={v.ref} style={styles.verse}>
            <Text style={styles.legend}>
              {t(v.ref)} · {t(v.theme)}
            </Text>
            <Text style={styles.kjv}>"{v.kjv}" (KJV)</Text>
          </View>
        ))}
      </View>

      <Text style={styles.tagline}>{t(PROVISION_INTRO.tagline)}</Text>
      <View style={styles.signature}>
        <Text style={styles.signatureTitle}>{t(PROVISION_INTRO.signature)}</Text>
        <Text style={styles.signatureBody}>{t(PROVISION_INTRO.signatureBody)}</Text>
        <Text style={styles.signatureFreedom}>{t(PROVISION_INTRO.freedom)}</Text>
      </View>

      <View style={styles.framework}>
        {FRAMEWORK.map((step, i) => (
          <View key={step.id} style={styles.step}>
            <Text style={styles.stepTitle}>
              {i + 1}. {t(step.title)}
            </Text>
            <Text style={styles.stepShort}>{t(step.short)}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.review}>{t(REVIEW_STATUS.note)}</Text>

      <View style={styles.grid}>
        {PARTS.map((p) => (
          <View key={p.id} style={styles.cell}>
            <Chip on={part === p.id} onPress={() => setPart(p.id)} label={t(p.label)} />
          </View>
        ))}
      </View>

      {part === 'foods' && (
        <View style={styles.gap}>
          <View style={styles.grid}>
            {PROVISION_CATEGORIES.map((c) => (
              <View key={c.id} style={styles.cell}>
                <Chip
                  small
                  on={category === c.id}
                  onPress={() => setCategory(c.id)}
                  label={`${c.letter}. ${t(c.title)} (${PROVISION_FOODS.filter((f) => f.category === c.id).length})`}
                />
              </View>
            ))}
          </View>
          {PROVISION_FOODS.filter((f) => f.category === category).map((food) => {
            const open = openId === food.id;
            const uri = absoluteUrl(food.image ?? null);
            const credit = PROVISION_PHOTO_CREDITS[food.id];
            return (
              <Pressable
                key={food.id}
                onPress={() => setOpenId(open ? null : food.id)}
                style={styles.card}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
              >
                {uri && <Image source={{ uri }} style={styles.photo} resizeMode="cover" />}
                <View style={styles.cardBody}>
                  <Text style={styles.foodName}>{t(food.name)}</Text>
                  {food.aka && <Text style={styles.aka}>{food.aka}</Text>}
                  <View style={styles.tags}>
                    {food.nutrients.map((n) => (
                      <Text key={n} style={styles.tag}>
                        {t(n)}
                      </Text>
                    ))}
                  </View>
                  {open ? (
                    <>
                      <Section title={t('Why it matters')} stage={t('Understanding')} body={t(food.whyItMatters)} />
                      <Section title={t('Practical use')} stage={t('Wisdom')} body={t(food.practicalUse)} />
                      {food.processing && (
                        <Section title={t('How processing changes it')} stage={t('Understanding')} body={t(food.processing)} />
                      )}
                      <Section title={t('Food wisdom')} stage={t('Wisdom')} body={t(food.foodWisdom)} />
                      {food.cookTo && (
                        <Section
                          title={t('Cook safely')}
                          stage={t('Wisdom')}
                          body={t('Cook to at least {temp} in the thickest part. Use a food thermometer: colour and cooking time alone are not reliable.', { temp: t(food.cookTo) })}
                        />
                      )}
                      {credit && (
                        <Text style={styles.credit}>
                          {t('Photo')}: {credit.by}, {credit.license}
                        </Text>
                      )}
                    </>
                  ) : (
                    <Text style={styles.more}>{t('Open food card')} ›</Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {part === 'meals' && (
        <View style={styles.gap}>
          <Text style={styles.h3}>{t('Tick the foods you have at home')}</Text>
          <Text style={styles.small}>
            {t('We will suggest simple meals you can make with them. Onions, tomatoes, oil, salt and spices are assumed.')}
          </Text>
          {PROVISION_CATEGORIES.map((c) => (
            <View key={c.id} style={styles.gapSm}>
              <Text style={styles.legend}>
                {c.letter}. {t(c.title)}
              </Text>
              <View style={styles.wrap}>
                {PROVISION_FOODS.filter((f) => f.category === c.id).map((f) => (
                  <Chip key={f.id} small on={have.has(f.id)} onPress={() => toggle(f.id)} label={t(f.name)} />
                ))}
              </View>
            </View>
          ))}
          {have.size === 0 ? (
            <Text style={styles.small}>{t('Choose a few foods above to see meal ideas.')}</Text>
          ) : (
            <>
              <Text style={styles.h3}>
                {t('You can make these now')} ({ready.length})
              </Text>
              {ready.length === 0 && (
                <Text style={styles.small}>{t('Nothing complete yet - tick a staple and a protein or vegetable.')}</Text>
              )}
              {[...ready, ...almost].map(({ meal, missing }) => (
                <View key={meal.id} style={styles.card}>
                  <View style={styles.cardBody}>
                    <Text style={styles.foodName}>{t(meal.name)}</Text>
                    <Text style={styles.aka}>{t(meal.time)}</Text>
                    {missing.length > 0 && (
                      <Text style={styles.missing}>
                        {t('You still need one of:')} {missing[0].map((id) => t(provisionFoodById(id)!.name)).join(', ')}
                      </Text>
                    )}
                    <Text style={styles.small}>
                      {t('Kitchen basics:')} {t(meal.basics)}
                    </Text>
                    {meal.steps.map((s, i) => (
                      <Text key={s} style={styles.body}>
                        {i + 1}. {t(s)}
                      </Text>
                    ))}
                  </View>
                </View>
              ))}
            </>
          )}
        </View>
      )}

      {part === 'swaps' && (
        <View style={styles.gap}>
          {PROVISION_SWAPS.map((s) => (
            <View key={s.id} style={[styles.card, styles.cardBody]}>
              <Text style={styles.instead}>
                {t('Instead of')}: {t(s.instead)}
              </Text>
              <Text style={styles.choose}>
                {t('Choose')}: {t(s.choose)}
              </Text>
              <Text style={styles.small}>{t(s.why)}</Text>
            </View>
          ))}
          <View style={[styles.card, styles.cardBody]}>
            <Text style={styles.h3}>{t(PROCESSING_NOTE.title)}</Text>
            <Text style={styles.body}>{t(PROCESSING_NOTE.body)}</Text>
          </View>
        </View>
      )}

      {part === 'labels' && (
        <View style={styles.gap}>
          <Text style={styles.h3}>{t(LABEL_GUIDE.title)}</Text>
          <Text style={styles.small}>{t(LABEL_GUIDE.intro)}</Text>
          {LABEL_GUIDE.tips.map((tip, i) => (
            <View key={tip.id} style={[styles.card, styles.cardBody]}>
              <Text style={styles.foodName}>
                {i + 1}. {t(tip.title)}
              </Text>
              <Text style={styles.body}>{t(tip.body)}</Text>
            </View>
          ))}
        </View>
      )}

      {part === 'processing' && (
        <View style={styles.gap}>
          <Text style={styles.h3}>{t(PROCESSING_GUIDE.title)}</Text>
          <Text style={styles.small}>{t(PROCESSING_GUIDE.intro)}</Text>
          <View style={[styles.card, styles.cardBody]}>
            <Text style={styles.foodName}>{t(PROCESSING_GUIDE.grain.title)}</Text>
            {PROCESSING_GUIDE.grain.parts.map((part) => (
              <Text key={part.id} style={styles.body}>
                <Text style={styles.bold}>{t(part.name)}: </Text>
                {t(part.body)}
              </Text>
            ))}
          </View>
          {PROCESSING_GUIDE.sections.map((sec) => (
            <View key={sec.id} style={[styles.card, styles.cardBody]}>
              <Text style={styles.foodName}>{t(sec.title)}</Text>
              <Text style={styles.body}>{t(sec.body)}</Text>
            </View>
          ))}
          <Text style={styles.h3}>{t('Levels of processing')}</Text>
          {PROCESSING_GUIDE.levels.map((level, i) => (
            <View key={level.id} style={[styles.card, styles.cardBody]}>
              <Text style={styles.foodName}>
                {i + 1}. {t(level.name)}
              </Text>
              <Text style={styles.small}>{t(level.examples)}</Text>
            </View>
          ))}
          <Text style={styles.h3}>{t(PROCESSING_GUIDE.example.title)}</Text>
          {PROCESSING_GUIDE.example.rows.map((row) => (
            <View key={row.id} style={[styles.card, styles.cardBody]}>
              <Text style={styles.foodName}>{t(row.name)}</Text>
              <Text style={styles.small}>
                {t('Ingredients')}: {t(row.ingredients)}
              </Text>
              <Text style={styles.body}>{t(row.note)}</Text>
            </View>
          ))}
        </View>
      )}

      {part === 'safety' && (
        <View style={styles.gap}>
          <Text style={styles.h3}>{t(COOK_SAFELY.title)}</Text>
          <Text style={styles.small}>{t(COOK_SAFELY.intro)}</Text>
          <View style={[styles.card, styles.cardBody]}>
            {COOK_SAFELY.temps.map((row) => (
              <View key={row.id} style={styles.tempRow}>
                <Text style={[styles.body, styles.flex1]}>{t(row.food)}</Text>
                <Text style={styles.temp}>{row.temp}</Text>
              </View>
            ))}
          </View>
          {COOK_SAFELY.rules.map((rule) => (
            <View key={rule.id} style={[styles.card, styles.cardBody]}>
              <Text style={styles.foodName}>{t(rule.title)}</Text>
              <Text style={styles.body}>{t(rule.body)}</Text>
            </View>
          ))}
        </View>
      )}

    </ScrollView>
  );
}

function Chip({ label, on, onPress, small }: { label: string; on: boolean; onPress: () => void; small?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, small && styles.chipSmall, on && styles.chipOn]}
    >
      <Text style={[styles.chipText, small && styles.chipTextSmall, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

function Section({ title, stage, body }: { title: string; stage: string; body: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {title} <Text style={styles.stage}>{stage.toUpperCase()}</Text>
      </Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl * 2 },
  tagline: { fontSize: 16, fontWeight: '700', color: colors.primary },
  signature: { backgroundColor: colors.text, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  signatureTitle: { color: '#fff', fontSize: 19, fontWeight: '800' },
  signatureBody: { color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 19 },
  signatureFreedom: { color: '#d7e4c4', fontSize: 13, fontWeight: '700' },
  framework: { gap: spacing.xs },
  step: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
  stepTitle: { fontSize: 12, fontWeight: '800', color: colors.text, letterSpacing: 0.5 },
  stepShort: { fontSize: 13, color: colors.primary, fontWeight: '600', marginTop: 2 },
  review: { fontSize: 11, color: colors.muted, backgroundColor: colors.accentSoft, padding: spacing.sm, borderRadius: radius.sm },
  pills: { gap: spacing.sm, paddingVertical: 2 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: { width: '48.5%' },
  chip: { minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8 },
  chipSmall: { borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 6 },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.text, textAlign: 'center' },
  chipTextSmall: { fontSize: 12, fontWeight: '600' },
  chipTextOn: { color: '#fff' },
  gap: { gap: spacing.md },
  gapSm: { gap: spacing.xs },
  card: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  cardBody: { padding: spacing.md, gap: spacing.xs },
  photo: { width: '100%', height: 150, backgroundColor: colors.tintSoft },
  foodName: { fontSize: 15, fontWeight: '700', color: colors.text },
  aka: { fontSize: 11, color: colors.mutedLight },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 2 },
  tag: { fontSize: 11, fontWeight: '600', color: colors.primaryDark, backgroundColor: colors.tintSoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill, overflow: 'hidden' },
  more: { fontSize: 12, fontWeight: '700', color: colors.primary, marginTop: spacing.xs },
  section: { marginTop: spacing.sm, gap: 2 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.text },
  stage: { fontSize: 10, color: colors.mutedLight, fontWeight: '700' },
  body: { fontSize: 13, color: colors.textBody, lineHeight: 19 },
  small: { fontSize: 12, color: colors.muted, lineHeight: 17 },
  h3: { fontSize: 15, fontWeight: '700', color: colors.text },
  legend: { fontSize: 11, fontWeight: '700', color: colors.muted, letterSpacing: 0.5 },
  missing: { fontSize: 12, color: colors.accent, fontWeight: '600' },
  instead: { fontSize: 13, color: colors.accent, fontWeight: '700' },
  choose: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  credit: { fontSize: 10, color: colors.mutedLight, marginTop: spacing.sm },
  foundation: { borderColor: colors.primary, borderWidth: 1.5 },
  verse: { borderLeftWidth: 3, borderColor: colors.primary, paddingLeft: spacing.sm, marginTop: spacing.sm, gap: 2 },
  bold: { fontWeight: '700', color: colors.text },
  flex1: { flex: 1 },
  tempRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 4, borderBottomWidth: 1, borderColor: colors.borderSoft },
  temp: { fontSize: 14, fontWeight: '800', color: colors.text },
  kjv: { fontSize: 13, fontStyle: 'italic', color: colors.text },
});
