export const FAVORITES_KEY = 'cookai:favorites';
export const SHOPPING_KEY = 'cookai:shopping';
export const PREFERENCES_KEY = 'cookai:preferences';
export const AI_RECIPES_KEY = 'cookai:ai_recipes';

export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) ?? fallback) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    if (key === FAVORITES_KEY) {
      window.dispatchEvent(new CustomEvent('favorites-updated', { detail: value }));
    }
    if (key === SHOPPING_KEY) {
      window.dispatchEvent(new CustomEvent('shopping-updated', { detail: value }));
    }
  } catch (e) {
    console.error('Storage write error:', e);
  }
}
