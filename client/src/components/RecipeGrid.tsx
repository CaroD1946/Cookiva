import { Link } from 'react-router-dom';
import { RecipeCard } from './RecipeCard';
import { Recipe } from '@/lib/data';
import { SearchX, ChefHat } from 'lucide-react';
import { useT } from '@/lib/i18n';

interface RecipeGridProps {
  items: Recipe[];
  emptyTitle?: string;
  emptyDescription?: string;
  onReset?: () => void;
}

export function RecipeGrid({
  items,
  emptyTitle,
  emptyDescription,
  onReset,
}: RecipeGridProps) {
  const { t } = useT();

  const title = emptyTitle ?? t('empty.noMatchTitle');
  const desc = emptyDescription ?? t('empty.noMatchDesc');

  if (!items.length) {
    return (
      <div className="empty" role="region" aria-label={title}>
        <div className="empty-icon">
          <SearchX size={30} />
        </div>
        <div className="eyebrow">{t('empty.pantryCheck')}</div>
        <h3 className="serif" style={{ fontSize: 26, margin: '6px 0 8px' }}>
          {title}
        </h3>
        <p className="muted" style={{ maxWidth: 480, margin: '0 auto 20px', lineHeight: 1.6 }}>
          {desc}
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          {onReset ? (
            <button type="button" className="btn btn-ghost" onClick={onReset}>
              {t('common.resetFilters')}
            </button>
          ) : (
            <Link to="/recipes" className="btn btn-ghost">
              {t('empty.browseAll')}
            </Link>
          )}
          <Link to="/ai-chef" className="btn btn-primary">
            <ChefHat size={16} /> {t('empty.consultAI')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid-recipes" role="list">
      {items.map((recipe) => (
        <RecipeCard key={recipe.slug} recipe={recipe} />
      ))}
    </div>
  );
}
