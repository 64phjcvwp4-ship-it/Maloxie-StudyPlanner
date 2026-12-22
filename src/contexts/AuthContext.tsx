import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  applyAuthPersistence,
  auth,
  authPersistenceReady,
  db,
  getStoredStaySignedIn,
  googleProvider,
  handleFirestoreError,
  OperationType,
  STAY_SIGNED_IN_KEY,
  switchAccountProvider,
} from '../firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  staySignedIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  setStaySignedIn: (enabled: boolean) => Promise<void>;
  signInWithGoogle: () => Promise<boolean>;
  switchAccount: () => Promise<boolean>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function syncUserProfile(user: User) {
  if (!user.email) return;
  const profilePath = `users/${user.uid}/private/profile`;
  const profileRef = doc(db, 'users', user.uid, 'private', 'profile');

  let existingSnap;
  try {
    existingSnap = await getDoc(profileRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  const baseFields: {
    email: string;
    displayName?: string;
    photoURL?: string;
  } = {
    email: user.email.slice(0, 254),
  };

  if (user.displayName && user.displayName.trim()) {
    baseFields.displayName = user.displayName.trim().slice(0, 120);
  }
  if (user.photoURL && user.photoURL.trim()) {
    baseFields.photoURL = user.photoURL.trim().slice(0, 500);
  }

  if (existingSnap.exists()) {
    try {
      await updateDoc(profileRef, {
        ...baseFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, profilePath);
    }
  } else {
    try {
      await setDoc(profileRef, {
        uid: user.uid,
        ...baseFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, profilePath);
    }
  }
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [staySignedIn, setStaySignedInState] = useState<boolean>(getStoredStaySignedIn);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void authPersistenceReady.finally(() => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(auth, (nextUser) => {
        setUser(nextUser);
        setAuthReady(true);
        if (nextUser && (typeof navigator === 'undefined' || navigator.onLine)) {
          void syncUserProfile(nextUser).catch((err) => {
            console.error('Failed to sync user profile:', err);
          });
        }
      });
    });

    const handleOnline = () => {
      if (!active) return;
      setAuthError((prev) =>
        prev && prev.toLowerCase().includes('offline') ? null : prev
      );
      if (auth.currentUser) {
        void syncUserProfile(auth.currentUser).catch((err) => {
          console.error('Failed to sync user profile on reconnect:', err);
        });
      }
    };
    window.addEventListener('online', handleOnline);

    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
      unsubscribe?.();
    };
  }, []);

  const setStaySignedIn = useCallback(async (enabled: boolean) => {
    setStaySignedInState(enabled);
    try {
      localStorage.setItem(STAY_SIGNED_IN_KEY, String(enabled));
    } catch {
      // Ignore storage restrictions
    }
    await applyAuthPersistence(enabled);
  }, []);

  const runGoogleSignIn = useCallback(
    async (useAccountPicker: boolean): Promise<boolean> => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setAuthError(
          'You are offline. Keep using Maloxie on this device and sign in with Google when back online.'
        );
        return false;
      }
      setAuthError(null);
      setSigningIn(true);
      try {
        await applyAuthPersistence(staySignedIn);
        await signInWithPopup(
          auth,
          useAccountPicker ? switchAccountProvider : googleProvider
        );
        return true;
      } catch (error: unknown) {
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code?: unknown }).code)
            : '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          // User dismissed popup intentionally; keep existing session untouched
        } else if (code === 'auth/network-request-failed') {
          setAuthError(
            'Unable to reach Google Sign-In while offline. Your local changes remain saved on this device.'
          );
        } else if (code === 'auth/popup-blocked') {
          setAuthError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
        } else {
          setAuthError(
            error instanceof Error ? error.message : 'Unable to sign in with Google right now.'
          );
        }
        return false;
      } finally {
        setSigningIn(false);
      }
    },
    [staySignedIn]
  );

  const signInWithGoogle = useCallback(
    () => runGoogleSignIn(false),
    [runGoogleSignIn]
  );

  const switchAccount = useCallback(
    () => runGoogleSignIn(true),
    [runGoogleSignIn]
  );

  const logOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (error: unknown) {
      setAuthError(error instanceof Error ? error.message : 'Failed to sign out.');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        signingIn,
        staySignedIn,
        authError,
        clearAuthError: () => setAuthError(null),
        setStaySignedIn,
        signInWithGoogle,
        switchAccount,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
