import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Suspense, useMemo, useState, useEffect } from 'react';
import { recipes, categories, cuisines, difficulties } from '@/lib/data';
import { RecipeGrid } from '@/components/RecipeGrid';
import { CustomSelect } from '@/components/CustomSelect';
import { Search, X, RotateCcw, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useT } from '@/lib/i18n';

const PAGE_SIZE = 12;

export default function Recipes() {
  const { t } = useT();
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: '60px 0' }}>
          <div className="eyebrow">{t('recipes.pageEyebrow')}</div>
          <h1 className="serif">{t('recipes.pageTitle')}</h1>
        </div>
      }
    >
      <RecipesContent />
    </Suspense>
  );
}

function RecipesContent() {
  const { t, locale, getCategoryLabel, getCuisineLabel, getDifficultyLabel } = useT();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Query parameters
  const initialIngredients = searchParams.get('ingredients') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const initialCuisine = searchParams.get('cuisine') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [query, setQuery] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [cuisine, setCuisine] = useState(initialCuisine);
  const [difficulty, setDifficulty] = useState('All');
  const [timeLimit, setTimeLimit] = useState('All');
  const [dietaryTag, setDietaryTag] = useState('All');
  const [ingredientsParam, setIngredientsParam] = useState(initialIngredients);
  const [currentPage, setCurrentPage] = useState(1);

  // Sync when URL params change
  useEffect(() => {
    if (searchParams.get('category')) {
      setCategory(searchParams.get('category') || 'All');
    }
    if (searchParams.get('cuisine')) {
      setCuisine(searchParams.get('cuisine') || 'All');
    }
    if (searchParams.get('ingredients') !== null) {
      setIngredientsParam(searchParams.get('ingredients') || '');
    }
    if (searchParams.get('search') !== null) {
      setQuery(searchParams.get('search') || '');
    }
  }, [searchParams]);

  // Ingredient list from param
  const activeIngredients = useMemo(() => {
    return ingredientsParam
      .toLowerCase()
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
  }, [ingredientsParam]);

  // Filtered recipes
  const filteredRecipes = useMemo(() => {
    const q = query.toLowerCase().trim();

    return recipes.filter((r) => {
      // 1. Text Query (name, description, cuisine, ingredients)
      if (q) {
        const matchName =
          r.name.toLowerCase().includes(q) || (r.vi?.name?.toLowerCase().includes(q) ?? false);
        const matchDesc =
          r.description.toLowerCase().includes(q) ||
          (r.vi?.description?.toLowerCase().includes(q) ?? false);
        const matchCuisine = r.cuisine.toLowerCase().includes(q);
        const matchIngredient =
          r.ingredients.some((ing) => ing.name.toLowerCase().includes(q)) ||
          (r.vi?.ingredients?.some((ing) => ing.name.toLowerCase().includes(q)) ?? false);
        if (!matchName && !matchDesc && !matchCuisine && !matchIngredient) {
          return false;
        }
      }

      // 2. Category
      if (category !== 'All' && r.category !== category) {
        return false;
      }

      // 3. Cuisine
      if (cuisine !== 'All' && r.cuisine !== cuisine) {
        return false;
      }

      // 4. Difficulty
      if (difficulty !== 'All' && r.difficulty !== difficulty) {
        return false;
      }

      // 5. Cooking Time
      if (timeLimit !== 'All') {
        const max = Number(timeLimit);
        if (r.time > max) return false;
      }

      // 6. Dietary Tag
      if (dietaryTag !== 'All') {
        const tagLower = dietaryTag.toLowerCase();
        if (!r.tags.some((tg) => tg.toLowerCase() === tagLower)) {
          return false;
        }
      }

      // 7. Pantry Ingredients
      if (activeIngredients.length > 0) {
        const hasMatch = activeIngredients.some((ing) =>
          r.ingredients.some((i) => i.name.toLowerCase().includes(ing)) ||
          (r.vi?.ingredients?.some((i) => i.name.toLowerCase().includes(ing)) ?? false)
        );
        if (!hasMatch) return false;
      }

      return true;
    });
  }, [query, category, cuisine, difficulty, timeLimit, dietaryTag, activeIngredients]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [query, category, cuisine, difficulty, timeLimit, dietaryTag, ingredientsParam]);

  const totalPages = Math.max(1, Math.ceil(filteredRecipes.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRecipes = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRecipes.slice(start, start + PAGE_SIZE);
  }, [filteredRecipes, safePage]);

  function goToPage(page: number) {
    const next = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetAllFilters() {
    setQuery('');
    setCategory('All');
    setCuisine('All');
    setDifficulty('All');
    setTimeLimit('All');
    setDietaryTag('All');
    setIngredientsParam('');
    setCurrentPage(1);
    navigate('/recipes');
  }

  const hasActiveFilters =
    query.trim() !== '' ||
    category !== 'All' ||
    cuisine !== 'All' ||
    difficulty !== 'All' ||
    timeLimit !== 'All' ||
    dietaryTag !== 'All' ||
    activeIngredients.length > 0;

  const labelStyle = {
    display: 'block' as const,
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    color: 'var(--muted)',
    marginBottom: 6,
  };

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Editorial Page Header */}
        <section style={{ marginBottom: 36 }}>
          <div className="eyebrow">{t('recipes.pageEyebrow')}</div>
          <h1 className="serif" style={{ margin: '8px 0 10px' }}>
            {t('recipes.pageTitle')}
          </h1>
          <p className="muted" style={{ maxWidth: 640, fontSize: 17, margin: 0 }}>
            {t('recipes.pageSubtitle')}
          </p>
        </section>

        {/* Mobile Search Bar (Desktop uses the wide Navbar search bar) */}
        <div className="mobile-only-search" style={{ position: 'relative', marginBottom: 20 }}>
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
              height: 56,
              paddingLeft: 52,
              paddingRight: query ? 50 : 20,
              fontSize: 16,
              borderRadius: 'var(--radius)',
              backgroundColor: 'var(--paper)',
              boxShadow: 'var(--shadow-sm)',
            }}
            placeholder={t('recipes.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t('nav.searchRecipes')}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t('recipes.clearSearch')}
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

        {/* Category Pills Navigation */}
        <div style={{ marginBottom: 20, overflowX: 'auto', paddingBottom: 6 }}>
          <div className="chips" style={{ flexWrap: 'nowrap' }}>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`chip ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
                style={{ whiteSpace: 'nowrap', padding: '0 18px', height: 40 }}
              >
                {getCategoryLabel(c)}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Filter Controls */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 12,
            backgroundColor: 'var(--paper)',
            padding: 16,
            borderRadius: 'var(--radius)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: 24,
          }}
        >
          {/* Cuisine */}
          <div>
            <label style={labelStyle}>{t('recipes.filterCuisine')}</label>
            <CustomSelect
              value={cuisine}
              onChange={setCuisine}
              height={42}
              fontSize={14}
              ariaLabel={t('recipes.filterCuisine')}
              options={cuisines.map((c) => ({ value: c, label: getCuisineLabel(c) }))}
            />
          </div>

          {/* Difficulty */}
          <div>
            <label style={labelStyle}>{t('recipes.filterDifficulty')}</label>
            <CustomSelect
              value={difficulty}
              onChange={setDifficulty}
              height={42}
              fontSize={14}
              ariaLabel={t('recipes.filterDifficulty')}
              options={difficulties.map((d) => ({ value: d, label: getDifficultyLabel(d) }))}
            />
          </div>

          {/* Time */}
          <div>
            <label style={labelStyle}>{t('recipes.filterTime')}</label>
            <CustomSelect
              value={timeLimit}
              onChange={setTimeLimit}
              height={42}
              fontSize={14}
              ariaLabel={t('recipes.filterTime')}
              options={[
                { value: 'All', label: t('recipes.timeAny') },
                { value: '15', label: t('recipes.timeUnder15') },
                { value: '30', label: t('recipes.timeUnder30') },
                { value: '60', label: t('recipes.timeUnder60') },
              ]}
            />
          </div>

          {/* Dietary */}
          <div>
            <label style={labelStyle}>{t('recipes.filterDiet')}</label>
            <CustomSelect
              value={dietaryTag}
              onChange={setDietaryTag}
              height={42}
              fontSize={14}
              ariaLabel={t('recipes.filterDiet')}
              options={[
                { value: 'All', label: t('recipes.dietAll') },
                { value: 'high-protein', label: t('recipes.dietHighProtein') },
                { value: 'vegetarian', label: t('recipes.dietVegetarian') },
                { value: 'healthy', label: t('recipes.dietHealthy') },
                { value: 'comfort', label: t('recipes.dietComfort') },
                { value: 'quick', label: t('recipes.dietQuick') },
              ]}
            />
          </div>
        </div>

        {/* Active Filters / Pantry Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 24,
            paddingBottom: 16,
            borderBottom: '1px solid var(--line-light)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
              {filteredRecipes.length === 1
                ? t('recipes.showing', { count: filteredRecipes.length })
                : t('recipes.showingPlural', { count: filteredRecipes.length })}
            </span>

            {activeIngredients.length > 0 && (
              <span
                className="chip"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent)',
                  fontWeight: 600,
                  fontSize: 13,
                  padding: '4px 12px',
                  minHeight: 32,
                }}
              >
                <span>{t('recipes.usingPantry', { ingredients: activeIngredients.join(', ') })}</span>
                <button
                  type="button"
                  onClick={() => {
                    setIngredientsParam('');
                    navigate('/recipes');
                  }}
                  style={{ color: 'inherit', padding: 0 }}
                  aria-label={t('recipes.removePantryFilter')}
                >
                  <X size={14} />
                </button>
              </span>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                className="chip"
                onClick={resetAllFilters}
                style={{
                  backgroundColor: 'transparent',
                  borderColor: 'var(--line)',
                  color: 'var(--muted)',
                  fontSize: 13,
                  minHeight: 32,
                  gap: 4,
                }}
              >
                <RotateCcw size={12} />
                <span>{t('common.resetAll')}</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link
              to="/ai-chef"
              className="btn btn-soft"
              style={{ fontSize: 13, minHeight: 36, padding: '0 14px' }}
            >
              <Sparkles size={14} />
              <span>{t('recipes.cantFind')}</span>
            </Link>
          </div>
        </div>

        {/* Recipe Grid */}
        <RecipeGrid
          items={paginatedRecipes}
          emptyTitle={t('recipes.noMatchTitle')}
          emptyDescription={t('recipes.noMatchDesc')}
          onReset={resetAllFilters}
        />

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 8,
              marginTop: 48,
              paddingTop: 28,
              borderTop: '1px solid var(--line-light)',
            }}
          >
            <button
              type="button"
              onClick={() => goToPage(safePage - 1)}
              disabled={safePage === 1}
              className="chip"
              style={{
                padding: '0 14px',
                height: 40,
                opacity: safePage === 1 ? 0.45 : 1,
                cursor: safePage === 1 ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronLeft size={16} />
              <span>{t('common.previous')}</span>
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1)
              .filter(
                (p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1,
              )
              .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) {
                  acc.push('ellipsis');
                }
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
                    style={{
                      minWidth: 40,
                      height: 40,
                      justifyContent: 'center',
                      fontWeight: item === safePage ? 700 : 500,
                    }}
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
                cursor: safePage === totalPages ? 'not-allowed' : 'pointer',
              }}
            >
              <span>{t('common.next')}</span>
              <ChevronRight size={16} />
            </button>

            <span
              className="muted"
              style={{ fontSize: 13, marginLeft: 10, fontWeight: 500 }}
            >
              {locale === 'vi'
                ? `Trang ${safePage} / ${totalPages}`
                : `Page ${safePage} / ${totalPages}`}
            </span>
          </nav>
        )}
      </div>
    </main>
  );
}
