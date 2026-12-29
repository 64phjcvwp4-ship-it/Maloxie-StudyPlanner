import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const LICENSE_STORAGE_KEY = 'maloxie-license-v1';
const RECHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const OFFLINE_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

export interface StoredLicense {
  licenseKey: string;
  planName: string;
  isSubscription: boolean;
  lastVerifiedAt: number;
}

interface VerifyApiResponse {
  valid?: boolean;
  planName?: string;
  isSubscription?: boolean;
  email?: string | null;
  reason?: string;
}

interface VerifyResult {
  outcome: 'valid' | 'invalid' | 'offline';
  planName?: string;
  isSubscription?: boolean;
  reason?: string;
}

interface LicenseContextValue {
  license: StoredLicense | null;
  isUnlocked: boolean;
  checkingOnStartup: boolean;
  lockReason: string | null;
  activateLicense: (licenseKey: string) => Promise<{ ok: boolean; reason?: string }>;
  manageLicense: () => void;
  clearLockReason: () => void;
}

const LicenseContext = createContext<LicenseContextValue | null>(null);

function readStoredLicense(): StoredLicense | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLicense>;
    if (
      typeof parsed?.licenseKey === 'string' &&
      parsed.licenseKey.trim().length > 0 &&
      typeof parsed.planName === 'string' &&
      typeof parsed.isSubscription === 'boolean' &&
      typeof parsed.lastVerifiedAt === 'number' &&
      Number.isFinite(parsed.lastVerifiedAt) &&
      parsed.lastVerifiedAt > 0
    ) {
      return {
        licenseKey: parsed.licenseKey.trim(),
        planName: parsed.planName,
        isSubscription: parsed.isSubscription,
        lastVerifiedAt: parsed.lastVerifiedAt,
      };
    }
  } catch {
    // Ignore malformed or inaccessible storage
  }
  return null;
}

function writeStoredLicense(entry: StoredLicense): void {
  try {
    window.localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

function removeStoredLicense(): void {
  try {
    window.localStorage.removeItem(LICENSE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function isWithinOfflineGrace(entry: StoredLicense): boolean {
  const now = Date.now();
  // Reject timestamps set far in the future to prevent clock-skew bypass.
  if (entry.lastVerifiedAt > now + 60_000) return false;
  return now - entry.lastVerifiedAt <= OFFLINE_GRACE_MS;
}

async function requestVerifyLicense(
  licenseKey: string,
  isActivation: boolean,
): Promise<VerifyResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      outcome: 'offline',
      reason: 'You appear to be offline. Please connect to the internet to verify your license key.',
    };
  }

  let response: Response;
  try {
    response = await fetch('/api/verify-license', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ licenseKey: licenseKey.trim(), isActivation }),
    });
  } catch {
    return {
      outcome: 'offline',
      reason: 'Unable to reach the license server right now. Please check your connection and try again.',
    };
  }

  if (response.status >= 500 || response.status === 503 || response.status === 429) {
    let serverReason: string | undefined;
    try {
      const data = (await response.json()) as VerifyApiResponse;
      if (typeof data.reason === 'string' && data.reason.trim()) {
        serverReason = data.reason;
      }
    } catch {
      // Ignore parse error
    }
    return {
      outcome: 'offline',
      reason:
        serverReason ||
        'Unable to reach the license server right now. Please try again shortly.',
    };
  }

  let data: VerifyApiResponse = {};
  try {
    data = (await response.json()) as VerifyApiResponse;
  } catch {
    return {
      outcome: 'offline',
      reason: 'Received an unexpected response from the license server. Please try again.',
    };
  }

  if (response.ok && data.valid === true) {
    return {
      outcome: 'valid',
      planName: typeof data.planName === 'string' ? data.planName : 'Study Planner',
      isSubscription: data.isSubscription === true,
    };
  }

  return {
    outcome: 'invalid',
    reason:
      typeof data.reason === 'string' && data.reason.trim()
        ? data.reason
        : 'That license key could not be verified. Please check your Gumroad receipt email.',
  };
}

export function LicenseProvider({ children }: { children: React.ReactNode }) {
  const initialStoredRef = useRef<StoredLicense | null>(readStoredLicense());
  const initialGraceOk = initialStoredRef.current
    ? isWithinOfflineGrace(initialStoredRef.current)
    : false;

  const [license, setLicense] = useState<StoredLicense | null>(initialStoredRef.current);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(initialGraceOk);
  const [checkingOnStartup, setCheckingOnStartup] = useState<boolean>(
    Boolean(initialStoredRef.current && !initialGraceOk),
  );
  const [lockReason, setLockReason] = useState<string | null>(null);

  const licenseRef = useRef<StoredLicense | null>(license);
  licenseRef.current = license;
  const checkingRef = useRef(false);

  const silentReverify = useCallback(async (forceStartupLockCheck = false) => {
    const current = licenseRef.current;
    if (!current || checkingRef.current) return;
    checkingRef.current = true;
    try {
      const result = await requestVerifyLicense(current.licenseKey, false);
      // Bail if user cleared/switched license while the request was in flight.
      if (licenseRef.current?.licenseKey !== current.licenseKey) return;

      if (result.outcome === 'valid') {
        const updated: StoredLicense = {
          licenseKey: current.licenseKey,
          planName: result.planName || current.planName,
          isSubscription:
            typeof result.isSubscription === 'boolean'
              ? result.isSubscription
              : current.isSubscription,
          lastVerifiedAt: Date.now(),
        };
        writeStoredLicense(updated);
        setLicense(updated);
        setIsUnlocked(true);
        setLockReason(null);
      } else if (result.outcome === 'invalid') {
        removeStoredLicense();
        setLicense(null);
        setIsUnlocked(false);
        setLockReason(
          result.reason || 'Your license key is no longer valid. Please enter an active key.',
        );
      } else {
        // Offline or 503: keep access while within the 7-day grace period.
        if (isWithinOfflineGrace(current)) {
          setIsUnlocked(true);
        } else {
          setIsUnlocked(false);
          setLockReason(
            'It has been over 7 days since your last online check. Please connect to the internet and unlock again to verify your license.',
          );
        }
      }
    } finally {
      checkingRef.current = false;
      if (forceStartupLockCheck) {
        setCheckingOnStartup(false);
      }
    }
  }, []);

  // Silent check on startup.
  useEffect(() => {
    const initial = initialStoredRef.current;
    if (!initial) {
      setCheckingOnStartup(false);
      return;
    }
    void silentReverify(!initialGraceOk);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-check every 24 hours while online, and when reconnecting after 24h+.
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (licenseRef.current && (typeof navigator === 'undefined' || navigator.onLine)) {
        void silentReverify(false);
      }
    }, RECHECK_INTERVAL_MS);

    const handleOnline = () => {
      const current = licenseRef.current;
      if (!current) return;
      if (
        !isWithinOfflineGrace(current) ||
        Date.now() - current.lastVerifiedAt >= RECHECK_INTERVAL_MS
      ) {
        void silentReverify(false);
      }
    };

    window.addEventListener('online', handleOnline);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
    };
  }, [silentReverify]);

  const activateLicense = useCallback(async (rawKey: string) => {
    const trimmed = rawKey.trim();
    if (!trimmed) {
      const reason = 'Please enter the license key from your Gumroad receipt email.';
      setLockReason(reason);
      return { ok: false, reason };
    }

    const result = await requestVerifyLicense(trimmed, true);
    if (result.outcome === 'valid') {
      const stored: StoredLicense = {
        licenseKey: trimmed,
        planName: result.planName || 'Study Planner',
        isSubscription: result.isSubscription === true,
        lastVerifiedAt: Date.now(),
      };
      writeStoredLicense(stored);
      setLicense(stored);
      setIsUnlocked(true);
      setLockReason(null);
      return { ok: true };
    }

    const reason =
      result.reason ||
      'That license key could not be verified. Please check your Gumroad receipt email.';
    setLockReason(reason);
    return { ok: false, reason };
  }, []);

  const manageLicense = useCallback(() => {
    removeStoredLicense();
    setLicense(null);
    setIsUnlocked(false);
    setLockReason(null);
  }, []);

  const clearLockReason = useCallback(() => {
    setLockReason(null);
  }, []);

  return (
    <LicenseContext.Provider
      value={{
        license,
        isUnlocked,
        checkingOnStartup,
        lockReason,
        activateLicense,
        manageLicense,
        clearLockReason,
      }}
    >
      {children}
    </LicenseContext.Provider>
  );
}

export function useLicense(): LicenseContextValue {
  const ctx = useContext(LicenseContext);
  if (!ctx) {
    throw new Error('useLicense must be used inside LicenseProvider');
  }
  return ctx;
}
