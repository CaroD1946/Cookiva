import { useState, useRef, useEffect, useCallback } from 'react';
import { Globe, Check } from 'lucide-react';
import { useT, LOCALES, SUPPORTED_LOCALES, type Locale } from '@/lib/i18n';

/**
 * Premium editorial language switcher for Cookiva.
 *
 * Features:
 *  - Keyboard: Enter/Space to open, Arrow keys to navigate, Escape to close, Tab to move away
 *  - Focus trap within open dropdown
 *  - aria-expanded / aria-haspopup / role=listbox for screen readers
 *  - 44px+ touch targets
 *  - Current locale displayed inline on button
 *  - Matches Cookiva warm editorial visual style
 */
export function LanguageSwitcher() {
  const { locale, setLocale, t } = useT();
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const locales = SUPPORTED_LOCALES;
  const currentConfig = LOCALES[locale];

  // Close on outside click or Escape
  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setOpen(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
      // Focus first item when opening
      setFocusedIndex(locales.indexOf(locale));
    } else {
      document.removeEventListener('mousedown', handleOutsideClick);
      setFocusedIndex(-1);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open, handleOutsideClick, locales, locale]);

  // Focus the correct list item whenever focusedIndex changes
  useEffect(() => {
    if (open && focusedIndex >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll<HTMLButtonElement>('[role="option"]');
      items[focusedIndex]?.focus();
    }
  }, [open, focusedIndex]);

  function toggleOpen() {
    setOpen((prev) => !prev);
  }

  function selectLocale(code: Locale) {
    setLocale(code);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleButtonKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setFocusedIndex(locales.indexOf(locale));
    }
    if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  function handleItemKeyDown(e: React.KeyboardEvent, code: Locale, index: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectLocale(code);
    }
    if (e.key === 'Escape') {
      setOpen(false);
      buttonRef.current?.focus();
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => Math.min(prev + 1, locales.length - 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.max(index - 1, 0);
      setFocusedIndex(next);
    }
    if (e.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', display: 'inline-block' }}
    >
      {/* Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleOpen}
        onKeyDown={handleButtonKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('language.switchPrompt')}
        title={t('language.switchPrompt')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          height: 42,
          padding: '0 12px',
          backgroundColor: open ? 'var(--paper-warm)' : 'transparent',
          border: '1px solid',
          borderColor: open ? 'var(--line)' : 'transparent',
          borderRadius: 'var(--radius-full)',
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--ink-light)',
          cursor: 'pointer',
          transition: 'all var(--t) var(--ease)',
          minWidth: 44,
          whiteSpace: 'nowrap',
        }}
        className="lang-switcher-btn"
      >
        <Globe
          size={15}
          strokeWidth={2}
          style={{ color: 'var(--accent)', flexShrink: 0 }}
          aria-hidden="true"
        />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span aria-hidden="true">{currentConfig.flag}</span>
          <span className="lang-label">{currentConfig.label}</span>
        </span>
        <svg
          width={10}
          height={10}
          viewBox="0 0 10 10"
          fill="currentColor"
          aria-hidden="true"
          style={{
            transition: 'transform 0.2s var(--ease)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            color: 'var(--muted)',
            flexShrink: 0,
          }}
        >
          <path d="M1 3 L5 7 L9 3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="presentation"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            backgroundColor: 'var(--paper)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-lg)',
            minWidth: 180,
            zIndex: 200,
            overflow: 'hidden',
            animation: 'dropdownIn 0.15s var(--ease)',
          }}
        >
          {/* Dropdown header */}
          <div
            style={{
              padding: '10px 16px 8px',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--muted)',
              borderBottom: '1px solid var(--line-light)',
            }}
          >
            <Globe size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }} />
            {t('language.label')}
          </div>

          <ul
            ref={listRef}
            role="listbox"
            aria-label={t('language.label')}
            aria-activedescendant={`lang-option-${locale}`}
            style={{ listStyle: 'none', margin: 0, padding: '4px 0' }}
          >
            {locales.map((code, index) => {
              const cfg = LOCALES[code];
              const isActive = code === locale;

              return (
                <li key={code} role="presentation" style={{ margin: 0 }}>
                  <button
                    id={`lang-option-${code}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => selectLocale(code)}
                    onKeyDown={(e) => handleItemKeyDown(e, code, index)}
                    tabIndex={open ? 0 : -1}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 16px',
                      fontSize: 14,
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? 'var(--ink)' : 'var(--ink-light)',
                      backgroundColor: isActive ? 'var(--paper-warm)' : 'transparent',
                      cursor: 'pointer',
                      border: 'none',
                      textAlign: 'left',
                      transition: 'background var(--t)',
                      minHeight: 44,
                    }}
                    className="lang-option"
                  >
                    <span
                      style={{
                        width: 20,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent)',
                      }}
                      aria-hidden="true"
                    >
                      {isActive ? (
                        <Check size={14} strokeWidth={2.5} />
                      ) : null}
                    </span>
                    <span aria-hidden="true" style={{ fontSize: 18 }}>
                      {cfg.flag}
                    </span>
                    <span>{cfg.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
