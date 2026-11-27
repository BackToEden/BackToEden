import React, { useEffect, useState } from 'react';
import { ScrollText } from 'lucide-react';
import { FOUNDATION } from '../../../shared/provision/guide';
import { useT } from '../i18n/useTranslation';

const ROTATE_MS = 12000;

/**
 * The Back To Eden foundation: the Scripture the whole product rests on,
 * shown at the top of every page (and on the sign-in screen, compact).
 * Cycles through the verses; the dots pick one. Verses stay in the KJV
 * wording - see FOUNDATION in shared/provision/guide.ts.
 */
export const FoundationBanner: React.FC<{
  compact?: boolean;
  /** Opens the Natural Food Provision Guide, where the foundation leads. */
  onOpen?: () => void;
}> = ({ compact = false, onOpen }) => {
  const t = useT();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % FOUNDATION.verses.length), ROTATE_MS);
    return () => window.clearInterval(id);
  }, [paused]);


  const label = (
    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#d7e4c4]">
      <ScrollText className="w-3.5 h-3.5" />
      {t(FOUNDATION.title)}
    </span>
  );

  return (
    <div
      className={`bg-[#2f4026] text-white ${compact ? 'rounded-2xl px-4 py-3.5' : 'px-4 sm:px-8 pt-16 pb-3 md:pt-3'}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label={t(FOUNDATION.title)}
    >
      <div className={`${compact ? '' : 'max-w-6xl mx-auto'} flex flex-col gap-1.5`}>
        <div className="flex items-center justify-between gap-3">
          {onOpen ? (
            <button onClick={onOpen} className="cursor-pointer hover:opacity-80 py-2 -my-2">
              {label}
            </button>
          ) : (
            label
          )}
          <div className="flex items-center -mr-2">
            {FOUNDATION.verses.map((verse, n) => (
              <button
                key={verse.ref}
                onClick={() => {
                  setI(n);
                  setPaused(true);
                }}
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
        {/* Every verse sits in the same grid cell and only the current one is
            visible, so the band keeps the height of the longest verse and the
            page below does not jump each time it changes. */}
        <div className="grid">
          {FOUNDATION.verses.map((verse, n) => (
            <div
              key={verse.ref}
              className={`[grid-area:1/1] flex flex-col gap-1.5 transition-opacity duration-500 ${n === i ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              aria-hidden={n !== i}
            >
              <p className={`italic leading-snug ${compact ? 'text-[13px]' : 'text-sm sm:text-[15px]'}`} lang="en">
                "{verse.kjv}"
              </p>
              <p className="text-[11px] font-semibold text-[#d7e4c4]">
                {t(verse.ref)} (KJV) · {t(verse.theme)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
