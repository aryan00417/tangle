import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ShiverContext = createContext({
  enabled: true,
  userEnabled: true,
  reducedMotion: false,
  frame: 0,
  toggle: () => {},
  setUserEnabled: () => {}
});

const STORAGE_KEY = 'tangle.shiver.enabled';

function readInitialPreference() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'false') return false;
    if (raw === 'true') return true;
  } catch {
    // Ignore storage issues in restricted browsers
  }
  return true;
}

/**
 * Single centralized controller for Tangle's boiling-line / shiver motion.
 * Automatically honors prefers-reduced-motion and syncs [data-shiver] on <html>.
 */
export function ShiverProvider({ children }) {
  const [userEnabled, setUserEnabled] = useState(() =>
    typeof window !== 'undefined' ? readInitialPreference() : true
  );
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [frame, setFrame] = useState(0);

  // Listen to OS reduced-motion setting
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const enabled = userEnabled && !reducedMotion;

  // Sync global CSS attribute & persist user toggle
  useEffect(() => {
    document.documentElement.setAttribute('data-shiver', enabled ? 'on' : 'off');
    try {
      window.localStorage.setItem(STORAGE_KEY, String(userEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [enabled, userEnabled]);

  // Shared 6fps stepped boil clock for SVG/canvas elements (sparklines, threads, pixel boil)
  useEffect(() => {
    if (!enabled) {
      setFrame(0);
      return undefined;
    }
    const id = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % 3);
    }, 165); // ~6 fps
    return () => window.clearInterval(id);
  }, [enabled]);

  const value = useMemo(
    () => ({
      enabled,
      userEnabled,
      reducedMotion,
      frame,
      toggle: () => setUserEnabled((prev) => !prev),
      setUserEnabled
    }),
    [enabled, userEnabled, reducedMotion, frame]
  );

  return <ShiverContext.Provider value={value}>{children}</ShiverContext.Provider>;
}

export function useShiver() {
  return useContext(ShiverContext);
}

/**
 * Deterministic style helper to stagger line-boil phase across sibling elements.
 */
export function getShiverStyle(seed = 'el', tilt = 0) {
  let sum = 0;
  const s = String(seed);
  for (let i = 0; i < s.length; i += 1) sum += s.charCodeAt(i);
  const delay = -((sum % 7) * 0.085);
  return {
    '--tilt': `${tilt}deg`,
    '--shiver-delay': `${delay.toFixed(3)}s`
  };
}
