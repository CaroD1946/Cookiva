import { useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { Search, Plus, X, ChefHat } from 'lucide-react';
import { useT } from '@/lib/i18n';

export function IngredientSearch() {
  const { t, locale } = useT();
  const [text, setText] = useState('');
  const [items, setItems] = useState<string[]>(
    locale === 'vi' ? ['Trứng', 'Thịt gà', 'Cà chua'] : ['Eggs', 'Chicken', 'Tomato']
  );
  const navigate = useNavigate();

  const commonSuggestions = useMemo(() => {
    return [
      t('ingredient.suggestions.eggs'),
      t('ingredient.suggestions.chicken'),
      t('ingredient.suggestions.tomato'),
      t('ingredient.suggestions.garlic'),
      t('ingredient.suggestions.onion'),
      t('ingredient.suggestions.rice'),
      t('ingredient.suggestions.soySauce'),
      t('ingredient.suggestions.lemon'),
      t('ingredient.suggestions.pork'),
      t('ingredient.suggestions.cheese'),
    ];
  }, [t]);

  function addIngredient(val?: string) {
    const raw = (val ?? text).trim();
    if (!raw) return;
    // support comma separated paste
    const parts = raw
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const updated = [...items];
    for (const p of parts) {
      if (!updated.some((x) => x.toLowerCase() === p.toLowerCase())) {
        updated.push(p);
      }
    }
    setItems(updated);
    if (!val) setText('');
  }

  function removeIngredient(ingredient: string) {
    setItems(items.filter((i) => i.toLowerCase() !== ingredient.toLowerCase()));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addIngredient();
    }
  }

  function submitSearch() {
    if (!items.length && !text.trim()) {
      navigate('/recipes');
      return;
    }
    let currentItems = [...items];
    if (
      text.trim() &&
      !currentItems.some((x) => x.toLowerCase() === text.trim().toLowerCase())
    ) {
      currentItems.push(text.trim());
    }
    const query = currentItems.join(',');
    navigate(`/recipes?ingredients=${encodeURIComponent(query)}`);
  }

  const stagedLabel =
    items.length === 1
      ? t('ingredient.stagedCount_one', { count: items.length })
      : t('ingredient.stagedCount_other', { count: items.length });

  return (
    <div className="ingredient-card">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div className="eyebrow">{t('ingredient.eyebrow')}</div>
          <h2 className="serif" style={{ margin: '6px 0 8px' }}>
            {t('ingredient.whatsInKitchen')}
          </h2>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>
            {t('ingredient.subtitle')}
          </p>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            backgroundColor: 'var(--paper-warm)',
            borderRadius: 'var(--radius-full)',
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--muted)',
          }}
        >
          <ChefHat size={15} style={{ color: 'var(--accent)' }} />
          <span>{stagedLabel}</span>
        </div>
      </div>

      {/* Input bar */}
      <div className="ingredient-input-row">
        <div style={{ position: 'relative', flex: 1 }}>
          <input
            className="field"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('ingredient.placeholder')}
            aria-label={t('ingredient.placeholder')}
          />
        </div>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => addIngredient()}
          style={{ gap: 6 }}
        >
          <Plus size={18} />
          <span>{t('ingredient.add')}</span>
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={submitSearch}
          style={{ gap: 8 }}
        >
          <Search size={17} />
          <span>{t('ingredient.findRecipes')}</span>
        </button>
      </div>

      {/* Active pantry chips */}
      {items.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div className="chips">
            {items.map((item) => (
              <span
                key={item}
                className="chip"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-hover)',
                  fontWeight: 600,
                }}
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => removeIngredient(item)}
                  aria-label={t('ingredient.removeIngredient', { name: item })}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'inherit',
                    opacity: 0.7,
                    padding: 0,
                    margin: 0,
                  }}
                >
                  <X size={14} />
                </button>
              </span>
            ))}
            {items.length > 1 && (
              <button
                type="button"
                className="chip"
                onClick={() => setItems([])}
                style={{
                  backgroundColor: 'transparent',
                  borderColor: 'transparent',
                  color: 'var(--muted)',
                  fontSize: 13,
                }}
              >
                {t('ingredient.clearAll')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick suggestions */}
      <div className="suggestion-chips">
        <span className="suggestion-label">{t('ingredient.quickAdd')}</span>
        {commonSuggestions
          .filter((s) => !items.some((i) => i.toLowerCase() === s.toLowerCase()))
          .map((item) => (
            <button
              key={item}
              type="button"
              className="chip"
              onClick={() => addIngredient(item)}
              style={{
                padding: '4px 12px',
                minHeight: 30,
                fontSize: 13,
                backgroundColor: 'var(--paper-soft)',
                borderColor: 'var(--line)',
              }}
            >
              <Plus size={12} style={{ color: 'var(--accent)' }} />
              <span>{item}</span>
            </button>
          ))}
      </div>
    </div>
  );
}
