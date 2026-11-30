import React, { useState } from 'react';
import {
  FoodCategory,
  FoodItem,
  CurrencyCode,
  HealthFocus,
  WeightGoal,
  NutrientTag,
} from '../types';
import { FOOD_DATABASE } from '../data/foodDatabase';
import { formatPrice } from '../utils/currency';
import { useT } from '../i18n/useTranslation';
import { Plus, Check, ChevronDown, ChevronUp, Filter, Leaf, HeartPulse, CookingPot, ArrowDownUp, BookOpen, ShieldAlert, Info } from 'lucide-react';
import { PriceNote } from './PriceNote';

/**
 * Health concerns. The tagged foods fit eating patterns with good evidence
 * (DASH, Mediterranean-style, higher fibre); the wording says so and never
 * claims a food treats, prevents or reverses a condition. Awaiting review by
 * a registered dietitian, like the rest of the nutrition content.
 */
const HEALTH_FOCUS_OPTIONS: {
  id: HealthFocus;
  label: string;
  rationale: string;
}[] = [
  {
    id: 'blood-pressure',
    label: 'High blood pressure',
    rationale:
      'Eating patterns such as DASH, rich in vegetables, legumes, whole grains and fish and low in salt, are commonly recommended for people with high blood pressure. These foods fit that pattern. No single food treats high blood pressure; keep taking any medicine you are prescribed.',
  },
  {
    id: 'diabetes',
    label: 'Diabetes',
    rationale:
      'Legumes, whole grains, non-starchy vegetables and protein foods, in sensible portions, are commonly included in eating plans for people with diabetes. Portion size matters as much as the food. Follow your clinic or dietitian, especially if you use insulin or tablets.',
  },
  {
    id: 'inflammation',
    label: 'Inflammation',
    rationale:
      'Eating patterns rich in oily fish, vegetables, legumes and whole grains, such as the Mediterranean pattern, are often recommended as part of a balanced diet. No single food reduces inflammation.',
  },
  {
    id: 'gut-health',
    label: 'Gut health',
    rationale:
      'Fibre from legumes, whole grains and vegetables supports normal digestive function. Add fibre slowly and drink water. If you have IBS or another diagnosed gut condition, some of these foods (such as beans and onions) can make symptoms worse; ask a dietitian.',
  },
];

/** Weight goal filters. */
const WEIGHT_GOAL_OPTIONS: {
  id: WeightGoal;
  label: string;
  rationale: string;
}[] = [
  {
    id: 'weight-gain',
    label: 'Weight gain',
    rationale:
      'Energy-dense foods such as peanut butter, oil, staples and protein foods make it easier to eat more energy without very large meals.',
  },
  {
    id: 'weight-loss',
    label: 'Weight loss',
    rationale:
      'Foods high in fibre and protein and low in kilojoules help you feel full. Lasting change depends on your whole diet and activity, not on single foods.',
  },
];

/**
 * Dietary needs: preferences, allergies and intolerances. Each one removes
 * foods that do not fit. (This replaces the earlier blood type filter, for
 * which there is no good scientific evidence.)
 */
type DietaryNeed = 'plant-based' | 'no-peanut' | 'no-egg' | 'no-fish' | 'gluten-free';
const DIETARY_NEED_OPTIONS: { id: DietaryNeed; label: string; excludes: (f: FoodItem) => boolean }[] = [
  { id: 'plant-based', label: 'Plant-based', excludes: (f) => f.animalFood },
  { id: 'no-peanut', label: 'Peanut allergy', excludes: (f) => f.contains.includes('peanut') },
  { id: 'no-egg', label: 'Egg allergy', excludes: (f) => f.contains.includes('egg') },
  { id: 'no-fish', label: 'Fish allergy', excludes: (f) => f.contains.includes('fish') },
  { id: 'gluten-free', label: 'Gluten-free', excludes: (f) => f.contains.includes('gluten-risk') },
];

/** Nutrient focus: a food can count under several (beans: protein, carbohydrate, fibre, iron). */
const NUTRIENT_OPTIONS: { id: NutrientTag; label: string }[] = [
  { id: 'protein', label: 'High Protein' },
  { id: 'carbohydrate', label: 'Carbohydrate (energy)' },
  { id: 'fibre', label: 'High Fiber' },
  { id: 'healthy-fat', label: 'Healthy Fats' },
  { id: 'omega-3', label: 'Omega-3 fats' },
  { id: 'iron', label: 'Iron & Blood Health' },
  { id: 'calcium', label: 'Calcium' },
  { id: 'vitamin-a', label: 'Vitamin A' },
  { id: 'vitamin-c', label: 'Vitamin C' },
];

/** Short, general explanations of what key nutrients do (client wording, final prototype review). */
const NUTRIENT_FUNCTIONS: [string, string][] = [
  ['Protein', 'contributes to growth and maintenance of body tissues.'],
  ['Fibre', 'supports normal digestive function.'],
  ['Iron', 'contributes to haemoglobin formation and oxygen transport.'],
  ['Folate', 'contributes to normal cell growth and function.'],
];

const costPerServing = (f: FoodItem) => f.unitCostZar / f.servingsPerPack;

/** A labelled row of single-select chips. Clicking the active chip clears it. */
const FilterGroup: React.FC<{
  legend: string;
  columns: string;
  options: { id: string; label: string; count: number }[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  t: (source: string) => string;
}> = ({ legend, columns, options, selected, onSelect, t }) => (
  <fieldset>
    <legend className="text-[11px] font-bold uppercase tracking-wider text-[#7b8370] pb-2">
      {legend}
    </legend>
    <div className={`grid ${columns} gap-2.5`}>
      {options.map((option) => {
        const isActive = selected === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(isActive ? null : option.id)}
            aria-pressed={isActive}
            className={`px-3 py-3 rounded-xl text-xs font-semibold text-center transition-colors cursor-pointer border ${
              isActive
                ? 'bg-[#4e6b3e] border-[#4e6b3e] text-white'
                : 'bg-[#fdfaf3] border-[#ece2cc] text-[#2f4026] hover:bg-[#eef3e3] hover:border-[#d4dfc6]'
            }`}
          >
            <span className="block leading-snug">{t(option.label)}</span>
            <span
              className={`block text-[10px] font-medium mt-0.5 ${
                isActive ? 'text-white/70' : 'text-[#7b8370]'
              }`}
            >
              {option.count} {t('foods')}
            </span>
          </button>
        );
      })}
    </div>
  </fieldset>
);

interface IngredientShelfProps {
  currency: CurrencyCode;
  onAddToShoppingList: (food: FoodItem) => void;
  savedItemIds: Set<string>;
  currentBudgetZar: number;
  /** Opens a food's card in the Natural Food Provision Guide. */
  onOpenGuide?: (guideId: string) => void;
}

export const IngredientShelf: React.FC<IngredientShelfProps> = ({
  currency,
  onAddToShoppingList,
  savedItemIds,
  currentBudgetZar,
  onOpenGuide,
}) => {
  const t = useT();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedTipId, setExpandedTipId] = useState<string | null>('dried-beans');
  const [expandedPrepId, setExpandedPrepId] = useState<string | null>(null);
  const [nutrientFocus, setNutrientFocus] = useState<string>('all');
  const [healthFocus, setHealthFocus] = useState<HealthFocus | null>(null);
  const [weightGoal, setWeightGoal] = useState<WeightGoal | null>(null);
  const [dietaryNeeds, setDietaryNeeds] = useState<Set<DietaryNeed>>(new Set());
  const [sortBy, setSortBy] = useState<'suggested' | 'cost'>('suggested');

  const activeHealthOption = HEALTH_FOCUS_OPTIONS.find((o) => o.id === healthFocus) || null;
  const activeWeightOption = WEIGHT_GOAL_OPTIONS.find((o) => o.id === weightGoal) || null;
  const hasPersonalFilter = Boolean(healthFocus || weightGoal || dietaryNeeds.size);

  const clearPersonalFilters = () => {
    setHealthFocus(null);
    setWeightGoal(null);
    setDietaryNeeds(new Set());
  };

  const toggleNeed = (id: DietaryNeed) =>
    setDietaryNeeds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const fitsNeeds = (food: FoodItem) =>
    !DIETARY_NEED_OPTIONS.some((o) => dietaryNeeds.has(o.id) && o.excludes(food));

  // Filter foods. Categories and nutrient groups match any the food belongs to.
  const filteredFoods = FOOD_DATABASE.filter((food) => {
    if (selectedCategory !== 'all' && !food.categories.includes(selectedCategory as FoodItem['category'])) {
      return false;
    }
    if (healthFocus && !food.healthFocus.includes(healthFocus)) {
      return false;
    }
    if (weightGoal && !food.weightGoal.includes(weightGoal)) {
      return false;
    }
    if (!fitsNeeds(food)) {
      return false;
    }
    if (nutrientFocus !== 'all' && !food.nutrientTags.includes(nutrientFocus as NutrientTag)) {
      return false;
    }
    return true;
  }).sort((a, b) => (sortBy === 'cost' ? costPerServing(a) - costPerServing(b) : 0));

  // Render real food photography or stylized visual representation
  const renderFoodGraphic = (food: FoodItem) => {
    if (food.imageUrl) {
      return (
        <div className="w-full h-44 bg-[#e9efe0] relative overflow-hidden rounded-t-xl group">
          <img
            src={food.imageUrl}
            alt={t(food.name)}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Hide broken image and fallback to neutral container
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white drop-shadow-sm">
            <span className="text-[11px] font-semibold uppercase tracking-wider bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded text-white/90">
              {t(food.categoryLabel)}
            </span>
          </div>
        </div>
      );
    }

    switch (food.id) {
      case 'dried-beans':
        return (
          <div className="w-full h-44 bg-[#e9efe0] flex items-center justify-center relative overflow-hidden rounded-t-xl">
            <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
              <ellipse cx="50" cy="55" rx="36" ry="24" fill="#ddd3ba" />
              <ellipse cx="38" cy="48" rx="8" ry="5" fill="#8f6345" transform="rotate(-15 38 48)" />
              <ellipse cx="60" cy="46" rx="9" ry="6" fill="#7a4e32" transform="rotate(20 60 46)" />
              <ellipse cx="48" cy="62" rx="8" ry="5.5" fill="#9e7052" transform="rotate(-5 48 62)" />
              <ellipse cx="30" cy="58" rx="7" ry="5" fill="#805439" transform="rotate(25 30 58)" />
              <ellipse cx="68" cy="58" rx="7.5" ry="5" fill="#8a5b3f" transform="rotate(-30 68 58)" />
            </svg>
          </div>
        );
      case 'maize-meal':
        return (
          <div className="w-full h-44 bg-[#e9efe0] flex items-center justify-center relative overflow-hidden rounded-t-xl">
            <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
              <polygon points="50,28 78,42 66,72 26,62 34,35" fill="#d9b87a" />
              <polygon points="50,28 78,42 66,72 50,55" fill="#c4a362" opacity="0.6" />
              <polygon points="26,62 66,72 56,80 18,70" fill="#a88849" />
              <circle cx="52" cy="48" r="1.5" fill="#8a6d32" />
              <circle cx="44" cy="54" r="1.2" fill="#8a6d32" />
            </svg>
          </div>
        );
      case 'seasonal-greens':
        return (
          <div className="w-full h-44 bg-[#e9efe0] flex items-center justify-center relative overflow-hidden rounded-t-xl">
            <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
              <ellipse cx="36" cy="58" rx="14" ry="24" fill="#4e6b3e" transform="rotate(-15 36 58)" />
              <ellipse cx="50" cy="52" rx="16" ry="26" fill="#4e6b3e" />
              <ellipse cx="65" cy="56" rx="14" ry="24" fill="#3e5531" transform="rotate(15 65 56)" />
              <path d="M50 78 V38" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
              <path d="M36 78 V44" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
              <path d="M65 78 V44" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-full h-44 bg-[#e9efe0] flex flex-col items-center justify-center text-[#3e5531] space-y-2 rounded-t-xl">
            <div className="w-12 h-12 rounded-full bg-white/60 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-[#4e6b3e]" />
            </div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#4e6b3e]">
              {t(food.category)}
            </span>
          </div>
        );
    }
  };

  return (
    <section id="shelf" className="py-10 px-4 sm:px-8 bg-[#f7eedd] border-b border-[#ece2cc]">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header from image_30263df0.png */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold tracking-wider uppercase text-[#5f7250]">
              {t('The Ingredient Shelf')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#2f4026]">
              {t('Familiar foods, practical ideas.')}
            </h2>
            <p className="text-sm text-[#4e6b3e] max-w-xl">
              {t('Wholesome ingredients that offer the highest nutritional return per currency unit.')}
            </p>
            <PriceNote currency={currency} />
            <p className="flex gap-1.5 text-[11px] text-[#7b8370] max-w-xl leading-relaxed">
              <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
              <span>
                {t('Nutrition values are approximate, for the serving shown on each card, from standard food composition tables (USDA FoodData Central). Varieties and brands differ, so the product label is the best guide. Awaiting review by a registered dietitian.')}
              </span>
            </p>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-[#e9dfc8] px-3 py-1.5 rounded-lg text-xs font-medium text-[#2f4026]">
              <Filter className="w-3.5 h-3.5 text-[#4e6b3e]" />
              <label htmlFor="category-select" className="sr-only">{t('Filter by category')}</label>
              <select
                id="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-semibold"
              >
                <option value="all">{t('All Foods')}</option>
                <option value="protein">{t('Proteins')}</option>
                <option value="staple">{t('Staples')}</option>
                <option value="vegetable">{t('Vegetables')}</option>
                <option value="healthy-fat">{t('Healthy Fats')}</option>
                <option value="pantry">{t('Seasonings')}</option>
              </select>
            </div>

            {/* Nutrient Highlight Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-[#e9dfc8] px-3 py-1.5 rounded-lg text-xs font-medium text-[#2f4026]">
              <Leaf className="w-3.5 h-3.5 text-[#4e6b3e]" />
              <label htmlFor="nutrient-select" className="sr-only">{t('Nutrient focus')}</label>
              <select
                id="nutrient-select"
                value={nutrientFocus}
                onChange={(e) => setNutrientFocus(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer font-semibold"
              >
                <option value="all">{t('Nutrient Focus: Any')}</option>
                {NUTRIENT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {t(o.label)}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget: sort by cost per serving */}
            <div className="flex items-center gap-1.5 bg-white border border-[#e9dfc8] px-3 py-1.5 rounded-lg text-xs font-medium text-[#2f4026]">
              <ArrowDownUp className="w-3.5 h-3.5 text-[#4e6b3e]" />
              <label htmlFor="sort-select" className="sr-only">{t('Sort')}</label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'suggested' | 'cost')}
                className="bg-transparent focus:outline-none cursor-pointer font-semibold"
              >
                <option value="suggested">{t('Suggested order')}</option>
                <option value="cost">{t('Lowest cost per serving')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Personalised shelf filters */}
        <div className="bg-white border border-[#e9dfc8] rounded-xl p-4 sm:p-5 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-[#4e6b3e]" />
              <h3 className="text-sm font-bold text-[#2f4026]">{t('Personalise your shelf')}</h3>
            </div>
            {hasPersonalFilter && (
              <button
                onClick={clearPersonalFilters}
                className="text-[11px] font-semibold text-[#5a6b4f] hover:text-[#2f4026] underline cursor-pointer"
              >
                {t('Clear all')}
              </button>
            )}
          </div>

          <p className="text-xs text-[#5a6b4f] leading-relaxed">
            {t('Explore foods that contain nutrients relevant to different nutritional needs. These filters are intended for general food education and do not diagnose, treat or manage medical conditions.')}
          </p>

          <FilterGroup
            legend={t('Health concern')}
            t={t}
            columns="grid-cols-2 lg:grid-cols-4"
            options={HEALTH_FOCUS_OPTIONS.map((o) => ({
              id: o.id,
              label: o.label,
              count: FOOD_DATABASE.filter((f) => f.healthFocus.includes(o.id)).length,
            }))}
            selected={healthFocus}
            onSelect={(id) => setHealthFocus(id as HealthFocus | null)}
          />

          <FilterGroup
            legend={t('Weight goal')}
            t={t}
            columns="grid-cols-2"
            options={WEIGHT_GOAL_OPTIONS.map((o) => ({
              id: o.id,
              label: o.label,
              count: FOOD_DATABASE.filter((f) => f.weightGoal.includes(o.id)).length,
            }))}
            selected={weightGoal}
            onSelect={(id) => setWeightGoal(id as WeightGoal | null)}
          />

          <fieldset>
            <legend className="text-[11px] font-bold uppercase tracking-wider text-[#7b8370] pb-2">
              {t('Dietary needs and allergies')}
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {DIETARY_NEED_OPTIONS.map((o) => {
                const on = dietaryNeeds.has(o.id);
                const count = FOOD_DATABASE.filter((f) => !o.excludes(f)).length;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => toggleNeed(o.id)}
                    aria-pressed={on}
                    className={`px-3 py-3 rounded-xl text-xs font-semibold text-center transition-colors cursor-pointer border ${
                      on
                        ? 'bg-[#4e6b3e] border-[#4e6b3e] text-white'
                        : 'bg-[#fdfaf3] border-[#ece2cc] text-[#2f4026] hover:bg-[#eef3e3] hover:border-[#d4dfc6]'
                    }`}
                  >
                    <span className="flex items-center justify-center gap-1 leading-snug">
                      {on && <Check className="w-3 h-3" />}
                      {t(o.label)}
                    </span>
                    <span className={`block text-[10px] font-medium mt-0.5 ${on ? 'text-white/70' : 'text-[#7b8370]'}`}>
                      {count} {t('foods')}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {(activeHealthOption || activeWeightOption) && (
            <div className="space-y-2">
              {activeHealthOption && (
                <p className="text-xs text-[#4e6b3e] leading-relaxed bg-[#eef3e3] border border-[#d4dfc6] rounded-lg p-3">
                  <span className="font-semibold text-[#2f4026]">
                    {t(activeHealthOption.label)}:{' '}
                  </span>
                  {t(activeHealthOption.rationale)}
                </p>
              )}
              {activeWeightOption && (
                <p className="text-xs text-[#4e6b3e] leading-relaxed bg-[#eef3e3] border border-[#d4dfc6] rounded-lg p-3">
                  <span className="font-semibold text-[#2f4026]">
                    {t(activeWeightOption.label)}:{' '}
                  </span>
                  {t(activeWeightOption.rationale)}
                </p>
              )}
            </div>
          )}

          {dietaryNeeds.size > 0 && (
            <p className="text-xs text-[#5a6b4f] leading-relaxed bg-[#f2e9d6] border border-[#e9dfc8] rounded-lg p-3">
              {t('Always read the label: products can contain, or be cross-contaminated with, allergens. Oats and some curry powders are left out of gluten-free unless the pack says gluten-free. These filters do not replace medical advice.')}
            </p>
          )}

          {healthFocus && (
            <p className="text-[11px] text-[#7b8370] leading-relaxed">
              {t('These groupings are general and still awaiting review by a registered dietitian. They do not treat, prevent or reverse any condition.')}
            </p>
          )}

          <details className="text-xs text-[#5a6b4f] bg-[#fdfaf3] border border-[#e9dfc8] rounded-lg">
            <summary className="px-3 py-2 font-semibold text-[#2f4026] cursor-pointer">{t('What these nutrients do')}</summary>
            <ul className="px-3 pb-3 space-y-1 leading-relaxed">
              {NUTRIENT_FUNCTIONS.map(([name, role]) => (
                <li key={name}>
                  <span className="font-semibold text-[#2f4026]">{t(name)}:</span> {t(role)}
                </li>
              ))}
            </ul>
          </details>

          <p className="text-[10px] text-[#7b8370] leading-relaxed">
            {t('General nutrition guidance only — not medical advice. Check with a clinician before changing your diet, especially if you take medication.')}
          </p>
        </div>

        {/* 3-Column Shelf Grid inspired by image_30263df0.png */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFoods.map((food) => {
            const isSaved = savedItemIds.has(food.id);
            const isTipExpanded = expandedTipId === food.id;
            const isPrepExpanded = expandedPrepId === food.id;

            return (
              <div
                key={food.id}
                className="bg-white border border-[#ddd3ba] rounded-xl flex flex-col justify-between overflow-hidden shadow-2xs hover:shadow-xs transition-shadow"
              >
                {/* Visual Top Food Photography */}
                {renderFoodGraphic(food)}

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  {/* Category & Title */}
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-[#4e6b3e]">
                      {t(food.categoryLabel)}
                    </div>
                    <h3 className="text-lg font-bold text-[#2f4026] leading-snug">
                      {t(food.name)}
                    </h3>
                    <p className="text-xs text-[#5a6b4f] leading-relaxed">
                      {t(food.subDescription)}
                    </p>
                  </div>

                  {/* Pricing and Pack Size */}
                  <div className="pt-2 border-t border-[#f7eedd] flex items-center justify-between">
                    <div>
                      <div className="text-base font-bold text-[#2f4026] font-numeric tabular-nums">
                        {formatPrice(food.unitCostZar, currency)}
                      </div>
                      <div className="text-[11px] text-[#7b8370]">
                        {t(food.packSize)}
                      </div>
                      <div className="text-[11px] font-semibold text-[#4e6b3e]">
                        {formatPrice(costPerServing(food), currency)} {t('per serving')}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#4e6b3e] bg-[#eef3e3] px-2 py-0.5 rounded">
                      {t(food.badge)}
                    </span>
                  </div>

                  {/* Nutrition per serving, with its basis */}
                  <div className="bg-[#fdfaf3] p-2.5 rounded-lg text-[11px] text-[#3e5531] space-y-2">
                    <p className="text-[10px] text-[#7b8370]">
                      <span className="font-bold uppercase tracking-wider">{t('Per serving')}:</span>{' '}
                      {t(food.keyNutrients.serving)}
                    </p>
                    <div className="grid grid-cols-4 gap-1 text-center">
                      {[
                        [t('Energy'), `${food.keyNutrients.caloriesPerServing} kcal`, `${Math.round((food.keyNutrients.caloriesPerServing * 4.184) / 5) * 5} kJ`],
                        [t('Protein'), food.keyNutrients.protein],
                        [t('Carbs'), food.keyNutrients.carbs],
                        [t('Fiber'), t(food.keyNutrients.fiber)],
                      ].map(([label, value, sub]) => (
                        <div key={label} className="bg-white rounded-md border border-[#ece2cc] px-1 py-1.5">
                          <div className="text-[9px] uppercase tracking-wide text-[#7b8370]">{label}</div>
                          <div className="font-bold text-[#2f4026] tabular-nums">{value}</div>
                          {sub && <div className="text-[9px] text-[#7b8370] tabular-nums">{sub}</div>}
                        </div>
                      ))}
                    </div>
                    <p>
                      <strong>{t(food.keyNutrients.micronutrient)}</strong>
                    </p>
                  </div>

                  {/* What the nutrients do: brief, the guide has the full story */}
                  <div className="text-[11px] text-[#3e5531] leading-relaxed space-y-1">
                    <p>
                      <span className="font-bold text-[#2f4026]">{t('What it does for you')}:</span>{' '}
                      {t(food.nutrientRoles)}
                    </p>
                    {food.guideId && onOpenGuide && (
                      <button
                        onClick={() => onOpenGuide(food.guideId!)}
                        className="inline-flex items-center gap-1 font-semibold text-[#4e6b3e] hover:text-[#2f4026] underline underline-offset-2 cursor-pointer py-1"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {t('Learn more in the Natural Food Provision Guide')}
                      </button>
                    )}
                  </div>

                  {/* Action row matching screenshot: "+ Save food idea" / "Added" */}
                  <div className="pt-1">
                    <button
                      onClick={() => onAddToShoppingList(food)}
                      className={`w-full py-2 px-3 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        isSaved
                          ? 'bg-[#4e6b3e] text-white hover:bg-[#3e5531]'
                          : 'bg-[#eef3e3] hover:bg-[#e9efe0] text-[#4e6b3e] border border-[#d4dfc6]'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{t('In Grocery List')}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t('Save food idea')} +</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Collapsible simple preparation: what to buy with it, and how to cook it */}
                  <div className="pt-2 border-t border-[#f7eedd]">
                    <button
                      onClick={() => setExpandedPrepId(isPrepExpanded ? null : food.id)}
                      aria-expanded={isPrepExpanded}
                      className="w-full flex items-center justify-between text-xs font-medium text-[#3e5531] hover:text-[#2f4026] cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <CookingPot className="w-3.5 h-3.5 text-[#627f50]" />
                        <span>{t('Ingredients & directions')}</span>
                      </span>
                      {isPrepExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-[#627f50]" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-[#627f50]" />
                      )}
                    </button>

                    {isPrepExpanded && (
                      <div className="mt-2 bg-[#fdfaf3] p-3 rounded-lg border border-[#e9efe0] space-y-3">
                        <div>
                          <p className="text-xs font-bold text-[#2f4026] leading-snug">
                            {t(food.simplePrep.title)}
                          </p>
                          <p className="text-[11px] text-[#7b8370] mt-0.5">
                            {t('Serves')} {food.simplePrep.servings} · {t(food.simplePrep.time)}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#7b8370]">
                            {t('Ingredients')}
                          </h4>
                          <ul className="space-y-1">
                            {food.simplePrep.ingredients.map((ingredient) => (
                              <li
                                key={ingredient}
                                className="flex gap-1.5 text-[11px] text-[#3e5531] leading-relaxed"
                              >
                                <span className="text-[#9bab8c]" aria-hidden="true">
                                  •
                                </span>
                                <span>{t(ingredient)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {food.foodSafety && (
                          <p className="flex gap-1.5 text-[11px] text-[#8a4b20] bg-[#fdf4ec] border border-[#efd8c3] rounded-md p-2 leading-relaxed">
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-px" />
                            <span>
                              <span className="font-bold">{t('Food safety')}:</span> {t(food.foodSafety)}
                            </span>
                          </p>
                        )}

                        <div className="space-y-1.5">
                          <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#7b8370]">
                            {t('Directions')}
                          </h4>
                          <ol className="space-y-1.5">
                            {food.simplePrep.directions.map((step, idx) => (
                              <li
                                key={step}
                                className="flex gap-2 text-[11px] text-[#3e5531] leading-relaxed"
                              >
                                <span className="shrink-0 mt-px w-4 h-4 rounded-full bg-[#eef3e3] border border-[#d4dfc6] text-[9px] font-bold text-[#4e6b3e] flex items-center justify-center font-numeric tabular-nums">
                                  {idx + 1}
                                </span>
                                <span>{t(step)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Collapsible Practical tip matching screenshot: "▶ Practical tip" */}
                  <div className="pt-2 border-t border-[#f7eedd]">
                    <button
                      onClick={() => setExpandedTipId(isTipExpanded ? null : food.id)}
                      aria-expanded={isTipExpanded}
                      className="w-full flex items-center justify-between text-xs font-medium text-[#3e5531] hover:text-[#2f4026] cursor-pointer"
                    >
                      <span className="flex items-center gap-1">
                        <span className="text-[10px]">▶</span>
                        <span>{t('Practical tip')}</span>
                      </span>
                      {isTipExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-[#627f50]" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-[#627f50]" />
                      )}
                    </button>

                    {isTipExpanded && (
                      <div className="mt-2 text-xs text-[#3e5531] bg-[#fdfaf3] p-3 rounded-lg border border-[#e9efe0] leading-relaxed">
                        <p>{t(food.practicalTip)}</p>
                        <p className="mt-1.5 text-[11px] text-[#4e6b3e] italic">
                          {t('Storage')}: {t(food.storageAdvice)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredFoods.length === 0 && (
          <div className="text-center py-12 px-4 bg-white border border-dashed border-[#e9dfc8] rounded-xl space-y-2">
            <Leaf className="w-6 h-6 text-[#627f50] mx-auto" />
            <p className="text-sm font-semibold text-[#2f4026]">
              {t('No foods match this combination.')}
            </p>
            <p className="text-xs text-[#5a6b4f] max-w-sm mx-auto">
              {t('Nothing matches every filter at once. Try relaxing one of them')}
              {hasPersonalFilter
                ? ` — currently ${[
                    activeHealthOption ? t(activeHealthOption.label) : null,
                    activeWeightOption ? t(activeWeightOption.label) : null,
                    ...DIETARY_NEED_OPTIONS.filter((o) => dietaryNeeds.has(o.id)).map((o) => t(o.label)),
                  ]
                    .filter(Boolean)
                    .join(', ')}`
                : ''}
              .
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setNutrientFocus('all');
                clearPersonalFilters();
              }}
              className="mt-1 text-xs font-semibold text-[#4e6b3e] hover:text-[#2f4026] underline cursor-pointer"
            >
              {t('Reset all filters')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
