// Safe localStorage wrapper for prototype persistence.
// Can be swapped out without touching any UI component.

const PREFIX = 'tangle.';

export function readStore(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  try {
    window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStore(key) {
  try {
    window.localStorage.removeItem(`${PREFIX}${key}`);
    return true;
  } catch {
    return false;
  }
}
