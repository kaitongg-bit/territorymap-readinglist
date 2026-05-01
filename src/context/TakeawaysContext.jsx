import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FILE_SAVE_DEBOUNCE_MS, STORAGE_KEY } from '../config.js';

const TakeawaysContext = createContext(null);

/** Same-origin URL for takeaways API (works with Vite base / GitHub Pages subpath). */
export function takeawaysApiUrl() {
  if (typeof window === 'undefined') return '/api/takeaways';
  return new URL('api/takeaways', window.location.href).toString();
}

export function TakeawaysProvider({ children }) {
  const [takeaways, setTakeaways] = useState({});
  const persistTimerRef = useRef(null);
  const pendingForFileRef = useRef(null);

  const postTakeawaysToFile = useCallback((payload) => {
    fetch(takeawaysApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      let local = {};
      try {
        local = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      } catch {
        local = {};
      }

      try {
        const r = await fetch(takeawaysApiUrl());
        if (!r.ok) throw new Error('api');
        const fromFile = await r.json();
        if (cancelled) return;

        const merged = { ...local, ...(fromFile && typeof fromFile === 'object' ? fromFile : {}) };
        setTakeaways(merged);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          /* ignore */
        }

        const fileKeys = fromFile && typeof fromFile === 'object' ? Object.keys(fromFile).length : 0;
        const localKeys = Object.keys(local).length;
        if (fileKeys === 0 && localKeys > 0) {
          postTakeawaysToFile(merged);
        }
      } catch {
        if (!cancelled) setTakeaways(local);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [postTakeawaysToFile]);

  useEffect(() => {
    return () => {
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
        persistTimerRef.current = null;
      }
      const pending = pendingForFileRef.current;
      if (pending && typeof pending === 'object') {
        postTakeawaysToFile(pending);
      }
    };
  }, [postTakeawaysToFile]);

  const persistTakeaways = useCallback((updater) => {
    setTakeaways((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }

      pendingForFileRef.current = next;
      if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
      persistTimerRef.current = setTimeout(() => {
        persistTimerRef.current = null;
        postTakeawaysToFile(next);
      }, FILE_SAVE_DEBOUNCE_MS);

      return next;
    });
  }, [postTakeawaysToFile]);

  const value = useMemo(() => ({ takeaways, persistTakeaways }), [takeaways, persistTakeaways]);

  return <TakeawaysContext.Provider value={value}>{children}</TakeawaysContext.Provider>;
}

export function useTakeaways() {
  const ctx = useContext(TakeawaysContext);
  if (!ctx) throw new Error('useTakeaways must be used within TakeawaysProvider');
  return ctx;
}
