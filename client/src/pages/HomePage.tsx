import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChefHat,
  Sparkles,
  Clock,
  Star,
  Flame,
  Timer,
  ShoppingBag,
} from 'lucide-react';
import { recipes, categories } from '@/lib/data';
import { RecipeGrid } from '@/components/RecipeGrid';
import { IngredientSearch } from '@/components/IngredientSearch';
import { useState } from 'react';
import { useT } from '@/lib/i18n';

export default function Home() {
  const { t, getCategoryLabel, getCuisineLabel, getDifficultyLabel } = useT();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Spotlight featured recipe (Phở Bò)
  const spotlightRecipe = recipes[0];

  // Filtered recipes for the popular grid
  const filteredPopular =
    selectedCategory === 'All'
      ? recipes.slice(1, 7)
      : recipes.filter((r) => r.category === selectedCategory).slice(0, 6);

  return (
    <main>
      {/* 1. EDITORIAL HERO */}
      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="eyebrow">{t('home.eyebrow')}</div>
              <h1>{t('home.headline')}</h1>
              <p>{t('home.subheadline')}</p>
              <div className="hero-actions">
                <Link className="btn btn-primary" to="/recipes">
                  <span>{t('home.ctaFind')}</span>
                  <ArrowRight size={17} />
                </Link>
                <Link className="btn btn-ghost" to="/ai-chef">
                  <ChefHat size={17} style={{ color: 'var(--accent)' }} />
                  <span>{t('home.ctaAsk')}</span>
                </Link>
              </div>

              {/* Trust/stat micro bar */}
              <div
                style={{
                  display: 'flex',
                  gap: 24,
                  marginTop: 12,
                  paddingTop: 16,
                  borderTop: '1px solid var(--line-light)',
                  color: 'var(--muted)',
                  fontSize: 13,
                }}
              >
                <div>
                  <strong style={{ color: 'var(--ink)', fontSize: 16 }}>100%</strong>{' '}
                  {t('home.statPantry')}
                </div>
                <div>
                  <strong style={{ color: 'var(--ink)', fontSize: 16 }}>
                    {recipes.length.toLocaleString()}+
                  </strong>{' '}
                  {t('home.statRecipes')}
                </div>
                <div>
                  <strong style={{ color: 'var(--ink)', fontSize: 16 }}>0</strong>{' '}
                  {t('home.statWaste')}
                </div>
              </div>
            </div>

            <div className="hero-art">
              <div className="hero-img-frame">
                <img
                  src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
                  alt={t('home.spotlightImageAlt')}
                />
              </div>

              {/* Floating metadata badge */}
              <div className="floating-badge">
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent)',
                  }}
                >
                  <Flame size={20} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--accent)',
                    }}
                  >
                    {t('home.spotlightEyebrow')}
                  </div>
                  <strong style={{ fontSize: 15, color: 'var(--ink)' }}>
                    {t('home.spotlightDishName')}
                  </strong>
                  <div
                    style={{
                      fontSize: 13,
                      color: 'var(--muted)',
                      display: 'flex',
                      gap: 8,
                      marginTop: 2,
                    }}
                  >
                    <span>30 {t('common.min')}</span>
                    <span>·</span>
                    <span>{t('common.easy')}</span>
                    <span>·</span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        color: 'var(--ink)',
                        fontWeight: 600,
                      }}
                    >
                      <Star size={12} fill="var(--gold)" color="var(--gold)" /> 4.8
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INGREDIENT DISCOVERY SECTION */}
      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <IngredientSearch />
        </div>
      </section>

      {/* 3. EDITORIAL SPOTLIGHT RECIPE */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">{t('home.featuredEyebrow')}</div>
              <h2 className="serif">{t('home.featuredTitle')}</h2>
            </div>
            <Link to="/recipes" className="btn btn-ghost" style={{ fontSize: 14 }}>
              <span>{t('common.browseAll')}</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <Link to={`/recipes/${spotlightRecipe.slug}`} className="featured-spotlight">
            <div className="featured-media">
              <img src={spotlightRecipe.image} alt={spotlightRecipe.name} />
              <span className="card-badge" style={{ position: 'absolute', top: 18, left: 18 }}>
                {getCuisineLabel(spotlightRecipe.cuisine)} · {getCategoryLabel(spotlightRecipe.category)}
              </span>
            </div>

            <div className="featured-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span className="eyebrow" style={{ color: 'var(--green)' }}>
                  {t('home.traditionalSimmer')}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--ink)',
                  }}
                >
                  <Star size={14} fill="var(--gold)" color="var(--gold)" />
                  {spotlightRecipe.rating.toFixed(1)}
                </span>
              </div>

              <h2
                className="serif"
                style={{ margin: '0 0 14px', fontSize: 'clamp(28px, 3.2vw, 38px)' }}
              >
                {spotlightRecipe.name}
              </h2>

              <p style={{ color: 'var(--muted)', fontSize: 16, lineHeight: 1.6, margin: '0 0 20px' }}>
                {spotlightRecipe.description}
              </p>

              {spotlightRecipe.chefTip && (
                <div
                  style={{
                    padding: '14px 18px',
                    backgroundColor: 'var(--paper-warm)',
                    borderRadius: 'var(--radius-md)',
                    borderLeft: '3px solid var(--accent)',
                    marginBottom: 24,
                    fontSize: 14,
                    fontStyle: 'italic',
                    color: 'var(--ink-light)',
                  }}
                >
                  &ldquo;{spotlightRecipe.chefTip}&rdquo;
                </div>
              )}

              <div className="meta" style={{ marginBottom: 24 }}>
                <span className="meta-item">
                  <Clock size={15} style={{ color: 'var(--muted)' }} />
                  {spotlightRecipe.time} {t('recipe.minutes')}
                </span>
                <span className="meta-dot" />
                <span className="meta-item">{getDifficultyLabel(spotlightRecipe.difficulty)}</span>
                <span className="meta-dot" />
                <span className="meta-item">
                  {spotlightRecipe.servings} {t('common.servings')}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="btn btn-primary" style={{ padding: '0 24px' }}>
                  <span>{t('home.viewRecipe')}</span>
                  <ArrowRight size={16} />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. POPULAR RECIPES GRID WITH QUICK CATEGORIES */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">{t('home.popularEyebrow')}</div>
              <h2 className="serif">{t('home.popularTitle')}</h2>
            </div>

            {/* Category filter pills */}
            <div className="chips">
              {categories.map((cat) => (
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
          </div>

          <RecipeGrid items={filteredPopular} />
        </div>
      </section>

      {/* 5. EDITORIAL PILLARS */}
      <section
        className="section"
        style={{
          backgroundColor: 'var(--paper)',
          borderTop: '1px solid var(--line)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div className="container">
          <div
            className="section-head"
            style={{ textAlign: 'center', justifyContent: 'center', marginBottom: 48 }}
          >
            <div>
              <div className="eyebrow">{t('home.pillarsEyebrow')}</div>
              <h2 className="serif" style={{ margin: '8px 0 12px' }}>
                {t('home.pillarsTitle')}
              </h2>
              <p className="muted" style={{ maxWidth: 580, margin: '0 auto', fontSize: 16 }}>
                {t('home.pillarsSubtitle')}
              </p>
            </div>
          </div>

          <div className="feature-strip">
            <div className="feature">
              <div
                className="feature-icon-wrap"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Sparkles size={24} />
              </div>
              <h3 className="serif">{t('home.pillar1Title')}</h3>
              <p>{t('home.pillar1Desc')}</p>
            </div>

            <div className="feature">
              <div
                className="feature-icon-wrap"
                style={{ backgroundColor: 'var(--green-soft)', color: 'var(--green)' }}
              >
                <Timer size={24} />
              </div>
              <h3 className="serif">{t('home.pillar2Title')}</h3>
              <p>{t('home.pillar2Desc')}</p>
            </div>

            <div className="feature">
              <div
                className="feature-icon-wrap"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
              >
                <ShoppingBag size={24} />
              </div>
              <h3 className="serif">{t('home.pillar3Title')}</h3>
              <p>{t('home.pillar3Desc')}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
