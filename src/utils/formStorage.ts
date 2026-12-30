import { useEffect, useRef, useState } from 'react';

export type FormStateSanitizer<T extends Record<string, unknown>> = (
  raw: Record<string, unknown>,
  defaults: T
) => T;

/**
 * Build a collision-free, versioned localStorage key scoped to an individual tool.
 * Example: buildStorageKey('master-starter', 1) => "printready:master-starter:v1"
 */
export function buildStorageKey(toolSlug: string, version = 1): string {
  const normalizedSlug = toolSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `printready:${normalizedSlug || 'tool'}:v${version}`;
}

/**
 * Synchronously read and validate persisted form state from localStorage.
 * Fails silently to defaults when storage is unavailable, blocked, or corrupted.
 */
export function loadPersistedState<T extends Record<string, unknown>>(
  storageKey: string,
  defaults: T,
  sanitize: FormStateSanitizer<T>
): T {
  if (typeof window === 'undefined') {
    return { ...defaults };
  }

  try {
    const serialized = window.localStorage.getItem(storageKey);
    if (!serialized) {
      return { ...defaults };
    }
    const parsed: unknown = JSON.parse(serialized);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...defaults };
    }
    return sanitize(parsed as Record<string, unknown>, defaults);
  } catch {
    return { ...defaults };
  }
}

/**
 * Safely write form state to localStorage, ignoring quota or sandbox security errors.
 */
export function savePersistedState<T extends Record<string, unknown>>(
  storageKey: string,
  state: T
): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage errors (e.g., sandboxed iframe, private browsing, or quota limits)
  }
}

/**
 * React hook for zero-flicker synchronous hydration from localStorage
 * with debounced auto-save and lifecycle flush on tab hide / page unload.
 */
export function usePersistedFormState<T extends Record<string, unknown>>(
  storageKey: string,
  defaults: T,
  sanitize: FormStateSanitizer<T>,
  debounceMs = 250
) {
  const [state, setState] = useState<T>(() =>
    loadPersistedState(storageKey, defaults, sanitize)
  );

  const hasMountedRef = useRef(false);
  const latestStateRef = useRef<T>(state);
  const timerRef = useRef<number | null>(null);
  const isDirtyRef = useRef(false);

  latestStateRef.current = state;

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    isDirtyRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      savePersistedState(storageKey, latestStateRef.current);
      isDirtyRef.current = false;
      timerRef.current = null;
    }, debounceMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [storageKey, state, debounceMs]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const flushPendingSave = () => {
      if (!isDirtyRef.current) {
        return;
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      savePersistedState(storageKey, latestStateRef.current);
      isDirtyRef.current = false;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSave();
      }
    };

    window.addEventListener('pagehide', flushPendingSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      flushPendingSave();
      window.removeEventListener('pagehide', flushPendingSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [storageKey]);

  return [state, setState] as const;
}
