import React, { useState } from 'react';
import { AlertCircle, KeyRound, Loader2, Lock, Mail } from 'lucide-react';
import { useLicense } from '../contexts/LicenseContext';

const SUPPORT_EMAIL = 'maloxieforge@gmail.com';

export function LicenseGate({ children }: { children: React.ReactNode }) {
  const { isUnlocked, checkingOnStartup, lockReason, activateLicense, clearLockReason } =
    useLicense();
  const [licenseKey, setLicenseKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (checkingOnStartup) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-[#1F1215]">
        <div className="glass-board rounded-2xl px-8 py-6 flex items-center gap-3 text-sm font-medium text-[#7F011F]">
          <Loader2 className="h-5 w-5 animate-spin shrink-0" />
          <span>Verifying your license...</span>
        </div>
      </div>
    );
  }

  if (isUnlocked) {
    return <>{children}</>;
  }

  const displayError = localError || lockReason;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = licenseKey.trim();
    if (!trimmed) {
      setLocalError('Please enter the license key from your Gumroad receipt email.');
      return;
    }
    setLocalError(null);
    clearLockReason();
    setSubmitting(true);
    try {
      const result = await activateLicense(trimmed);
      if (!result.ok && result.reason) {
        setLocalError(result.reason);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-theme="light"
      className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 text-[#1F1215]"
    >
      {/* Subtle architectural gradient backdrop matching the workspace */}
      <div
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_14%_18%,rgba(127,1,31,0.18)_0%,transparent_45%),radial-gradient(circle_at_86%_20%,rgba(45,95,78,0.16)_0%,transparent_48%),radial-gradient(circle_at_55%_88%,rgba(127,1,31,0.12)_0%,transparent_50%),linear-gradient(135deg,#F5EBD0_0%,#EFE1BE_52%,#E8D5AC_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md glass-board rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/60 space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="h-14 w-14 rounded-2xl bg-[#7F011F] text-[#F5EBD0] flex items-center justify-center shadow-lg border border-[#F5EBD0]/25">
            <img
              src="/assets/maloxie-logo.png"
              alt="Maloxie logo"
              className="h-8 w-8 object-contain brightness-0 invert"
            />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1F1215]">
              Maloxie Study Planner
            </h1>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7F011F]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>License Activation Required</span>
            </p>
          </div>
        </div>

        <p className="text-sm text-center text-[#1F1215]/75 leading-relaxed">
          Enter the license key from your Gumroad receipt email to unlock your study workspace.
        </p>

        {displayError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-[#7F011F]/10 border border-[#7F011F]/25 px-3.5 py-3 text-xs text-[#7F011F] leading-relaxed"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{displayError}</span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="gumroad-license-key"
              className="block text-xs font-semibold text-[#1F1215]/85"
            >
              Gumroad License Key
            </label>
            <div className="relative">
              <KeyRound className="h-4 w-4 text-[#7F011F]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="gumroad-license-key"
                type="text"
                value={licenseKey}
                onChange={(e) => {
                  setLicenseKey(e.target.value);
                  if (localError) setLocalError(null);
                  if (lockReason) clearLockReason();
                }}
                placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={submitting}
                className="w-full rounded-xl bg-white/85 border border-[#CBB894] pl-10 pr-3.5 py-3 text-sm font-mono text-[#1F1215] placeholder:text-[#1F1215]/35 focus:outline-none focus:ring-2 focus:ring-[#7F011F]/35 focus:border-[#7F011F] disabled:opacity-60"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !licenseKey.trim()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8E0425] to-[#7F011F] hover:from-[#A3072C] hover:to-[#640118] text-[#F5EBD0] px-5 py-3 text-sm font-semibold shadow-md border border-[#F5EBD0]/15 transition-all active:scale-[0.99] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                <span>Verifying License...</span>
              </>
            ) : (
              <span>Unlock App</span>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[#7F011F]/10 text-center space-y-1.5 text-xs text-[#1F1215]/65">
          <p>Works with Study Planner, All 5 Apps Monthly, and All-Access Monthly keys.</p>
          <p className="inline-flex items-center justify-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-[#7F011F]/80 shrink-0" />
            <span>Need help?</span>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-semibold text-[#7F011F] hover:underline"
            >
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
