/**
 * Fasting schedules and the educational content behind the Fasting Journey.
 *
 * Content notes, because this is health material and not marketing copy:
 *
 *  - Everything here is written in English and translated at render time
 *    through t(), like the rest of the app.
 *  - The physiology below is the broadly agreed picture of what happens as a
 *    fast lengthens. Where the human evidence is weaker than the popular claim
 *    (autophagy, longevity) the text says so rather than repeating the claim.
 *  - The safety list is not decorative. This app is aimed at people eating on a
 *    tight budget in South Africa, where going without food is often not a
 *    choice, and where TB and ARV treatment that must be taken with food is
 *    common. Both cases are called out explicitly.
 *  - Nothing here is medical advice, and the UI says so.
 */

import { FastingSchedule } from '../types';

export const FASTING_SCHEDULES: FastingSchedule[] = [
  {
    id: '12-12',
    label: '12:12',
    name: 'Overnight rest',
    fastHours: 12,
    eatHours: 12,
    level: 'gentle',
    blurb: 'Dinner at 19:00, breakfast at 07:00. Most people already do this without calling it fasting.',
  },
  {
    id: '14-10',
    label: '14:10',
    name: 'Gentle start',
    fastHours: 14,
    eatHours: 10,
    level: 'gentle',
    blurb: 'Push breakfast two hours later and keep the rest of your day normal.',
  },
  {
    id: '16-8',
    label: '16:8',
    name: 'The classic window',
    fastHours: 16,
    eatHours: 8,
    level: 'common',
    blurb: 'The most studied daily pattern. Usually skipping breakfast and eating between about 12:00 and 20:00.',
  },
];

/**
 * Final prototype review (30 November 2026): the general wellness tracker keeps
 * only the gentlest daily schedules, shown as options rather than levels or
 * goals. 18:6, 20:4, one meal a day and custom targets were removed. The list
 * still needs review by a health professional before launch.
 */
export const DEFAULT_SCHEDULE_ID = '12-12';

export function scheduleById(id: string): FastingSchedule | undefined {
  return FASTING_SCHEDULES.find((s) => s.id === id);
}

/**
 * What the body is doing as the hours pass.
 *
 * `fromHours` is inclusive, and the last stage is open-ended. These are
 * approximate and vary with the person, the last meal and activity - the UI
 * frames them as a guide, not a readout of anything measured.
 */
export interface MetabolicStage {
  fromHours: number;
  title: string;
  body: string;
  /** Tailwind-ready accent, deepening as the fast lengthens. */
  tone: string;
}

export const METABOLIC_STAGES: MetabolicStage[] = [
  {
    fromHours: 0,
    title: 'Fed state',
    body: 'Your last meal is still being digested. Insulin is raised, and the body is storing energy rather than drawing on its reserves.',
    tone: '#a8b89a',
  },
  {
    fromHours: 4,
    title: 'Settling down',
    body: 'Blood sugar and insulin drop back towards baseline. The liver starts releasing stored glucose to keep levels steady.',
    tone: '#8da87c',
  },
  {
    fromHours: 12,
    title: 'Stores running low',
    body: 'The liver’s glucose store is thinning out, so more of your fuel starts coming from fat. Hunger often arrives in waves here and passes.',
    tone: '#6f9159',
  },
  {
    fromHours: 16,
    title: 'Fat becomes the main fuel',
    body: 'Fatty acids take over the bulk of the work and ketones begin to rise. Many people report a clear-headed stretch around this point.',
    tone: '#4e6b3e',
  },
  {
    fromHours: 18,
    title: 'Ketones climbing',
    body: 'Ketones become a real fuel for the brain. This is the window usually linked to cellular clean-up (autophagy) — though most of that evidence is from animals, not people.',
    tone: '#3e5531',
  },
  {
    fromHours: 24,
    title: 'Extended fast',
    body: 'Past a day, growth hormone rises and ketones keep climbing, but so do the risks — low blood sugar, dizziness, electrolyte loss. Rare, planned, and ideally with medical advice.',
    tone: '#7a4e32',
  },
];

export function stageForHours(hours: number): MetabolicStage {
  let current = METABOLIC_STAGES[0];
  for (const stage of METABOLIC_STAGES) {
    if (hours >= stage.fromHours) current = stage;
  }
  return current;
}

export function nextStage(hours: number): MetabolicStage | null {
  return METABOLIC_STAGES.find((s) => s.fromHours > hours) || null;
}

// --- Education panel content ----------------------------------------------

/** Client wording (final prototype review). Shown before the timer can start. */
export const SAFETY_INTRO =
  'Fasting may not be suitable for everyone. Seek advice from a healthcare professional before fasting if you have a medical condition or take medication that may be affected by changes in meal timing.';

export const SAFETY_NOT_RECOMMENDED = [
  'People under 18.',
  'Pregnant or breastfeeding women.',
  'People who are underweight, frail or recovering from illness.',
  'People with a current or previous eating disorder.',
  'People with diabetes, particularly those using insulin or medication that can cause low blood sugar.',
  'People whose medical conditions or medication requirements require regular meals.',
];

export const MEDICATION_WARNING =
  'Some medications must be taken with food or at specific times. Never change, delay or skip medication to accommodate a fasting schedule. Ask your healthcare provider or pharmacist about your particular medication.';

export const FOOD_ACCESS_MESSAGE =
  'Fasting by choice and going hungry because there is nothing to cook are completely different things.';

export const SYMPTOM_GUIDANCE =
  'If you feel dizzy, faint, shaky or unwell, stop fasting, eat or drink as appropriate, and seek medical advice if symptoms persist or are severe.';

export const BREAKING_FAST =
  'When it is time to eat, choose a balanced and nourishing meal that suits your household and your nutritional needs. Include a suitable source of protein, vegetables and a staple food where available. There is no general need to begin with a tiny snack and wait before eating a normal meal after an ordinary overnight fasting period.';

export const OPENING_MESSAGE =
  'If fasting is suitable for you, choose an eating schedule that fits your circumstances. Start gently and listen to your body. Fasting is optional and is not required for good health.';

export const TIMER_NOTE =
  'Remember: These changes do not happen at fixed hours. Your fasting timer only tracks time since your last meal. It does not measure insulin, blood glucose, fat burning or ketone levels.';

export interface EducationSection {
  id: string;
  title: string;
  /** Short line under the heading, shown while the section is collapsed. */
  summary: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Rendered as a warning block rather than body text. */
  caution?: boolean;
}

export const EDUCATION_SECTIONS: EducationSection[] = [
  {
    id: 'what',
    title: 'What intermittent fasting actually is',
    summary: 'An eating schedule, not a diet.',
    paragraphs: [
      'Intermittent fasting is an eating schedule that alternates between periods of eating and periods when no food is consumed. It focuses on when you eat rather than prescribing exactly what you should eat. Some people choose to leave an overnight gap between their evening meal and breakfast. However, fasting is not suitable for everyone and is not necessary for good health.',
    ],
  },
  {
    id: 'body',
    title: 'What happens in the body',
    summary: 'How the body uses energy between meals.',
    paragraphs: [
      'After a meal, the body uses energy from the food you have eaten. Insulin helps the body use and store some of this energy.',
      'As time passes without food, insulin levels generally decrease. The body continues using stored energy, including glucose stored in the liver and energy from fat.',
      'The balance between these energy sources changes gradually and differs from person to person. It depends on factors such as your previous meal, physical activity and individual metabolism.',
      'During longer periods without food, the liver may also produce ketones, which can be used as an alternative energy source.',
      'Remember: These changes do not happen at fixed hours. Your fasting timer only tracks time since your last meal. It does not measure insulin, blood glucose, fat burning or ketone levels.',
    ],
  },
  {
    id: 'safety',
    title: 'Who should not fast',
    summary: 'Read this part before you start.',
    caution: true,
    paragraphs: [
      'Fasting may not be suitable for everyone. Seek advice from a healthcare professional before fasting if you have a medical condition or take medication that may be affected by changes in meal timing.',
      'Fasting is not recommended for:',
    ],
    bullets: SAFETY_NOT_RECOMMENDED,
  },
  {
    id: 'medication',
    title: 'Medication',
    summary: 'Your treatment comes first.',
    caution: true,
    paragraphs: [MEDICATION_WARNING, FOOD_ACCESS_MESSAGE],
  },
  {
    id: 'howto',
    title: 'How to fast well',
    summary: 'Drinks, how you feel, and the usual mistakes.',
    bullets: [
      'Water, rooibos, black tea and black coffee are fine while fasting.',
      SYMPTOM_GUIDANCE,
      'Do not treat the window as a reward. Eating double because you waited is the most common way people get nothing out of this.',
      'Protect protein and vegetables. A shorter window makes it easier to fall short on protein, iron and calcium, so put those in the meal deliberately.',
      'Sleep matters more than the schedule. A badly slept night makes fasting much harder and hunger much louder.',
    ],
  },
  {
    id: 'breakfast',
    title: 'When it is time to eat',
    summary: 'A balanced, nourishing meal.',
    paragraphs: [BREAKING_FAST],
    bullets: [
      'Eggs — complete protein, cooks in minutes, among the cheapest protein per rand.',
      'Lentils or sugar beans — protein plus iron and fibre, and a pot stretches over several meals.',
      'Morogo or spinach — iron, vitamin A and folate for very little money.',
      '100% whole-grain mabele or rolled oats — a whole-grain staple with fibre.',
      'Pilchards in tomato — omega-3 and calcium straight from the tin, no cooking needed.',
      'Peanut butter on brown bread — fat and protein together, useful when there is no time to cook.',
    ],
  },
];
