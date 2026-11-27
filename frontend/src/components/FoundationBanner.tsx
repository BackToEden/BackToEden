import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ScrollText } from 'lucide-react';
import { FOUNDATION } from '../../../shared/provision/guide';
import { useT } from '../i18n/useTranslation';

const ROTATE_MS = 9000;
const COUNT = FOUNDATION.verses.length;

/**
 * The Back To Eden foundation as a slideshow at the top of every page (and,
 * compact, on the sign-in screen). Slides move sideways on their own, and can
 * be moved with the arrows, the dots, a swipe or the keyboard arrows. All
 * slides sit in one track, so the band is always as tall as the longest verse
 * and the page below never jumps. Verses stay in the KJV wording - see
 * FOUNDATION in shared/provision/guide.ts.
 */
export const FoundationBanner: React.FC<{
  compact?: boolean;
  /** Opens the Natural Food Provision Guide, where the foundation leads. */
  onOpen?: () => void;
}> = ({ compact = false, onOpen }) => {
  const t = useT();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const go = (n: number) => setI(((n % COUNT) + COUNT) % COUNT);

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => go(i + 1), ROTATE_MS);
    return () => window.clearTimeout(id);
  }, [i, paused]);

  const label = (
    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#d7e4c4]">
      <ScrollText className="w-3.5 h-3.5" />
      {t(FOUNDATION.title)}
    </span>
  );

  const arrow = 'w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[#d7e4c4] hover:bg-white/10 cursor-pointer';

  return (
    <section
      className={`bg-[#2f4026] text-white select-none ${compact ? 'rounded-2xl px-2 py-3' : 'px-2 sm:px-6 pt-16 pb-3 md:pt-3'}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1);
        if (e.key === 'ArrowLeft') go(i - 1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        if (start === null) return;
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1);
        // Resume the slideshow a little after the person lets go.
        window.setTimeout(() => setPaused(false), 4000);
      }}
      aria-roledescription="carousel"
      aria-label={t(FOUNDATION.title)}
    >
      <div className={`${compact ? '' : 'max-w-6xl mx-auto'} flex flex-col gap-1`}>
        <div className="flex items-center justify-between gap-3 px-2">
          {onOpen ? (
            <button onClick={onOpen} className="cursor-pointer hover:opacity-80 py-2 -my-2">
              {label}
            </button>
          ) : (
            label
          )}
          <div className="flex items-center -mr-1.5">
            {FOUNDATION.verses.map((verse, n) => (
              <button
                key={verse.ref}
                onClick={() => go(n)}
                aria-label={t(verse.ref)}
                aria-current={n === i}
                className="h-8 px-1.5 flex items-center cursor-pointer group"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-[#d7e4c4]' : 'w-1.5 bg-white/35 group-hover:bg-white/60'}`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-stretch gap-1">
          <button onClick={() => go(i - 1)} aria-label={t('Previous')} className={`${arrow} self-center`}>
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0 overflow-hidden">
            <div
              className={`flex ${reduceMotion ? '' : 'transition-transform duration-700 ease-in-out'}`}
              style={{ transform: `translateX(-${i * 100}%)` }}
            >
              {FOUNDATION.verses.map((verse, n) => (
                <figure
                  key={verse.ref}
                  className="w-full shrink-0 flex flex-col justify-center gap-1.5 px-1"
                  aria-hidden={n !== i}
                  aria-roledescription="slide"
                  aria-label={`${n + 1} / ${COUNT}`}
                >
                  <blockquote
                    className={`italic leading-snug ${compact ? 'text-[13px]' : 'text-sm sm:text-[15px]'}`}
                    lang="en"
                  >
                    "{verse.kjv}"
                  </blockquote>
                  <figcaption className="text-[11px] font-semibold text-[#d7e4c4]">
                    {t(verse.ref)} (KJV) · {t(verse.theme)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <button onClick={() => go(i + 1)} aria-label={t('Next')} className={`${arrow} self-center`}>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
