import { useState } from 'react';
import { Minus, Plus, Check, ShoppingBag } from 'lucide-react';
import { Ingredient } from '@/lib/data';
import { SHOPPING_KEY, readJson, writeJson } from '@/lib/storage';
import { useT } from '@/lib/i18n';

export function ScaledIngredients({
  ingredients,
  base,
  recipeName,
}: {
  ingredients: Ingredient[];
  base: number;
  recipeName?: string;
}) {
  const { t } = useT();
  const [servings, setServings] = useState(base);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [addedPrompt, setAddedPrompt] = useState(false);

  function toggleCheck(name: string) {
    setCheckedItems((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  }

  function formatAmount(amount: number): string {
    const scaled = (amount * servings) / base;
    if (Math.abs(scaled - Math.round(scaled)) < 0.05) {
      return String(Math.round(scaled));
    }
    return Number(scaled.toFixed(1)).toString();
  }

  function addCheckedToShoppingList() {
    type ShoppingItem = { id: string; name: string; group: string; done: boolean };
    const current = readJson<ShoppingItem[]>(SHOPPING_KEY, []);

    // Add unchecked items (items the user doesn't have)
    const needed = ingredients.filter((ing) => !checkedItems[ing.name]);
    const itemsToAdd: ShoppingItem[] = (needed.length ? needed : ingredients).map((ing) => ({
      id: crypto.randomUUID(),
      name: `${formatAmount(ing.amount)} ${ing.unit} ${ing.name}`,
      group: recipeName || t('recipe.ingredients'),
      done: false,
    }));

    writeJson(SHOPPING_KEY, [...current, ...itemsToAdd]);
    setAddedPrompt(true);
    setTimeout(() => setAddedPrompt(false), 2400);
  }

  const servingsLabel =
    servings === 1
      ? t('recipe.servingsScaled', { count: servings })
      : t('recipe.servingsScaledPlural', { count: servings });

  return (
    <div>
      {/* Header & Serving Selector */}
      <div className="split" style={{ alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h2 className="serif" style={{ fontSize: 28, margin: 0 }}>
            {t('recipe.ingredients')}
          </h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>
            {servingsLabel}
          </p>
        </div>

        {/* Tactile Serving Selector */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            backgroundColor: 'var(--paper-warm)',
            padding: '4px 8px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--line)',
          }}
          role="group"
          aria-label={t('recipe.servingsLabel')}
        >
          <button
            type="button"
            className="icon-btn"
            onClick={() => setServings(Math.max(1, servings - 1))}
            disabled={servings <= 1}
            aria-label={t('common.previous')}
            style={{ width: 36, height: 36, borderRadius: '50%' }}
          >
            <Minus size={15} />
          </button>

          <span
            style={{
              fontFamily: 'var(--display)',
              fontSize: 20,
              minWidth: 24,
              textAlign: 'center',
              fontWeight: 600,
            }}
          >
            {servings}
          </span>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setServings(Math.min(16, servings + 1))}
            disabled={servings >= 16}
            aria-label={t('common.next')}
            style={{ width: 36, height: 36, borderRadius: '50%' }}
          >
            <Plus size={15} />
          </button>
        </div>
      </div>

      {/* Ingredient checklist */}
      <ul className="ingredient-list" style={{ marginTop: 8 }}>
        {ingredients.map((ing) => {
          const isChecked = !!checkedItems[ing.name];
          return (
            <li
              key={ing.name}
              className="ingredient-item"
              onClick={() => toggleCheck(ing.name)}
              style={{
                cursor: 'pointer',
                userSelect: 'none',
                opacity: isChecked ? 0.55 : 1,
                transition: 'opacity var(--t)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 6,
                    border: '1.5px solid var(--line)',
                    backgroundColor: isChecked ? 'var(--green)' : 'var(--paper)',
                    borderColor: isChecked ? 'var(--green)' : 'var(--line)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    transition: 'all var(--t) var(--ease)',
                  }}
                  aria-hidden="true"
                >
                  {isChecked && <Check size={14} strokeWidth={2.5} />}
                </div>

                <span
                  style={{
                    textDecoration: isChecked ? 'line-through' : 'none',
                    fontWeight: 500,
                    color: 'var(--ink)',
                  }}
                >
                  {ing.name}
                </span>
              </div>

              <span
                style={{
                  fontWeight: 600,
                  color: isChecked ? 'var(--muted)' : 'var(--accent)',
                  fontVariantNumeric: 'tabular-nums',
                  backgroundColor: 'var(--paper-warm)',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: 13,
                }}
              >
                {formatAmount(ing.amount)} {ing.unit}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Action footer */}
      <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--line-light)' }}>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={addCheckedToShoppingList}
          style={{ width: '100%', fontSize: 14 }}
        >
          {addedPrompt ? (
            <>
              <Check size={16} style={{ color: 'var(--green)' }} />
              <span style={{ color: 'var(--green)' }}>{t('recipe.sentToList')}</span>
            </>
          ) : (
            <>
              <ShoppingBag size={16} />
              <span>{t('recipe.sendToList')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
