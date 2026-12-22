import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Globe, LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import Plasma from '@/components/Plasma';
import MetallicPaint from '@/components/MetallicPaint';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageCode } from '../i18n/translations';

interface IntroSplashProps {
  onComplete: () => void;
}

function hasWebGL2Support(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

export function IntroSplash({ onComplete }: IntroSplashProps) {
  const { user, signingIn, authError, clearAuthError, signInWithGoogle, switchAccount } = useAuth();
  const { language, setLanguage, languages, t } = useLanguage();
  const [replayKey, setReplayKey] = useState(0);
  const [exiting, setExiting] = useState(false);
  const exitTimerRef = useRef<number | null>(null);
  const webgl2Available = useMemo(() => hasWebGL2Support(), []);

  const handleEnter = useCallback(() => {
    setExiting((alreadyExiting) => {
      if (alreadyExiting) return true;
      exitTimerRef.current = window.setTimeout(() => {
        onComplete();
      }, 450);
      return true;
    });
  }, [onComplete]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleEnter]);

  return (
    <motion.div
      initial={{ opacity: 1, y: 0 }}
      animate={exiting ? { opacity: 0, y: -28 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-[#060204] text-[#F5EBD0] overflow-y-auto overflow-x-hidden select-none ${
        exiting ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Maloxie intro"
    >
      {/* Live Obsidian & Crimson Plasma Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {webgl2Available && (
          <Plasma
            color="#A8082E"
            speed={0.65}
            direction="forward"
            scale={1.1}
            twist={1.1}
            wave={1.25}
            softness={0.38}
            shine={1.7}
            brightness={0.95}
            opacity={0.78}
            quality={0.6}
            dpr={1.5}
            lightMode={false}
            mouseInteractive={true}
            paused={exiting}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 70% 48%, rgba(225, 29, 72, 0.20) 0%, rgba(6, 2, 4, 0.55) 48%, rgba(6, 2, 4, 0.88) 100%)',
          }}
        />
      </div>

      {/* Top Architectural Bar */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#FF3355]/20"
      >
        <div className="flex items-center gap-3">
          <img
            src="/assets/maloxie-logo.png"
            alt="Maloxie mark"
            className="h-6 w-auto object-contain brightness-0 invert opacity-90"
          />
          <span className="font-display text-base font-bold tracking-wider uppercase text-[#F5EBD0]">
            Maloxie
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline font-mono text-[11px] tracking-widest uppercase text-[#FF6B81]/80">
            {t.intro.systemTag}
          </span>
          <label className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] border border-[#F5EBD0]/20 px-2.5 py-1 text-xs text-[#F5EBD0]">
            <Globe className="h-3.5 w-3.5 text-[#FF6B81]" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              aria-label={t.sidebar.languageLabel}
              className="bg-transparent text-xs font-medium text-[#F5EBD0] focus:outline-none cursor-pointer"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-[#180409] text-[#F5EBD0]">
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </label>
        </div>
      </motion.header>

      {/* Split-Stage Hero */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-8 sm:py-12 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
          {/* Left: Editorial Copy & Actions */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="space-y-3"
            >
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#FF4D6D]">
                <span className="inline-block h-px w-6 bg-[#FF4D6D]" />
                {t.intro.editionTag}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[#F5EBD0]">
                {t.intro.headlineStart}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF4D6D] via-[#E11D48] to-[#FF8FA3]">
                  {t.intro.headlineAccent}
                </span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              className="text-sm sm:text-base text-[#F5EBD0]/75 max-w-lg leading-relaxed"
            >
              {t.intro.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.32 }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={handleEnter}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#A6052D] to-[#7F011F] hover:from-[#BF0A36] hover:to-[#8F0223] text-[#F5EBD0] text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(225,29,72,0.36)] border border-[#FF4D6D]/25 transition-all active:scale-[0.98] cursor-pointer"
              >
                {user
                  ? `${t.intro.continueAs} ${user.displayName?.split(' ')[0] || t.intro.scholar}`
                  : t.intro.openPlanner}
                <ArrowRight className="h-4 w-4" />
              </button>

              {user ? (
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={async () => {
                    await switchAccount();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-[#F5EBD0] text-sm font-medium border border-[#F5EBD0]/20 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4 text-[#FF4D6D]" />
                  {signingIn ? t.intro.switching : t.intro.switchAccount}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={async () => {
                    const ok = await signInWithGoogle();
                    if (ok) handleEnter();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-[#F5EBD0] text-sm font-medium border border-[#F5EBD0]/20 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4 text-[#FF4D6D]" />
                  {signingIn ? t.intro.signingIn : t.intro.signInGoogle}
                </button>
              )}
            </motion.div>

            {authError && (
              <p
                role="status"
                className="text-xs text-[#FF8FA3] bg-[#FF3355]/10 border border-[#FF4D6D]/30 rounded-xl px-3.5 py-2 max-w-lg flex items-center justify-between gap-2"
              >
                <span>{authError}</span>
                <button
                  type="button"
                  onClick={clearAuthError}
                  className="text-[#F5EBD0]/70 hover:text-[#F5EBD0] font-mono text-[11px] shrink-0 cursor-pointer"
                  aria-label="Dismiss notice"
                >
                  ×
                </button>
              </p>
            )}
          </div>

          {/* Right: Liquid Crimson MetallicPaint Logo Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex items-center justify-center"
          >
            <div
              onClick={() => setReplayKey((k) => k + 1)}
              title={t.intro.replayTitle}
              className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 flex items-center justify-center cursor-pointer"
            >
              {webgl2Available ? (
                <MetallicPaint
                  key={replayKey}
                  imageSrc="/assets/maloxie-logo.png"
                  color="#FF2E54"
                  backgroundColor="transparent"
                  density={2.4}
                  softness={0.12}
                  dispersion={0.35}
                  distortion={0.08}
                  edgeBend={0.65}
                  angle={70}
                  speed={1}
                  scale={0.85}
                  mouseTilt={0.85}
                  lightMode={false}
                  intro={true}
                  paused={exiting}
                />
              ) : (
                <img
                  src="/assets/maloxie-logo.png"
                  alt="Maloxie logo"
                  className="w-44 h-44 sm:w-56 sm:h-56 object-contain drop-shadow-[0_12px_36px_rgba(255,46,84,0.45)]"
                />
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Architectural Bar */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.38 }}
        className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-4 border-t border-[#FF3355]/15 flex items-center justify-between text-[11px] text-[#F5EBD0]/50 font-mono"
      >
        <span>{t.intro.replayHint}</span>
        <span>{t.intro.enterHint}</span>
      </motion.footer>
    </motion.div>
  );
}
