import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BubbleButton } from './BubbleButton';

interface PWAInstallButtonProps {
  compact?: boolean;
}

type InstallPlatformTab = 'android' | 'ios';

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const { t } = useLanguage();
  const [guideOpen, setGuideOpen] = useState(false);
  const [platformTab, setPlatformTab] = useState<InstallPlatformTab>('android');

  useEffect(() => {
    if (isIOS) {
      setPlatformTab('ios');
    } else if (isAndroid) {
      setPlatformTab('android');
    }
  }, [isIOS, isAndroid]);

  useEffect(() => {
    if (!guideOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuideOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [guideOpen]);

  if (isInstalled) {
    return null;
  }

  const handleButtonClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setPlatformTab(isIOS ? 'ios' : 'android');
    setGuideOpen(true);
  };

  const modalContent =
    guideOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1F1215]/55 backdrop-blur-sm overflow-y-auto no-print"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setGuideOpen(false);
              }
            }}
          >
            <div className="w-full max-w-sm max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain my-auto rounded-2xl bg-[#FBF6E8] border border-[#CBB894] p-5 shadow-2xl text-[#1F1215] space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 id="pwa-install-title" className="font-display text-base font-bold text-[#7F011F]">
                    {t.installModal.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#1F1215]/70">
                    {t.installModal.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="p-1.5 rounded-lg text-[#1F1215]/60 hover:bg-[#7F011F]/10 shrink-0"
                  aria-label={t.installModal.closeAria}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Platform Switcher: Android vs iPhone / iPad */}
              <div
                role="tablist"
                aria-label="Install platform options"
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFE1BE]/80 border border-[#E2D3B1]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={platformTab === 'android'}
                  onClick={() => setPlatformTab('android')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    platformTab === 'android'
                      ? 'bg-[#7F011F] text-[#F5EBD0] shadow-sm'
                      : 'text-[#1F1215]/75 hover:text-[#1F1215]'
                  }`}
                >
                  {t.installModal.androidTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={platformTab === 'ios'}
                  onClick={() => setPlatformTab('ios')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    platformTab === 'ios'
                      ? 'bg-[#7F011F] text-[#F5EBD0] shadow-sm'
                      : 'text-[#1F1215]/75 hover:text-[#1F1215]'
                  }`}
                >
                  {t.installModal.iosTab}
                </button>
              </div>

              {platformTab === 'android' ? (
                <div className="space-y-3">
                  {isInstallable && (
                    <BubbleButton
                      tone="sage"
                      size="sm"
                      onClick={async () => {
                        const ok = await install();
                        if (ok) setGuideOpen(false);
                      }}
                      className="w-full text-xs font-semibold justify-center"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {t.installModal.installNowAndroid}
                    </BubbleButton>
                  )}

                  <ol className="space-y-2.5 text-xs text-[#1F1215]/85">
                    <li className="flex items-start gap-2.5 rounded-xl bg-white/75 border border-[#E2D3B1] p-3">
                      <span className="font-mono font-bold text-[#7F011F]">1.</span>
                      <span>{t.installModal.androidStep1}</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-xl bg-white/75 border border-[#E2D3B1] p-3">
                      <span className="font-mono font-bold text-[#7F011F]">2.</span>
                      <span className="inline-flex flex-wrap items-center gap-1">
                        <MoreVertical className="inline h-3.5 w-3.5 text-[#7F011F] shrink-0" />
                        <span>{t.installModal.androidStep2}</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-xl bg-white/75 border border-[#E2D3B1] p-3">
                      <span className="font-mono font-bold text-[#7F011F]">3.</span>
                      <span>{t.installModal.androidStep3}</span>
                    </li>
                  </ol>
                </div>
              ) : (
                <ol className="space-y-2.5 text-xs text-[#1F1215]/85">
                  <li className="flex items-start gap-2.5 rounded-xl bg-white/75 border border-[#E2D3B1] p-3">
                    <span className="font-mono font-bold text-[#7F011F]">1.</span>
                    <span className="inline-flex flex-wrap items-center gap-1">
                      <Share className="inline h-3.5 w-3.5 text-[#7F011F] shrink-0" />
                      <span>{t.installModal.iosStep1}</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl bg-white/75 border border-[#E2D3B1] p-3">
                    <span className="font-mono font-bold text-[#7F011F]">2.</span>
                    <span>{t.installModal.iosStep2}</span>
                  </li>
                </ol>
              )}

              <BubbleButton
                tone="wine"
                size="sm"
                onClick={() => setGuideOpen(false)}
                className="w-full text-xs font-semibold justify-center"
              >
                {t.installModal.gotIt}
              </BubbleButton>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <BubbleButton
        tone="glass"
        size="xs"
        onClick={() => void handleButtonClick()}
        className="text-xs font-semibold text-[#7F011F]"
        aria-label={t.installModal.title}
      >
        {isInstallable ? (
          <Download className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <Smartphone className="h-3.5 w-3.5 shrink-0" />
        )}
        {!compact && (
          <>
            <span className="hidden md:inline xl:hidden">{t.header.install}</span>
            <span className="hidden xl:inline">{t.header.installApp}</span>
          </>
        )}
      </BubbleButton>

      {modalContent}
    </>
  );
}
