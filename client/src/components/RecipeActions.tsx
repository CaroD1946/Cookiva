import { Heart, Check, ShoppingBag, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FAVORITES_KEY, SHOPPING_KEY, readJson, writeJson } from '@/lib/storage';
import { Recipe } from '@/lib/data';
import { useT } from '@/lib/i18n';

export function SaveRecipeButton({ slug }: { slug: string }) {
  const { t } = useT();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const check = () => {
      const a = readJson<string[]>(FAVORITES_KEY, []);
      setSaved(a.includes(slug));
    };
    check();
    window.addEventListener('favorites-updated', check);
    return () => window.removeEventListener('favorites-updated', check);
  }, [slug]);

  function toggle() {
    const current = readJson<string[]>(FAVORITES_KEY, []);
    const exists = current.includes(slug);
    const next = exists ? current.filter((x) => x !== slug) : [...current, slug];
    writeJson(FAVORITES_KEY, next);
    setSaved(!exists);
  }

  return (
    <button
      type="button"
      className={`btn ${saved ? 'btn-soft' : 'btn-ghost'}`}
      onClick={toggle}
      aria-label={
        saved
          ? t('recipe.saved')
          : t('recipe.saveRecipe')
      }
      style={{ minWidth: 120 }}
    >
      <Heart
        size={17}
        fill={saved ? 'var(--accent)' : 'none'}
        strokeWidth={2}
        style={{ color: saved ? 'var(--accent)' : 'inherit' }}
      />
      <span>{saved ? t('recipe.saved') : t('recipe.saveRecipe')}</span>
    </button>
  );
}

export function AddToShoppingButton({ recipe }: { recipe: Recipe }) {
  const { t } = useT();
  const [added, setAdded] = useState(false);

  function addIngredients() {
    type ShoppingItem = { id: string; name: string; group: string; done: boolean };
    const current = readJson<ShoppingItem[]>(SHOPPING_KEY, []);
    const newItems: ShoppingItem[] = recipe.ingredients.map((ing) => ({
      id: crypto.randomUUID(),
      name: `${ing.amount} ${ing.unit} ${ing.name}`,
      group: recipe.name,
      done: false,
    }));

    writeJson(SHOPPING_KEY, [...current, ...newItems]);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={addIngredients}
      title={t('recipe.addToShoppingList')}
      style={{ minWidth: 130 }}
    >
      {added ? (
        <>
          <Check size={16} style={{ color: 'var(--green)' }} />
          <span style={{ color: 'var(--green)' }}>{t('recipe.addedToShoppingList')}</span>
        </>
      ) : (
        <>
          <ShoppingBag size={16} />
          <span>{t('recipe.addToShoppingList')}</span>
        </>
      )}
    </button>
  );
}

export function ShareRecipeButton({ title }: { title: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);

  function share() {
    if (typeof navigator !== 'undefined') {
      if (navigator.share) {
        navigator.share({ title, url: window.location.href }).catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  }

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={share}
      aria-label={t('recipe.share')}
      title={copied ? t('recipe.copied') : t('recipe.share')}
    >
      {copied ? (
        <Check size={17} style={{ color: 'var(--green)' }} />
      ) : (
        <Share2 size={17} />
      )}
    </button>
  );
}
