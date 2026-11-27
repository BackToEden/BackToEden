import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChefHat,
  Eye,
  Info,
  Lightbulb,
  Plus,
  ScrollText,
  Sprout,
  Tag,
  X,
} from 'lucide-react';
import {
  FOUNDATION,
  FRAMEWORK,
  LABEL_GUIDE,
  PROCESSING_NOTE,
  PROVISION_CATEGORIES,
  PROVISION_FOODS,
  PROVISION_INTRO,
  PROVISION_PHOTO_CREDITS,
  PROVISION_SWAPS,
  ProvisionCategoryId,
  ProvisionFood,
  REVIEW_STATUS,
  matchMeals,
  provisionFoodById,
} from '../../../shared/provision/guide';
import { useT } from '../i18n/useTranslation';

type Tab = 'foods' | 'meals' | 'swaps' | 'labels';

interface ProvisionGuideProps {
  /** Adds a missing ingredient to the shared grocery list. */
  onAddToGroceryList: (name: string, category: string) => void;
  /** Names already on the grocery list, so the button can show "Added". */
  groceryNames: Set<string>;
}

const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/**
 * Natural Food Provision Guide.
 *
 * Built around the Back To Eden framework - Knowledge, Understanding, Wisdom -
 * and the message "Know what you eat before you eat it". It teaches how to
 * choose rather than telling people what to eat, so the cards explain and the
 * meal finder suggests; nothing here is a rule or a health promise.
 */
export const ProvisionGuide: React.FC<ProvisionGuideProps> = ({ onAddToGroceryList, groceryNames }) => {
  const t = useT();
  const [tab, setTab] = useState<Tab>('foods');
  const [category, setCategory] = useState<ProvisionCategoryId | 'all'>('all');
  const [openFood, setOpenFood] = useState<ProvisionFood | null>(null);
  const [have, setHave] = useState<Set<string>>(new Set());

  const foods = category === 'all' ? PROVISION_FOODS : PROVISION_FOODS.filter((f) => f.category === category);
  const { ready, almost } = useMemo(() => matchMeals(have), [have]);

  const toggleHave = (id: string) =>
    setHave((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'foods', label: 'Food cards', icon: Sprout },
    { id: 'meals', label: 'What can I make?', icon: ChefHat },
    { id: 'swaps', label: 'Instead of...', icon: ArrowRight },
    { id: 'labels', label: 'Read the label', icon: Tag },
  ];

  return (
    <section id="provision" className="py-10 px-4 sm:px-8 bg-[#f7eedd] border-b border-[#ece2cc] min-h-full">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Identity */}
        <header className="space-y-2">
          <span className="text-xs font-bold tracking-wider uppercase text-[#5f7250]">Back To Eden</span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#2f4026]">{t(PROVISION_INTRO.title)}</h2>
          <p className="text-lg font-semibold text-[#4e6b3e]">{t(PROVISION_INTRO.tagline)}</p>
          <p className="text-sm text-[#4e6b3e] max-w-2xl">{t(PROVISION_INTRO.purpose)}</p>
        </header>

        {/* Our foundation: the basis of Back To Eden, first and always open */}
        <div className="rounded-2xl border border-[#c9d6b8] bg-white overflow-hidden">
          <div className="flex items-center gap-2 px-5 pt-4">
            <ScrollText className="w-5 h-5 text-[#4e6b3e]" />
            <h3 className="font-bold text-lg text-[#2f4026]">{t(FOUNDATION.title)}</h3>
          </div>
          <div className="px-5 pb-5 pt-2 space-y-4">
            <p className="text-sm text-[#4e6b3e]">{t(FOUNDATION.intro)}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {FOUNDATION.verses.map((v) => (
                <blockquote key={v.ref} className="rounded-xl bg-[#f4f8ee] border-l-4 border-[#4e6b3e] p-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f7250]">
                    {t(v.ref)} · {t(v.theme)}
                  </p>
                  {/* Scripture stays in the KJV wording; see FOUNDATION in the data file. */}
                  <p className="text-sm italic text-[#2f4026] leading-relaxed" lang="en">
                    "{v.kjv}" <span className="not-italic text-[11px] text-[#7b8370]">(KJV)</span>
                  </p>
                </blockquote>
              ))}
            </div>
          </div>
        </div>

        {/* Signature message */}
        <div className="rounded-2xl bg-[#2f4026] text-white p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#d7e4c4]">
            <Eye className="w-4 h-4" />
            <span className="text-[11px] font-bold uppercase tracking-wider">{t('Our signature message')}</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold leading-snug">{t(PROVISION_INTRO.signature)}</p>
          <p className="text-sm text-white/85 max-w-3xl leading-relaxed">{t(PROVISION_INTRO.signatureBody)}</p>
          <p className="text-sm font-semibold text-[#d7e4c4]">{t(PROVISION_INTRO.freedom)}</p>
        </div>

        {/* Knowledge -> Understanding -> Wisdom */}
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label={t('Knowledge, understanding, wisdom')}>
          {FRAMEWORK.map((step, i) => (
            <li key={step.id} className="relative bg-white border border-[#e9dfc8] rounded-xl p-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#4e6b3e] text-white text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="text-sm font-bold uppercase tracking-wide text-[#2f4026]">{t(step.title)}</span>
              </div>
              <p className="mt-2 text-sm font-semibold text-[#4e6b3e]">{t(step.short)}</p>
              <p className="mt-1 text-xs text-[#5a6b4f] leading-relaxed">{t(step.body)}</p>
              {i < FRAMEWORK.length - 1 && (
                <ArrowRight className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9aae86] bg-[#f7eedd] rounded-full" />
              )}
            </li>
          ))}
        </ol>

        <p className="text-xs text-[#5a6b4f] bg-white/60 border border-[#e9dfc8] rounded-lg p-3 flex gap-2">
          <Info className="w-4 h-4 shrink-0 text-[#b4642e]" />
          <span>{t(REVIEW_STATUS.note)}</span>
        </p>

        {/* Sub-navigation */}
        <div role="tablist" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex items-center justify-center sm:justify-start gap-1.5 px-2.5 sm:px-3.5 py-2.5 sm:py-2 rounded-xl sm:rounded-full text-[13px] sm:text-sm font-semibold border cursor-pointer transition-colors min-w-0 ${
                tab === id
                  ? 'bg-[#4e6b3e] border-[#4e6b3e] text-white'
                  : 'bg-white border-[#e9dfc8] text-[#2f4026] hover:bg-[#eef3e3]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t(label)}</span>
            </button>
          ))}
        </div>

        {tab === 'foods' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <CategoryChip
                active={category === 'all'}
                onClick={() => setCategory('all')}
                count={PROVISION_FOODS.length}
                className="col-span-2"
              >
                {t('All foods')}
              </CategoryChip>
              {PROVISION_CATEGORIES.map((c) => (
                <CategoryChip
                  key={c.id}
                  active={category === c.id}
                  onClick={() => setCategory(c.id)}
                  letter={c.letter}
                  count={PROVISION_FOODS.filter((f) => f.category === c.id).length}
                >
                  {t(c.title)}
                </CategoryChip>
              ))}
            </div>
            {category !== 'all' && (
              <p className="text-sm text-[#4e6b3e]">{t(PROVISION_CATEGORIES.find((c) => c.id === category)!.blurb)}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {foods.map((food) => (
                <button
                  key={food.id}
                  onClick={() => setOpenFood(food)}
                  className="text-left bg-white border border-[#e9dfc8] rounded-xl overflow-hidden hover:shadow-md hover:border-[#c9d6b8] transition cursor-pointer flex flex-col"
                >
                  <FoodImage food={food} className="h-40" />
                  <div className="p-4 space-y-2 flex-1 flex flex-col">
                    <div>
                      <h3 className="font-bold text-[#2f4026] leading-snug">{t(food.name)}</h3>
                      {food.aka && <p className="text-[11px] text-[#7b8370]">{food.aka}</p>}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {food.nutrients.slice(0, 4).map((n) => (
                        <span key={n} className="text-[10px] font-semibold bg-[#eef3e3] text-[#3e5531] px-2 py-0.5 rounded-full">
                          {t(n)}
                        </span>
                      ))}
                    </div>
                    <span className="mt-auto pt-1 text-xs font-semibold text-[#4e6b3e] flex items-center gap-1">
                      {t('Open food card')} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'meals' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#e9dfc8] rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-bold text-[#2f4026]">{t('Tick the foods you have at home')}</h3>
                  <p className="text-xs text-[#5a6b4f]">
                    {t('We will suggest simple meals you can make with them. Onions, tomatoes, oil, salt and spices are assumed.')}
                  </p>
                </div>
                {have.size > 0 && (
                  <button
                    onClick={() => setHave(new Set())}
                    className="text-xs font-semibold text-[#5a6b4f] hover:text-[#2f4026] underline cursor-pointer"
                  >
                    {t('Clear all')}
                  </button>
                )}
              </div>
              {PROVISION_CATEGORIES.map((c) => (
                <fieldset key={c.id} className="space-y-2">
                  <legend className="text-[11px] font-bold uppercase tracking-wider text-[#5f7250] mb-1.5">
                    {c.letter}. {t(c.title)}
                  </legend>
                  <div className="flex flex-wrap gap-1.5">
                    {PROVISION_FOODS.filter((f) => f.category === c.id).map((f) => {
                      const on = have.has(f.id);
                      return (
                        <button
                          key={f.id}
                          onClick={() => toggleHave(f.id)}
                          aria-pressed={on}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                            on
                              ? 'bg-[#4e6b3e] border-[#4e6b3e] text-white'
                              : 'bg-[#fdfaf3] border-[#ece2cc] text-[#2f4026] hover:bg-[#eef3e3]'
                          }`}
                        >
                          {on && <Check className="w-3 h-3" />}
                          {t(f.name)}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            {have.size === 0 ? (
              <p className="text-sm text-[#5a6b4f]">{t('Choose a few foods above to see meal ideas.')}</p>
            ) : (
              <>
                <MealList
                  title={t('You can make these now')}
                  empty={t('Nothing complete yet - tick a staple and a protein or vegetable.')}
                  matches={ready}
                  groceryNames={groceryNames}
                  onAdd={onAddToGroceryList}
                />
                {almost.length > 0 && (
                  <MealList
                    title={t('One ingredient away')}
                    matches={almost}
                    groceryNames={groceryNames}
                    onAdd={onAddToGroceryList}
                  />
                )}
              </>
            )}
          </div>
        )}

        {tab === 'swaps' && (
          <div className="space-y-5">
            <p className="text-sm text-[#4e6b3e] max-w-3xl">
              {t('This guide does not recommend packaged products just because they are marketed as healthy or convenient. Here are simpler choices made from natural ingredients.')}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PROVISION_SWAPS.map((s) => (
                <div key={s.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-2">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <div className="rounded-lg bg-[#fdf4ec] border border-[#efd8c3] p-2.5">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#b4642e]">{t('Instead of')}</span>
                      <span className="text-sm font-semibold text-[#5b3a22]">{t(s.instead)}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#9aae86]" />
                    <div className="rounded-lg bg-[#eef3e3] border border-[#d4dfc6] p-2.5">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4e6b3e]">{t('Choose')}</span>
                      <span className="text-sm font-semibold text-[#2f4026]">{t(s.choose)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#5a6b4f] leading-relaxed">{t(s.why)}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-[#d4dfc6] bg-[#f4f8ee] p-4 flex gap-3">
              <Lightbulb className="w-5 h-5 text-[#4e6b3e] shrink-0" />
              <div>
                <h3 className="font-bold text-sm text-[#2f4026]">{t(PROCESSING_NOTE.title)}</h3>
                <p className="text-sm text-[#4e6b3e]">{t(PROCESSING_NOTE.body)}</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'labels' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[#2f4026]">{t(LABEL_GUIDE.title)}</h3>
              <p className="text-sm text-[#4e6b3e] max-w-3xl">{t(LABEL_GUIDE.intro)}</p>
            </div>
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {LABEL_GUIDE.tips.map((tip, i) => (
                <li key={tip.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 flex gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#eef3e3] text-[#3e5531] text-sm font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-[#2f4026]">{t(tip.title)}</h4>
                    <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(tip.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

      </div>

      {openFood && <FoodCardDialog food={openFood} onClose={() => setOpenFood(null)} />}
    </section>
  );
};

const CategoryChip: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  letter?: string;
  count?: number;
  className?: string;
}> = ({ active, onClick, children, letter, count, className = '' }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    className={`flex items-center gap-2 text-left px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-xl sm:rounded-lg text-xs font-semibold leading-tight border cursor-pointer transition-colors ${className} ${
      active ? 'bg-[#2f4026] border-[#2f4026] text-white' : 'bg-white border-[#e9dfc8] text-[#2f4026] hover:bg-[#eef3e3]'
    }`}
  >
    {letter && (
      <span
        className={`w-6 h-6 sm:w-5 sm:h-5 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold ${
          active ? 'bg-white/20 text-white' : 'bg-[#eef3e3] text-[#3e5531]'
        }`}
      >
        {letter}
      </span>
    )}
    <span className="flex-1 min-w-0">{children}</span>
    {count !== undefined && (
      <span className={`shrink-0 text-[10px] font-bold tabular-nums ${active ? 'text-white/70' : 'text-[#7b8370]'}`}>{count}</span>
    )}
  </button>
);

const FoodImage: React.FC<{ food: ProvisionFood; className?: string }> = ({ food, className = '' }) => {
  const t = useT();
  const [broken, setBroken] = useState(false);
  if (!food.image || broken) {
    return (
      <div className={`w-full bg-[#e9efe0] flex items-center justify-center ${className}`}>
        <Sprout className="w-10 h-10 text-[#4e6b3e]" />
      </div>
    );
  }
  return (
    <div className={`w-full bg-[#e9efe0] overflow-hidden ${className}`}>
      <img
        src={food.image}
        alt={t(food.name)}
        loading="lazy"
        className="w-full h-full object-cover"
        onError={() => setBroken(true)}
      />
    </div>
  );
};

const FoodCardDialog: React.FC<{ food: ProvisionFood; onClose: () => void }> = ({ food, onClose }) => {
  const t = useT();
  const credit = PROVISION_PHOTO_CREDITS[food.id];
  const category = PROVISION_CATEGORIES.find((c) => c.id === food.category)!;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sections: { stage: string; title: string; icon: React.ElementType; body: React.ReactNode }[] = [
    {
      stage: 'Knowledge',
      title: 'Nutritional benefits',
      icon: BookOpen,
      body: (
        <ul className="flex flex-wrap gap-1.5">
          {food.nutrients.map((n) => (
            <li key={n} className="text-xs font-semibold bg-[#eef3e3] text-[#3e5531] px-2.5 py-1 rounded-full">
              {t(n)}
            </li>
          ))}
        </ul>
      ),
    },
    { stage: 'Understanding', title: 'Why it matters', icon: Lightbulb, body: <p>{t(food.whyItMatters)}</p> },
    { stage: 'Wisdom', title: 'Practical use', icon: ChefHat, body: <p>{t(food.practicalUse)}</p> },
    { stage: 'Wisdom', title: 'Food wisdom', icon: Info, body: <p>{t(food.foodWisdom)}</p> },
  ];

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t(food.name)}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#fdfaf3] w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-xl"
      >
        <div className="relative">
          <FoodImage food={food} className="h-52" />
          <button
            onClick={onClose}
            aria-label={t('Close')}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer hover:bg-black/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5f7250]">
              {category.letter}. {t(category.title)}
            </span>
            <h3 className="text-xl font-bold text-[#2f4026]">{t(food.name)}</h3>
            {food.aka && <p className="text-xs text-[#7b8370]">{food.aka}</p>}
          </div>
          {sections.map(({ stage, title, icon: Icon, body }) => (
            <div key={title} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-[#4e6b3e]" />
                <h4 className="font-bold text-sm text-[#2f4026]">{t(title)}</h4>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9aae86]">{t(stage)}</span>
              </div>
              <div className="text-sm text-[#4e5a45] leading-relaxed">{body}</div>
            </div>
          ))}
          {credit && (
            <p className="text-[10px] text-[#9a9a8a] pt-2 border-t border-[#ece2cc]">
              {t('Photo')}:{' '}
              <a href={credit.url} target="_blank" rel="noreferrer" className="underline">
                {credit.by}
              </a>
              , {credit.license}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const MealList: React.FC<{
  title: string;
  empty?: string;
  matches: ReturnType<typeof matchMeals>['ready'];
  groceryNames: Set<string>;
  onAdd: (name: string, category: string) => void;
}> = ({ title, empty, matches, groceryNames, onAdd }) => {
  const t = useT();
  return (
    <div className="space-y-3">
      <h3 className="font-bold text-[#2f4026]">
        {title} <span className="text-sm font-semibold text-[#7b8370]">({matches.length})</span>
      </h3>
      {matches.length === 0 && empty && <p className="text-sm text-[#5a6b4f]">{empty}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {matches.map(({ meal, missing, extrasHave }) => (
          <div key={meal.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-2.5">
            <div>
              <h4 className="font-bold text-[#2f4026] leading-snug">{t(meal.name)}</h4>
              <p className="text-xs text-[#7b8370]">{t(meal.time)}</p>
            </div>
            {missing.length > 0 && (
              <div className="rounded-lg bg-[#fdf4ec] border border-[#efd8c3] p-2.5 space-y-1.5">
                <p className="text-xs font-semibold text-[#8a4b20]">{t('You still need one of:')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {missing[0].map((id) => {
                    const food = provisionFoodById(id)!;
                    const name = t(food.name);
                    const added = groceryNames.has(name.toLowerCase());
                    return (
                      <button
                        key={id}
                        disabled={added}
                        onClick={() => onAdd(name, t(PROVISION_CATEGORIES.find((c) => c.id === food.category)!.title))}
                        className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md border border-[#e7c9ad] bg-white text-[#5b3a22] hover:bg-[#fbeee2] disabled:opacity-60 cursor-pointer disabled:cursor-default"
                      >
                        {added ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        {name}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-[#8a6b50]">{t('Tap to add it to your grocery list.')}</p>
              </div>
            )}
            {extrasHave.length > 0 && (
              <p className="text-xs text-[#4e6b3e]">
                {fill(t('Also uses: {foods}.'), {
                  foods: extrasHave.map((id) => t(provisionFoodById(id)!.name)).join(', '),
                })}
              </p>
            )}
            <p className="text-xs text-[#5a6b4f]">
              <span className="font-semibold">{t('Kitchen basics:')}</span> {t(meal.basics)}
            </p>
            <ol className="list-decimal pl-5 text-sm text-[#4e5a45] space-y-1">
              {meal.steps.map((s) => (
                <li key={s}>{t(s)}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
};
