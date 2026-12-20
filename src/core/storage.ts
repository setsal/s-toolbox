export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_KEY = 'toolbox:theme';

export function loadThemePreference(): ThemePreference {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

export function saveThemePreference(pref: ThemePreference): void {
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {
    // ignore storage errors
  }
}

export function applyThemePreference(pref: ThemePreference): void {
  const root = document.documentElement;
  if (pref === 'system') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', pref);
  }
}

export function loadLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

const FAVORITES_KEY = 'toolbox:favorites';

export function loadFavorites(validIds?: readonly string[]): string[] {
  const raw = loadLocalJson<unknown>(FAVORITES_KEY, []);
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string' || seen.has(item)) continue;
    if (validIds && !validIds.includes(item)) continue;
    seen.add(item);
    result.push(item);
  }
  return result;
}

export function saveFavorites(ids: readonly string[]): void {
  saveLocalJson(FAVORITES_KEY, ids);
}
