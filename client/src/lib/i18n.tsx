'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { en } from './translations/en';
import { vi } from './translations/vi';

// ─── Supported Locales ────────────────────────────────────────────────────────

export type Locale = 'en' | 'vi';

export interface LocaleConfig {
  code: Locale;
  label: string;
  flag: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

export const LOCALES: Record<Locale, LocaleConfig> = {
  en: { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr', bcp47: 'en-US' },
  vi: { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳', dir: 'ltr', bcp47: 'vi-VN' },
};

export const SUPPORTED_LOCALES = Object.keys(LOCALES) as Locale[];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'cookai:locale';

// ─── Translation type (derived from the English baseline) ────────────────────

export type Translations = typeof en;

const TRANSLATIONS: Record<Locale, Translations> = { en, vi };

// ─── Locale detection ─────────────────────────────────────────────────────────

function detectLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;

  // 1. Persisted preference
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored && SUPPORTED_LOCALES.includes(stored as Locale)) {
      return stored as Locale;
    }
  } catch {
    // ignore
  }

  // 2. Browser language detection
  try {
    const nav = window.navigator;
    const browserLang = (nav.language || '').toLowerCase().split('-')[0];
    if (browserLang === 'vi') return 'vi';
    if (browserLang === 'en') return 'en';
  } catch {
    // ignore
  }

  // 3. Fallback
  return DEFAULT_LOCALE;
}

// ─── String interpolation helper ─────────────────────────────────────────────

export function interpolate(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`
  );
}

// ─── Deep key access helper ───────────────────────────────────────────────────

type PathKeys<T, Prefix extends string = ''> = T extends readonly unknown[]
  ? never
  : T extends object
  ? {
      [K in keyof T]: K extends string
        ? Prefix extends ''
          ? PathKeys<T[K], K>
          : PathKeys<T[K], `${Prefix}.${K}`>
        : never;
    }[keyof T]
  : Prefix;

export type DotPath = PathKeys<Translations> | (string & {});

function getNestedValue(obj: Record<string, unknown>, path: string): string | null {
  const parts = path.split('.');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let current: any = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return null;
    current = current[part];
  }
  return typeof current === 'string' ? current : null;
}

// ─── Context ──────────────────────────────────────────────────────────────────

export interface I18nContextValue {
  locale: Locale;
  localeConfig: LocaleConfig;
  setLocale: (locale: Locale) => void;
  /** Translate a dot-path key with optional interpolation vars */
  t: (key: DotPath, vars?: Record<string, string | number>) => string;
  /** Format a number using the current locale */
  n: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** Format a date using the current locale */
  d: (date: Date | number, options?: Intl.DateTimeFormatOptions) => string;
  /** Return localized category label (e.g. 'Main' -> 'Món chính') */
  getCategoryLabel: (category: string) => string;
  /** Return localized cuisine label (e.g. 'Vietnamese' -> 'Việt Nam') */
  getCuisineLabel: (cuisine: string) => string;
  /** Return localized difficulty label (e.g. 'Easy' -> 'Dễ') */
  getDifficultyLabel: (difficulty: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

interface I18nProviderProps {
  children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Hydrate from storage/browser after mount (avoids SSR mismatch)
  useEffect(() => {
    setLocaleState(detectLocale());
  }, []);

  const setLocale = useCallback((next: Locale) => {
    if (!SUPPORTED_LOCALES.includes(next)) return;
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
    // Dispatch so listening components can react
    window.dispatchEvent(new CustomEvent('cookai:locale-changed', { detail: next }));
  }, []);

  const translations = TRANSLATIONS[locale];
  const localeConfig = LOCALES[locale];

  const t = useCallback(
    (key: DotPath, vars?: Record<string, string | number>): string => {
      const keyStr = String(key);
      // 1. Try active locale
      let raw = getNestedValue(
        translations as unknown as Record<string, unknown>,
        keyStr
      );

      // 2. Safe fallback to default locale (English) if missing
      if (raw == null && locale !== DEFAULT_LOCALE) {
        raw = getNestedValue(
          TRANSLATIONS[DEFAULT_LOCALE] as unknown as Record<string, unknown>,
          keyStr
        );
      }

      // 3. Fallback to clean segment name if completely missing
      if (raw == null) {
        const last = keyStr.split('.').pop() || keyStr;
        raw = last.replace(/([A-Z])/g, ' $1').toLowerCase();
      }

      return interpolate(raw || keyStr, vars);
    },
    [translations, locale]
  );

  const getCategoryLabel = useCallback(
    (cat: string): string => {
      const lower = cat.toLowerCase();
      if (lower === 'all') return t('common.categories.all');
      if (lower === 'main') return t('common.categories.main');
      if (lower === 'quick') return t('common.categories.quick');
      if (lower === 'breakfast') return t('common.categories.breakfast');
      if (lower === 'drinks') return t('common.categories.drinks');
      return cat;
    },
    [t]
  );

  const getCuisineLabel = useCallback(
    (cuisine: string): string => {
      const lower = cuisine.toLowerCase();
      if (lower === 'all') return t('common.cuisines.all');
      if (lower === 'vietnamese') return t('common.cuisines.vietnamese');
      if (lower === 'korean') return t('common.cuisines.korean');
      if (lower === 'japanese') return t('common.cuisines.japanese');
      if (lower === 'chinese') return t('common.cuisines.chinese');
      if (lower === 'thai') return t('common.cuisines.thai');
      if (lower === 'indian') return t('common.cuisines.indian');
      if (lower === 'italian') return t('common.cuisines.italian');
      if (lower === 'french') return t('common.cuisines.french');
      if (lower === 'mexican') return t('common.cuisines.mexican');
      if (lower === 'mediterranean') return t('common.cuisines.mediterranean');
      if (lower === 'american') return t('common.cuisines.american');
      if (lower === 'global') return t('common.cuisines.global');
      return cuisine;
    },
    [t]
  );

  const getDifficultyLabel = useCallback(
    (diff: string): string => {
      const lower = diff.toLowerCase();
      if (lower === 'all') return t('common.difficulties.all');
      if (lower === 'easy') return t('common.difficulties.easy');
      if (lower === 'medium') return t('common.difficulties.medium');
      if (lower === 'hard') return t('common.difficulties.hard');
      return diff;
    },
    [t]
  );

  const n = useCallback(
    (value: number, options?: Intl.NumberFormatOptions): string => {
      return new Intl.NumberFormat(localeConfig.bcp47, options).format(value);
    },
    [localeConfig.bcp47]
  );

  const d = useCallback(
    (date: Date | number, options?: Intl.DateTimeFormatOptions): string => {
      return new Intl.DateTimeFormat(localeConfig.bcp47, options).format(date);
    },
    [localeConfig.bcp47]
  );

  // Sync html[lang] and html[dir] for accessibility and CSS
  useEffect(() => {
    document.documentElement.lang = localeConfig.bcp47;
    document.documentElement.dir = localeConfig.dir;
  }, [localeConfig]);

  return (
    <I18nContext.Provider
      value={{
        locale,
        localeConfig,
        setLocale,
        t,
        n,
        d,
        getCategoryLabel,
        getCuisineLabel,
        getDifficultyLabel,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}

/** Convenience alias — the most commonly imported hook */
export const useT = useI18n;
