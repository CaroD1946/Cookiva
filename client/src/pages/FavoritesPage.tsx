import { Link } from 'react-router-dom';
import { useEffect, useState, useMemo } from 'react';
import { Heart, ChefHat, BookOpen } from 'lucide-react';
import { recipes } from '@/lib/data';
import { FAVORITES_KEY, readJson } from '@/lib/storage';
import { RecipeGrid } from '@/components/RecipeGrid';
import { useT } from '@/lib/i18n';

export default function Favorites() {
  const { t, getCategoryLabel } = useT();
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    const load = () => {
      setFavoriteSlugs(readJson<string[]>(FAVORITES_KEY, []));
    };
    load();
    window.addEventListener('favorites-updated', load);
    window.addEventListener('storage', load);
    return () => {
      window.removeEventListener('favorites-updated', load);
      window.removeEventListener('storage', load);
    };
  }, []);

  const savedRecipes = useMemo(() => {
    return recipes.filter((r) => favoriteSlugs.includes(r.slug));
  }, [favoriteSlugs]);

  // Categories available in saved recipes
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    savedRecipes.forEach((r) => set.add(r.category));
    return ['All', ...Array.from(set)];
  }, [savedRecipes]);

  const displayedRecipes = useMemo(() => {
    if (selectedCategory === 'All') return savedRecipes;
    return savedRecipes.filter((r) => r.category === selectedCategory);
  }, [savedRecipes, selectedCategory]);

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Editorial Header */}
        <section style={{ marginBottom: 36 }}>
          <div className="eyebrow" style={{ color: 'var(--accent)' }}>
            <Heart size={14} fill="var(--accent)" />
            <span>{t('favorites.pageEyebrow')}</span>
          </div>

          <h1 className="serif" style={{ margin: '8px 0 10px' }}>
            {t('favorites.pageTitle')}
          </h1>

          <p className="muted" style={{ maxWidth: 640, fontSize: 17, margin: 0 }}>
            {t('favorites.pageSubtitle')}
          </p>
        </section>

        {savedRecipes.length > 0 ? (
          <div>
            {/* Filter toolbar */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 28,
                paddingBottom: 16,
                borderBottom: '1px solid var(--line-light)',
              }}
            >
              <div className="chips">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {getCategoryLabel(cat)}
                  </button>
                ))}
              </div>

              <span className="muted" style={{ fontSize: 14 }}>
                {displayedRecipes.length === 1
                  ? t('favorites.savedDishes_one', { count: displayedRecipes.length })
                  : t('favorites.savedDishes_other', { count: displayedRecipes.length })}
              </span>
            </div>

            {/* Recipe Grid */}
            <RecipeGrid items={displayedRecipes} />
          </div>
        ) : (
          <div className="empty" style={{ backgroundColor: 'var(--paper)', padding: '80px 24px' }}>
            <div
              className="empty-icon"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                width: 72,
                height: 72,
              }}
            >
              <Heart size={36} strokeWidth={1.8} />
            </div>

            <div className="eyebrow">{t('favorites.emptyEyebrow')}</div>

            <h3 className="serif" style={{ fontSize: 30, margin: '8px 0 12px' }}>
              {t('favorites.emptyTitle')}
            </h3>

            <p
              className="muted"
              style={{ maxWidth: 460, margin: '0 auto 28px', fontSize: 16, lineHeight: 1.6 }}
            >
              {t('favorites.emptyDesc')}
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link className="btn btn-primary" to="/recipes" style={{ gap: 8 }}>
                <BookOpen size={16} />
                <span>{t('favorites.browseRecipes')}</span>
              </Link>
              <Link className="btn btn-ghost" to="/ai-chef" style={{ gap: 8 }}>
                <ChefHat size={16} />
                <span>{t('favorites.askAI')}</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
