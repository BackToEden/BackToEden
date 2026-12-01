import React, { useState } from 'react';
import { Download, RefreshCw, Share, X } from 'lucide-react';
import { useT } from '../i18n/useTranslation';
import { applyUpdate, dismissUpdate, isIos, promptInstall, usePwa } from '../pwa';

/**
 * "Install app" entry for the menu.
 *
 * - Android / Chrome / Edge / Samsung Internet: opens the browser's own
 *   install dialog.
 * - iPhone / iPad: Safari has no install dialog, so this explains the two taps
 *   (Share, then Add to Home Screen).
 * - Hidden when the app is already installed, or the browser cannot install it.
 */
export const InstallAppButton: React.FC = () => {
  const t = useT();
  const { canPrompt, installed } = usePwa();
  const [showIosHelp, setShowIosHelp] = useState(false);
  const ios = isIos();

  if (installed || (!canPrompt && !ios)) return null;

  return (
    <div className="mb-2">
      <button
        onClick={() => (canPrompt ? void promptInstall() : setShowIosHelp((v) => !v))}
        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[11px] font-semibold text-white bg-[#4e6b3e] hover:bg-[#3e5531] transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{t('Install app')}</span>
      </button>
      {showIosHelp && (
        <div className="mt-2 rounded-xl border border-[#e9dfc8] bg-white p-3 text-[11px] leading-snug text-[#3e5531]">
          <p className="font-semibold mb-1">{t('Add Back To Eden to your Home Screen')}</p>
          <p className="flex items-center gap-1 flex-wrap">
            <span>{t('In Safari, tap Share')}</span>
            <Share className="w-3.5 h-3.5 inline" aria-hidden />
            <span>{t('then Add to Home Screen.')}</span>
          </p>
        </div>
      )}
    </div>
  );
};

/** Bottom notice shown when a new version of the app has been downloaded. */
export const PwaUpdatePrompt: React.FC = () => {
  const t = useT();
  const { needRefresh } = usePwa();
  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed z-[60] bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-[#2f4026] text-white shadow-2xl px-4 py-3 flex items-center gap-3"
    >
      <RefreshCw className="w-4 h-4 shrink-0 text-[#d9b45a]" />
      <p className="text-xs flex-1">{t('A new version of Back To Eden is ready.')}</p>
      <button
        onClick={applyUpdate}
        className="text-xs font-semibold bg-white text-[#2f4026] rounded-lg px-3 py-1.5 hover:bg-[#f7eedd] cursor-pointer"
      >
        {t('Refresh')}
      </button>
      <button onClick={dismissUpdate} aria-label={t('Later')} className="p-1 text-white/70 hover:text-white cursor-pointer">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
