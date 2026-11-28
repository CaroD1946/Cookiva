import { Link } from 'react-router-dom';
import { Heart, Clock, Star } from 'lucide-react';
import { Recipe, getLocalizedRecipe } from '@/lib/data';
import { useEffect, useState } from 'react';
import { FAVORITES_KEY, readJson, writeJson } from '@/lib/storage';
import { useT } from '@/lib/i18n';

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { t, locale, getCategoryLabel, getCuisineLabel, getDifficultyLabel } = useT();
  const r = getLocalizedRecipe(recipe, locale);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const checkSaved = () => {
      const current = readJson<string[]>(FAVORITES_KEY, []);
      setSaved(current.includes(recipe.slug));
    };
    checkSaved();
    window.addEventListener('favorites-updated', checkSaved);
    return () => window.removeEventListener('favorites-updated', checkSaved);
  }, [recipe.slug]);

  function toggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const current = readJson<string[]>(FAVORITES_KEY, []);
    const exists = current.includes(recipe.slug);
    const next = exists
      ? current.filter((x) => x !== recipe.slug)
      : [...current, recipe.slug];
    writeJson(FAVORITES_KEY, next);
    setSaved(!exists);
  }

  return (
    <Link
      to={`/recipes/${r.slug}`}
      className="recipe-card"
      aria-label={`${t('home.viewRecipe')}: ${r.name}`}
    >
      <div className="card-media">
        <img
          className="recipe-img"
          src={r.image}
          alt={r.name}
          loading="lazy"
        />

        <div className="card-media-overlay">
          <span className="card-badge">{getCategoryLabel(r.category)}</span>
          <button
            type="button"
            className={`icon-btn heart ${saved ? 'on' : ''}`}
            onClick={toggleFavorite}
            aria-label={
              saved
                ? `${t('recipe.saved')}: ${r.name}`
                : `${t('recipe.saveRecipe')}: ${r.name}`
            }
            title={saved ? t('recipe.saved') : t('recipe.saveRecipe')}
            style={{ width: 38, height: 38, borderRadius: '50%' }}
          >
            <Heart
              size={17}
              fill={saved ? 'var(--accent)' : 'none'}
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      <div className="recipe-body">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--green)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {getCuisineLabel(r.cuisine)}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 13,
              fontWeight: 700,
              color: 'var(--ink)',
            }}
          >
            <Star size={13} fill="var(--gold)" color="var(--gold)" />
            {r.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="serif">{r.name}</h3>

        <p>{r.description}</p>

        <div className="meta">
          <span className="meta-item">
            <Clock size={14} style={{ color: 'var(--muted)' }} />
            {r.time} {t('common.min')}
          </span>
          <span className="meta-dot" />
          <span className="meta-item">{getDifficultyLabel(r.difficulty)}</span>
          {r.servings && (
            <>
              <span className="meta-dot" />
              <span className="meta-item">
                {r.servings} {t('common.servings')}
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
