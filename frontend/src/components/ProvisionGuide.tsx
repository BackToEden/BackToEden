import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChefHat,
  ChevronDown,
  Factory,
  Info,
  Lightbulb,
  Plus,
  ScrollText,
  ShieldCheck,
  Sprout,
  Tag,
  Thermometer,
  X,
} from 'lucide-react';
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
  ProvisionFood,
  REVIEW_STATUS,
  matchMeals,
  provisionFoodById,
} from '../../../shared/provision/guide';
import { useT } from '../i18n/useTranslation';

/** The four entry points agreed with the client (Final Prototype Review, 30 November 2026). */
type EntryId = 'discover' | 'processing' | 'labels' | 'choices';
type Tool = 'meals' | 'swaps' | 'safety';

/** What the guide is showing. Every screen has one clear way back. */
type View =
  | { kind: 'home' }
  | { kind: 'entry'; id: EntryId }
  | { kind: 'area'; id: ProvisionCategoryId }
  | { kind: 'tool'; id: Tool };

const ENTRIES: { id: EntryId; title: string; intro: string; icon: React.ElementType }[] = [
  {
    id: 'discover',
    title: 'Discover Natural Foods',
    intro: 'Explore affordable South African foods: what they contain and how to use them.',
    icon: Sprout,
  },
  {
    id: 'processing',
    title: 'Understand Food Processing',
    intro: 'See what happens to food before it reaches your plate, starting with whole grains.',
    icon: Factory,
  },
  {
    id: 'labels',
    title: 'Learn to Read Labels',
    intro: 'Use the ingredients list and nutrition table to see what is really inside a product.',
    icon: Tag,
  },
  {
    id: 'choices',
    title: 'Make Informed Choices',
    intro: 'Put it into practice: meals from what you have, simple swaps and safe cooking.',
    icon: ChefHat,
  },
];

const TOOLS: { id: Tool; title: string; intro: string; icon: React.ElementType }[] = [
  { id: 'meals', title: 'What can I make?', intro: 'Tick the foods you have and get simple meal ideas.', icon: ChefHat },
  { id: 'swaps', title: 'Instead of...', intro: 'Simple natural choices instead of packaged products.', icon: ArrowRight },
  { id: 'safety', title: 'Cook safely', intro: 'Safe cooking temperatures and kitchen basics.', icon: Thermometer },
];

interface ProvisionGuideProps {
  /** Adds a missing ingredient to the shared grocery list. */
  onAddToGroceryList: (name: string, category: string) => void;
  /** Names already on the grocery list, so the button can show "Added". */
  groceryNames: Set<string>;
  /** A food card to open straight away (from the Ingredient Shelf). */
  openFoodId?: string | null;
  onOpenedFood?: () => void;
}

const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/**
 * Natural Food Provision Guide.
 *
 * Built around the Back To Eden framework - Knowledge, Understanding, Wisdom -
 * and the message "Know what you eat before you eat it". It teaches how to
 * choose rather than telling people what to eat; nothing here is a rule or a
 * health promise.
 *
 * Simplified information structure, as asked for in the client's final
 * prototype review: a simple opening screen with four learning areas, a short
 * introduction for each, the deeper teaching inside an optional "Learn more"
 * section, and practical tools that never sit behind educational reading.
 */
export const ProvisionGuide: React.FC<ProvisionGuideProps> = ({ onAddToGroceryList, groceryNames, openFoodId, onOpenedFood }) => {
  const t = useT();
  const [view, setView] = useState<View>({ kind: 'home' });
  const [openFood, setOpenFood] = useState<ProvisionFood | null>(null);
  const [have, setHave] = useState<Set<string>>(new Set());

  const { ready, almost } = useMemo(() => matchMeals(have), [have]);

  const go = (next: View) => {
    setView(next);
    // Each screen starts at its top, not wherever the last one was scrolled to.
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    if (!openFoodId) return;
    const food = provisionFoodById(openFoodId);
    if (food) {
      setView({ kind: 'area', id: food.category });
      setOpenFood(food);
    }
    onOpenedFood?.();
  }, [openFoodId]);

  const toggleHave = (id: string) =>
    setHave((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Which entry point the current screen belongs to, and where "Back" goes.
  const currentEntry: EntryId | null =
    view.kind === 'entry' ? view.id : view.kind === 'area' ? 'discover' : view.kind === 'tool' ? 'choices' : null;
  const back = (): View =>
    view.kind === 'area' ? { kind: 'entry', id: 'discover' } : view.kind === 'tool' ? { kind: 'entry', id: 'choices' } : { kind: 'home' };

  return (
    <section id="provision" className="py-8 sm:py-10 px-4 sm:px-8 bg-[#f7eedd] border-b border-[#ece2cc] min-h-full">
      <div className="max-w-6xl mx-auto space-y-6">
        {view.kind === 'home' ? (
          <>
            <header className="space-y-1.5">
              <span className="text-xs font-bold tracking-wider uppercase text-[#5f7250]">Back To Eden</span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#2f4026]">{t(PROVISION_INTRO.title)}</h2>
              <p className="text-base sm:text-lg font-semibold text-[#4e6b3e]">{t(PROVISION_INTRO.signature)}</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ENTRIES.map(({ id, title, intro, icon: Icon }, i) => (
                <button
                  key={id}
                  onClick={() => go({ kind: 'entry', id })}
                  className="group text-left bg-white border border-[#e9dfc8] rounded-2xl p-5 flex gap-4 hover:shadow-md hover:border-[#c9d6b8] transition cursor-pointer"
                >
                  <span className="w-12 h-12 shrink-0 rounded-2xl bg-[#eef3e3] text-[#3e5531] flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </span>
                  <span className="flex-1 min-w-0 space-y-1">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#9aae86]">{i + 1}</span>
                    <span className="block text-lg font-bold text-[#2f4026] leading-snug">{t(title)}</span>
                    <span className="block text-sm text-[#5a6b4f] leading-relaxed">{t(intro)}</span>
                  </span>
                  <ArrowRight className="w-5 h-5 text-[#9aae86] shrink-0 self-center transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>

            <ReviewNote />

            <LearnMore>
              <MoreBlock icon={ScrollText} title={FOUNDATION.title}>
                <FoundationSection />
              </MoreBlock>
              <MoreBlock icon={Lightbulb} title="How this guide teaches">
                <FrameworkSection />
              </MoreBlock>
            </LearnMore>
          </>
        ) : (
          <>
            {/* Navigation: back one step, or jump to any of the four areas */}
            <nav className="space-y-3" aria-label={t(PROVISION_INTRO.title)}>
              <button
                onClick={() => go(back())}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#e9dfc8] text-sm font-semibold text-[#2f4026] hover:bg-[#eef3e3] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('Back')}
              </button>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ENTRIES.map(({ id, title, icon: Icon }) => {
                  const active = currentEntry === id;
                  return (
                    <button
                      key={id}
                      onClick={() => go({ kind: 'entry', id })}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold border cursor-pointer transition-colors min-w-0 ${
                        active ? 'bg-[#4e6b3e] border-[#4e6b3e] text-white' : 'bg-white border-[#e9dfc8] text-[#2f4026] hover:bg-[#eef3e3]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="leading-tight text-left">{t(title)}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {view.kind === 'entry' && <EntryHeader id={view.id} />}

            {/* 1. Discover Natural Foods */}
            {view.kind === 'entry' && view.id === 'discover' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PROVISION_CATEGORIES.map((c) => {
                    const count = PROVISION_FOODS.filter((f) => f.category === c.id).length;
                    return (
                      <button
                        key={c.id}
                        onClick={() => go({ kind: 'area', id: c.id })}
                        className="group text-left bg-white border border-[#e9dfc8] rounded-2xl p-4 space-y-2 hover:shadow-md hover:border-[#c9d6b8] transition cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-7 h-7 shrink-0 rounded-full bg-[#4e6b3e] text-white text-sm font-bold flex items-center justify-center">
                            {c.letter}
                          </span>
                          <span className="font-bold text-[#2f4026] leading-snug">{t(c.title)}</span>
                        </span>
                        <span className="block text-sm text-[#5a6b4f] leading-relaxed">{t(c.blurb)}</span>
                        <span className="flex items-center gap-1 text-sm font-semibold text-[#4e6b3e]">
                          {count} {t('foods')} <ArrowRight className="w-4 h-4" />
                        </span>
                      </button>
                    );
                  })}
                </div>
                <ReviewNote />
                <LearnMore>
                  <p className="text-sm text-[#4e6b3e]">{t(PROVISION_INTRO.purpose)}</p>
                  <p className="text-sm text-[#4e6b3e]">{t(PROVISION_INTRO.principle)}</p>
                </LearnMore>
              </>
            )}

            {/* A food group inside Discover Natural Foods */}
            {view.kind === 'area' && (() => {
              const area = PROVISION_CATEGORIES.find((c) => c.id === view.id)!;
              return (
                <div className="space-y-5">
                  <header className="space-y-1.5">
                    <span className="text-xs font-bold tracking-wider uppercase text-[#5f7250]">{t('Discover Natural Foods')}</span>
                    <h2 className="text-2xl font-bold tracking-tight text-[#2f4026] flex items-center gap-2.5">
                      <span className="w-8 h-8 shrink-0 rounded-full bg-[#4e6b3e] text-white text-base font-bold flex items-center justify-center">
                        {area.letter}
                      </span>
                      {t(area.title)}
                    </h2>
                    <p className="text-sm text-[#4e6b3e] max-w-2xl">{t(area.blurb)}</p>
                  </header>
                  <div className="flex flex-wrap gap-2">
                    {PROVISION_CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => go({ kind: 'area', id: c.id })}
                        aria-current={c.id === area.id ? 'page' : undefined}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          c.id === area.id ? 'bg-[#2f4026] border-[#2f4026] text-white' : 'bg-white border-[#e9dfc8] text-[#2f4026] hover:bg-[#eef3e3]'
                        }`}
                      >
                        {c.letter}. {t(c.title)}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {PROVISION_FOODS.filter((f) => f.category === area.id).map((food) => (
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
                            {food.nutrients.slice(0, 3).map((n) => (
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
                  <ReviewNote />
                </div>
              );
            })()}

            {/* 2. Understand Food Processing */}
            {view.kind === 'entry' && view.id === 'processing' && <ProcessingSection />}

            {/* 3. Learn to Read Labels */}
            {view.kind === 'entry' && view.id === 'labels' && <LabelSection />}

            {/* 4. Make Informed Choices: the practical tools, one tap each */}
            {view.kind === 'entry' && view.id === 'choices' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {TOOLS.map(({ id, title, intro, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => go({ kind: 'tool', id })}
                      className="text-left bg-white border border-[#e9dfc8] rounded-xl p-4 flex items-center gap-3 hover:border-[#c9d6b8] hover:bg-[#fbfdf7] transition cursor-pointer"
                    >
                      <span className="w-10 h-10 shrink-0 rounded-xl bg-[#eef3e3] text-[#3e5531] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-bold text-[#2f4026]">{t(title)}</span>
                        <span className="block text-xs text-[#5a6b4f]">{t(intro)}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#9aae86] shrink-0" />
                    </button>
                  ))}
                </div>
                <LearnMore>
                  <div className="rounded-xl bg-[#2f4026] text-white p-4 sm:p-5 space-y-2">
                    <p className="text-lg font-bold leading-snug">{t(PROVISION_INTRO.signature)}</p>
                    <p className="text-sm text-white/85 leading-relaxed">{t(PROVISION_INTRO.signatureBody)}</p>
                    <p className="text-sm font-semibold text-[#d7e4c4]">{t(PROVISION_INTRO.freedom)}</p>
                  </div>
                </LearnMore>
              </>
            )}

            {view.kind === 'tool' && (() => {
              const tool = TOOLS.find((x) => x.id === view.id)!;
              return (
                <header className="space-y-1">
                  <span className="text-xs font-bold tracking-wider uppercase text-[#5f7250]">{t('Make Informed Choices')}</span>
                  <h2 className="text-2xl font-bold tracking-tight text-[#2f4026]">{t(tool.title)}</h2>
                  <p className="text-sm text-[#4e6b3e]">{t(tool.intro)}</p>
                </header>
              );
            })()}

            {view.kind === 'tool' && view.id === 'meals' && (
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
                              className={`flex items-center gap-1 px-2.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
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

            {view.kind === 'tool' && view.id === 'swaps' && <SwapsSection />}

            {view.kind === 'tool' && view.id === 'safety' && <CookSafelySection />}
          </>
        )}
      </div>

      {openFood && <FoodCardDialog food={openFood} onClose={() => setOpenFood(null)} />}
    </section>
  );
};

/** Title and short introduction of one of the four entry points. */
const EntryHeader: React.FC<{ id: EntryId }> = ({ id }) => {
  const t = useT();
  const entry = ENTRIES.find((e) => e.id === id)!;
  return (
    <header className="space-y-1">
      <span className="text-xs font-bold tracking-wider uppercase text-[#5f7250]">{t(PROVISION_INTRO.title)}</span>
      <h2 className="text-2xl font-bold tracking-tight text-[#2f4026]">{t(entry.title)}</h2>
      <p className="text-sm text-[#4e6b3e] max-w-2xl">{t(entry.intro)}</p>
    </header>
  );
};

/** A clearly labelled, optional, closed-by-default section for deeper reading. */
const LearnMore: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white border border-[#e9dfc8] rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full text-left px-4 py-3.5 flex items-center gap-3 hover:bg-[#fbfdf7] cursor-pointer"
      >
        <BookOpen className="w-5 h-5 text-[#4e6b3e] shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block font-bold text-[#2f4026]">{t('Learn more')}</span>
          <span className="block text-xs text-[#5a6b4f]">{t('Optional reading for when you want to go deeper.')}</span>
        </span>
        <ChevronDown className={`w-5 h-5 text-[#7b8370] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-4 pb-5 pt-1 space-y-5 bg-[#fdfaf3] border-t border-[#f0e7d4]">{children}</div>}
    </div>
  );
};

/** A titled block inside "Learn more". */
const MoreBlock: React.FC<{ icon: React.ElementType; title: string; children: React.ReactNode }> = ({ icon: Icon, title, children }) => {
  const t = useT();
  return (
    <div className="space-y-2 pt-3">
      <h4 className="font-bold text-[#2f4026] flex items-center gap-2">
        <Icon className="w-4 h-4 text-[#4e6b3e]" />
        {t(title)}
      </h4>
      {children}
    </div>
  );
};

/** The "not medical advice / awaiting dietitian review" note. Always visible, never folded away. */
const ReviewNote: React.FC = () => {
  const t = useT();
  return (
    <p className="text-xs text-[#5a6b4f] bg-white/70 border border-[#e9dfc8] rounded-lg p-3 flex gap-2">
      <Info className="w-4 h-4 shrink-0 text-[#b4642e]" />
      <span>{t(REVIEW_STATUS.note)}</span>
    </p>
  );
};

/** The biblical foundation, quoted in the KJV. */
const FoundationSection: React.FC = () => {
  const t = useT();
  return (
    <div className="space-y-3">
      <p className="text-sm text-[#4e6b3e]">{t(FOUNDATION.intro)}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {FOUNDATION.verses.map((v) => (
          <blockquote key={v.ref} className="rounded-xl bg-white border-l-4 border-[#4e6b3e] p-4 space-y-2">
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
  );
};

/** Knowledge, Understanding, Wisdom, and the signature message. */
const FrameworkSection: React.FC = () => {
  const t = useT();
  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label={t('Knowledge, understanding, wisdom')}>
        {FRAMEWORK.map((step, i) => (
          <li key={step.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#4e6b3e] text-white text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="text-sm font-bold uppercase tracking-wide text-[#2f4026]">{t(step.title)}</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-[#4e6b3e]">{t(step.short)}</p>
            <p className="mt-1 text-xs text-[#5a6b4f] leading-relaxed">{t(step.body)}</p>
          </li>
        ))}
      </ol>
      <div className="rounded-xl bg-[#2f4026] text-white p-4 sm:p-5 space-y-2">
        <p className="text-lg font-bold leading-snug">{t(PROVISION_INTRO.signature)}</p>
        <p className="text-sm text-white/85 leading-relaxed">{t(PROVISION_INTRO.signatureBody)}</p>
        <p className="text-sm font-semibold text-[#d7e4c4]">{t(PROVISION_INTRO.freedom)}</p>
      </div>
    </div>
  );
};

/** A grain kernel with its three parts labelled. */
const GrainDiagram: React.FC<{ labels: Record<string, string> }> = ({ labels }) => (
  <svg viewBox="0 0 320 200" className="w-full max-w-sm" role="img" aria-label={`${labels.bran}, ${labels.endosperm}, ${labels.germ}`}>
    <ellipse cx="110" cy="100" rx="62" ry="88" fill="#b98a4e" />
    <ellipse cx="110" cy="100" rx="52" ry="78" fill="#f3e6c4" />
    <ellipse cx="110" cy="166" rx="18" ry="13" fill="#d9a441" />
    <line x1="166" y1="60" x2="212" y2="44" stroke="#5f7250" strokeWidth="1.5" />
    <text x="216" y="48" fontSize="14" fontWeight="700" fill="#2f4026">{labels.bran}</text>
    <line x1="140" y1="100" x2="212" y2="100" stroke="#5f7250" strokeWidth="1.5" />
    <text x="216" y="104" fontSize="14" fontWeight="700" fill="#2f4026">{labels.endosperm}</text>
    <line x1="128" y1="166" x2="212" y2="156" stroke="#5f7250" strokeWidth="1.5" />
    <text x="216" y="160" fontSize="14" fontWeight="700" fill="#2f4026">{labels.germ}</text>
  </svg>
);

/** Understand Food Processing: the whole-grain lesson, processing methods, then optional depth. */
const ProcessingSection: React.FC = () => {
  const t = useT();
  const P = PROCESSING_GUIDE;
  const labels = Object.fromEntries(P.grain.parts.map((part) => [part.id, t(part.name)]));
  return (
    <div className="space-y-6">
      {/* Whole grain and refined grain */}
      <div className="bg-white border border-[#e9dfc8] rounded-2xl p-4 sm:p-5 space-y-4">
        <h3 className="text-lg font-bold text-[#2f4026]">{t(P.grain.title)}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="flex justify-center">
            <GrainDiagram labels={labels} />
          </div>
          <div className="space-y-2">
            {P.grain.parts.map((part) => (
              <p key={part.id} className="text-sm text-[#4e5a45] leading-relaxed">
                <span className="font-bold text-[#2f4026]">{t(part.name)}:</span> {t(part.body)}
              </p>
            ))}
          </div>
        </div>
        <p className="text-sm font-semibold text-[#2f4026] bg-[#f4f8ee] border border-[#d4dfc6] rounded-xl p-3 leading-relaxed">
          {t(P.grain.explanation)}
        </p>
        <div className="space-y-2">
          <h4 className="font-bold text-[#2f4026]">{t(P.example.title)}</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {P.example.rows.map((row) => (
              <div key={row.id} className="bg-[#fdfaf3] border border-[#e9dfc8] rounded-xl p-3.5 space-y-1.5">
                <h5 className="font-bold text-sm text-[#2f4026]">{t(row.name)}</h5>
                <p className="text-xs">
                  <span className="font-semibold text-[#7b8370] uppercase tracking-wide text-[10px]">{t('Ingredients')}:</span>{' '}
                  <span className="text-[#2f4026]">{t(row.ingredients)}</span>
                </p>
                <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(row.note)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Processing methods */}
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-[#2f4026]">{t('Different methods, different effects')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {P.methods.map((m) => (
            <div key={m.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-1.5">
              <h4 className="font-bold text-[#2f4026]">{t(m.name)}</h4>
              <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(m.body)}</p>
              <p className="text-xs text-[#4e6b3e]">
                <span className="font-semibold">{t('For example')}:</span> {t(m.example)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <ReviewNote />

      <LearnMore>
        <p className="text-sm text-[#4e6b3e]">{t(P.intro)}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {P.sections.map((sec) => (
            <div key={sec.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-1.5">
              <h4 className="font-bold text-sm text-[#2f4026]">{t(sec.title)}</h4>
              <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(sec.body)}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <h4 className="font-bold text-[#2f4026]">{t('Levels of processing')}</h4>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {P.levels.map((level, i) => (
              <li key={level.id} className="bg-white border border-[#e9dfc8] rounded-xl p-3 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#eef3e3] text-[#3e5531] text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="font-bold text-sm text-[#2f4026] leading-tight">{t(level.name)}</span>
                </div>
                <p className="text-xs text-[#5a6b4f] leading-relaxed">{t(level.examples)}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-xl border border-[#d4dfc6] bg-[#f4f8ee] p-4 flex gap-3">
          <Lightbulb className="w-5 h-5 text-[#4e6b3e] shrink-0" />
          <div>
            <h4 className="font-bold text-sm text-[#2f4026]">{t(PROCESSING_NOTE.title)}</h4>
            <p className="text-sm text-[#4e6b3e]">{t(PROCESSING_NOTE.body)}</p>
          </div>
        </div>
      </LearnMore>
    </div>
  );
};

/** Learn to Read Labels: the essentials first, the rest under "Learn more". */
const LabelSection: React.FC = () => {
  const t = useT();
  const L = LABEL_GUIDE;
  const tip = (id: string) => L.tips.find((x) => x.id === id)!;
  const essentials = ['order', 'sugar', 'maltodextrin'].map(tip);
  const additives = tip('additives');
  const per100 = tip('per100');
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {essentials.map((x) => (
          <div key={x.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-1.5">
            <h4 className="font-bold text-sm text-[#2f4026]">{t(x.title)}</h4>
            <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(x.body)}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-3">
        <h4 className="font-bold text-[#2f4026]">{t(additives.title)}</h4>
        <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(additives.body)}</p>
        <ul className="divide-y divide-[#f0e7d4] border border-[#f0e7d4] rounded-lg">
          {L.additives.map((a) => (
            <li key={a.code} className="px-3 py-2.5 text-sm flex flex-col sm:flex-row sm:gap-2">
              <span className="font-bold text-[#2f4026] shrink-0">
                {a.code} - {t(a.name)}:
              </span>
              <span className="text-[#5a6b4f]">{t(a.body)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-3">
        <h4 className="font-bold text-[#2f4026]">{t(per100.title)}</h4>
        <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(per100.body)}</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[320px]">
            <thead className="bg-[#eef3e3] text-left text-[#2f4026]">
              <tr>
                <th className="px-3 py-2 font-bold">{t('Per 100 g')}</th>
                <th className="px-3 py-2 font-bold">{t('High')}</th>
                <th className="px-3 py-2 font-bold">{t('Low')}</th>
              </tr>
            </thead>
            <tbody>
              {L.thresholds.map((row) => (
                <tr key={row.id} className="border-t border-[#ece2cc]">
                  <td className="px-3 py-2 font-semibold text-[#2f4026]">{t(row.nutrient)}</td>
                  <td className="px-3 py-2 text-[#8a4b20]">{t(row.high)}</td>
                  <td className="px-3 py-2 text-[#3e5531]">{t(row.low)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-[#7b8370] leading-relaxed">{t(L.thresholdSource)}</p>
      </div>

      <LearnMore>
        <p className="text-sm text-[#4e6b3e]">{t(L.intro)}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {['short', 'claims'].map(tip).map((x) => (
            <div key={x.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 space-y-1.5">
              <h4 className="font-bold text-sm text-[#2f4026]">{t(x.title)}</h4>
              <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(x.body)}</p>
            </div>
          ))}
        </div>
      </LearnMore>
    </div>
  );
};

/** Natural choices instead of packaged products. */
const SwapsSection: React.FC = () => {
  const t = useT();
  return (
    <div className="space-y-4">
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
      <LearnMore>
        <p className="text-sm text-[#4e6b3e] max-w-3xl">
          {t('This guide does not recommend packaged products just because they are marketed as healthy or convenient. Here are simpler choices made from natural ingredients.')}
        </p>
        <div className="rounded-xl border border-[#d4dfc6] bg-[#f4f8ee] p-4 flex gap-3">
          <Lightbulb className="w-5 h-5 text-[#4e6b3e] shrink-0" />
          <div>
            <h4 className="font-bold text-sm text-[#2f4026]">{t(PROCESSING_NOTE.title)}</h4>
            <p className="text-sm text-[#4e6b3e]">{t(PROCESSING_NOTE.body)}</p>
          </div>
        </div>
      </LearnMore>
    </div>
  );
};

/** Cooking safely: minimum internal temperatures and the basic rules. Safety stays fully visible. */
const CookSafelySection: React.FC = () => {
  const t = useT();
  const C = COOK_SAFELY;
  return (
    <div className="space-y-5">
      <p className="text-sm text-[#4e6b3e] max-w-3xl">{t(C.intro)}</p>
      <div className="bg-white border border-[#e9dfc8] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#eef3e3] text-left text-[#2f4026]">
            <tr>
              <th className="px-4 py-2.5 font-bold">{t('Food')}</th>
              <th className="px-4 py-2.5 font-bold text-right whitespace-nowrap">{t('At least')}</th>
            </tr>
          </thead>
          <tbody>
            {C.temps.map((row) => (
              <tr key={row.id} className="border-t border-[#ece2cc]">
                <td className="px-4 py-2.5 text-[#4e5a45]">{t(row.food)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-[#2f4026] whitespace-nowrap tabular-nums">{row.temp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {C.rules.map((rule) => (
          <li key={rule.id} className="bg-white border border-[#e9dfc8] rounded-xl p-4 flex gap-3">
            <ShieldCheck className="w-5 h-5 text-[#4e6b3e] shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-[#2f4026]">{t(rule.title)}</h4>
              <p className="text-sm text-[#5a6b4f] leading-relaxed">{t(rule.body)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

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

/** A titled block on a food card. */
const CardBlock: React.FC<{ icon: React.ElementType; title: string; children: React.ReactNode }> = ({ icon: Icon, title, children }) => {
  const t = useT();
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-[#4e6b3e]" />
        <h4 className="font-bold text-sm text-[#2f4026]">{t(title)}</h4>
      </div>
      <div className="text-sm text-[#4e5a45] leading-relaxed">{children}</div>
    </div>
  );
};

/**
 * One food card. The first view keeps to what a household needs to act on:
 * what the food contains, how to use it, and every safety note (food wisdom
 * and cooking temperature). The explanations sit under "Learn more".
 */
const FoodCardDialog: React.FC<{ food: ProvisionFood; onClose: () => void }> = ({ food, onClose }) => {
  const t = useT();
  const credit = PROVISION_PHOTO_CREDITS[food.id];
  const category = PROVISION_CATEGORIES.find((c) => c.id === food.category)!;
  const [more, setMore] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={onClose}>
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

          <CardBlock icon={BookOpen} title="Nutritional benefits">
            <ul className="flex flex-wrap gap-1.5">
              {food.nutrients.map((n) => (
                <li key={n} className="text-xs font-semibold bg-[#eef3e3] text-[#3e5531] px-2.5 py-1 rounded-full">
                  {t(n)}
                </li>
              ))}
            </ul>
          </CardBlock>
          <CardBlock icon={ChefHat} title="Practical use">
            <p>{t(food.practicalUse)}</p>
          </CardBlock>
          <CardBlock icon={Info} title="Food wisdom">
            <p>{t(food.foodWisdom)}</p>
          </CardBlock>
          {food.cookTo && (
            <CardBlock icon={Thermometer} title="Cook safely">
              <p>
                {fill(t('Cook to at least {temp} in the thickest part. Use a food thermometer: colour and cooking time alone are not reliable.'), {
                  temp: t(food.cookTo),
                })}
              </p>
            </CardBlock>
          )}

          <div className="border border-[#e9dfc8] rounded-xl bg-white overflow-hidden">
            <button
              onClick={() => setMore((m) => !m)}
              aria-expanded={more}
              className="w-full text-left px-4 py-3 flex items-center gap-2 cursor-pointer hover:bg-[#fbfdf7]"
            >
              <Lightbulb className="w-4 h-4 text-[#4e6b3e]" />
              <span className="flex-1 font-bold text-sm text-[#2f4026]">{t('Learn more')}</span>
              <ChevronDown className={`w-4 h-4 text-[#7b8370] transition-transform ${more ? 'rotate-180' : ''}`} />
            </button>
            {more && (
              <div className="px-4 pb-4 space-y-4 border-t border-[#f0e7d4] pt-3">
                <CardBlock icon={Lightbulb} title="Why it matters">
                  <p>{t(food.whyItMatters)}</p>
                </CardBlock>
                {food.processing && (
                  <CardBlock icon={Factory} title="How processing changes it">
                    <p>{t(food.processing)}</p>
                  </CardBlock>
                )}
              </div>
            )}
          </div>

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
            {(() => {
              const temps = [...new Set(meal.needs.flat())]
                .map((id) => provisionFoodById(id)!)
                .filter((f) => f.cookTo);
              if (!temps.length) return null;
              return (
                <p className="flex gap-1.5 text-xs text-[#8a4b20]">
                  <Thermometer className="w-3.5 h-3.5 shrink-0 mt-px" />
                  <span>
                    <span className="font-semibold">{t('Cook safely')}:</span>{' '}
                    {temps.map((f) => `${t(f.name)} ${t(f.cookTo!)}`).join('; ')}
                  </span>
                </p>
              );
            })()}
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
