import { Link, useSearchParams } from 'react-router-dom';
import { useMemo, useState, useEffect } from 'react';
import { Search, X, ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import {
  ingredientsCatalog,
  INGREDIENT_CATEGORIES,
  getIngredientLocalized,
  type IngredientCategory,
} from '@/lib/ingredientsLoader';
import { getFamilyLabel } from '@/lib/ingredientsSubstitutions';
import { useT } from '@/lib/i18n';

const PAGE_SIZE = 24;

export default function IngredientsPage() {
  const { t, locale } = useT();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState<'All' | IngredientCategory>('All');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, category]);

  const categoryLabels: Record<'All' | IngredientCategory, string> = {
    All: t('ingredientsPage.categories.all'),
    Proteins: t('ingredientsPage.categories.proteins'),
    Produce: t('ingredientsPage.categories.produce'),
    'Spices & Herbs': t('ingredientsPage.categories.spices'),
    'Dairy & Eggs': t('ingredientsPage.categories.dairy'),
    'Grains & Pasta': t('ingredientsPage.categories.grains'),
    'Pantry & Sauces': t('ingredientsPage.categories.pantry'),
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ingredientsCatalog.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.viName.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.viSummary.toLowerCase().includes(q) ||
        getFamilyLabel(item.family, locale).toLowerCase().includes(q)
      );
    });
  }, [query, category, locale]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  function goToPage(page: number) {
    setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Header */}
        <section style={{ marginBottom: 32 }}>
          <div className="eyebrow" style={{ color: 'var(--green)' }}>
            {t('ingredientsPage.eyebrow', { count: ingredientsCatalog.length })}
          </div>
          <h1 className="serif" style={{ margin: '8px 0 10px' }}>
            {t('ingredientsPage.title')}
          </h1>
          <p className="muted" style={{ maxWidth: 660, fontSize: 17, margin: 0 }}>
            {t('ingredientsPage.subtitle')}
          </p>
        </section>

        {/* Search Input */}
        <div style={{ position: 'relative', marginBottom: 20 }}>
          <Search
            size={20}
            style={{
              position: 'absolute',
              left: 18,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--muted)',
            }}
          />
          <input
            className="field"
            style={{
              height: 54,
              paddingLeft: 50,
              paddingRight: query ? 48 : 20,
              fontSize: 16,
              borderRadius: 'var(--radius)',
              backgroundColor: 'var(--paper)',
              boxShadow: 'var(--shadow-sm)',
            }}
            placeholder={t('ingredientsPage.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t('ingredientsPage.searchPlaceholder')}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t('common.clearAll')}
              style={{
                position: 'absolute',
                right: 16,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--muted)',
                padding: 4,
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div style={{ marginBottom: 24, overflowX: 'auto', paddingBottom: 6 }}>
          <div className="chips" style={{ flexWrap: 'nowrap' }}>
            {INGREDIENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
                style={{ whiteSpace: 'nowrap', padding: '0 18px', height: 40 }}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Count Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 24,
            paddingBottom: 14,
            borderBottom: '1px solid var(--line-light)',
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
            {t('ingredientsPage.showing', { count: filtered.length })}
          </span>
          {(query || category !== 'All') && (
            <button
              type="button"
              className="chip"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              style={{ fontSize: 13, minHeight: 32 }}
            >
              {t('common.resetAll')}
            </button>
          )}
        </div>

        {/* Ingredients-Only Grid */}
        {pageItems.length === 0 ? (
          <div
            className="panel"
            style={{
              backgroundColor: 'var(--paper)',
              textAlign: 'center',
              padding: '56px 24px',
            }}
          >
            <h3 className="serif" style={{ fontSize: 24, margin: '0 0 8px' }}>
              {t('ingredientsPage.emptyTitle')}
            </h3>
            <p className="muted" style={{ maxWidth: 440, margin: '0 auto 20px' }}>
              {t('ingredientsPage.emptyDesc')}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
            >
              {t('common.resetAll')}
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
              gap: 20,
            }}
          >
            {pageItems.map((raw) => {
              const item = getIngredientLocalized(raw, locale);
              return (
                <Link
                  key={item.slug}
                  to={`/ingredients/${item.slug}`}
                  className="recipe-card"
                  style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
                >
                  <div
                    style={{
                      position: 'relative',
                      height: 164,
                      backgroundColor: 'var(--paper-warm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 16,
                      borderBottom: '1px solid var(--line-light)',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.displayName}
                      loading="lazy"
                      style={{
                        maxHeight: '100%',
                        maxWidth: '100%',
                        objectFit: 'contain',
                        backgroundColor: 'transparent',
                      }}
                    />
                    <span
                      className="card-badge"
                      style={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        fontSize: 11,
                      }}
                    >
                      {categoryLabels[item.category]}
                    </span>
                  </div>

                  <div
                    className="recipe-body"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                      padding: 16,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        color: 'var(--green)',
                        marginBottom: 4,
                      }}
                    >
                      {getFamilyLabel(item.family, locale)}
                    </div>

                    <h3 className="serif" style={{ margin: '0 0 2px', fontSize: 19 }}>
                      {item.displayName}
                    </h3>
                    <div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>
                      {item.altName}
                    </div>

                    <p
                      style={{
                        fontSize: 13,
                        color: 'var(--muted)',
                        margin: '0 0 14px',
                        lineHeight: 1.5,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.displaySummary}
                    </p>

                    <div
                      style={{
                        marginTop: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'var(--accent)',
                      }}
                    >
                      <Sparkles size={13} />
                      <span>{t('ingredientsPage.viewSubstitutes')}</span>
                      <ArrowRight size={13} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 8,
              marginTop: 44,
              paddingTop: 24,
              borderTop: '1px solid var(--line-light)',
            }}
          >
            <button
              type="button"
              onClick={() => goToPage(safePage - 1)}
              disabled={safePage === 1}
              className="chip"
              style={{ padding: '0 14px', height: 40, opacity: safePage === 1 ? 0.45 : 1 }}
            >
              <ChevronLeft size={16} />
              <span>{t('common.previous')}</span>
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
              .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) acc.push('ellipsis');
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === 'ellipsis' ? (
                  <span key={`e-${idx}`} className="muted" style={{ padding: '0 6px' }}>
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => goToPage(item)}
                    className={`chip ${item === safePage ? 'active' : ''}`}
                    style={{ minWidth: 40, height: 40, justifyContent: 'center' }}
                  >
                    {item}
                  </button>
                ),
              )}

            <button
              type="button"
              onClick={() => goToPage(safePage + 1)}
              disabled={safePage === totalPages}
              className="chip"
              style={{
                padding: '0 14px',
                height: 40,
                opacity: safePage === totalPages ? 0.45 : 1,
              }}
            >
              <span>{t('common.next')}</span>
              <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}
