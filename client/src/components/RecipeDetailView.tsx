import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Play,
  Star,
  ChevronRight,
  ChefHat,
  Sparkles,
  ArrowRight,
  Image as ImageIcon,
  Box,
} from 'lucide-react';
import { Recipe, getLocalizedRecipe } from '@/lib/data';
import {
  SaveRecipeButton,
  AddToShoppingButton,
  ShareRecipeButton,
} from '@/components/RecipeActions';
import { ScaledIngredients } from '@/components/ScaledIngredients';
import { RecipeCard } from '@/components/RecipeCard';
import { Dish3DViewer } from '@/components/Dish3DViewer';
import { useT } from '@/lib/i18n';

interface RecipeDetailViewProps {
  recipe: Recipe;
  relatedRecipes: Recipe[];
}

export function RecipeDetailView({ recipe: initialRecipe, relatedRecipes }: RecipeDetailViewProps) {
  const { t, locale, getCategoryLabel, getCuisineLabel, getDifficultyLabel } = useT();
  const r = getLocalizedRecipe(initialRecipe, locale);
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const isVi = locale === 'vi';

  useEffect(() => {
    setViewMode('photo');
  }, [initialRecipe.slug]);

  function scrollToSection(sectionId: 'ingredients' | 'steps') {
    const el = document.getElementById(`recipe-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="container">
      {/* Breadcrumb Navigation */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 14,
          color: 'var(--muted)',
          marginBottom: 28,
        }}
        aria-label="Breadcrumb"
      >
        <Link to="/" style={{ color: 'inherit' }}>
          {t('recipes.breadcrumbHome')}
        </Link>
        <ChevronRight size={14} />
        <Link to="/recipes" style={{ color: 'inherit' }}>
          {t('recipes.breadcrumbRecipes')}
        </Link>
        <ChevronRight size={14} />
        <Link to={`/recipes?category=${r.category}`} style={{ color: 'inherit' }}>
          {getCategoryLabel(r.category)}
        </Link>
        <ChevronRight size={14} />
        <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{r.name}</span>
      </nav>

      {/* Hero Section */}
      <section className="detail-hero">
        {/* Left: Recipe Photography or Interactive 3D Dish */}
        <div>
          {/* Photo / 3D Model Toggle Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 12,
              flexWrap: 'wrap',
            }}
          >
            <div
              role="tablist"
              aria-label={isVi ? 'Chế độ hiển thị món ăn' : 'Dish display mode'}
              style={{
                display: 'inline-flex',
                padding: 4,
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--paper)',
                border: '1px solid var(--line)',
                boxShadow: 'var(--shadow-sm)',
                gap: 4,
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'photo'}
                onClick={() => setViewMode('photo')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: 13,
                  fontWeight: 600,
                  backgroundColor: viewMode === 'photo' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'photo' ? '#FFFFFF' : 'var(--muted)',
                  transition: 'all 0.2s var(--ease)',
                }}
              >
                <ImageIcon size={14} />
                <span>{isVi ? 'Ảnh món ăn' : 'Dish Photo'}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '3d'}
                onClick={() => setViewMode('3d')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: 13,
                  fontWeight: 600,
                  backgroundColor: viewMode === '3d' ? 'var(--accent)' : 'transparent',
                  color: viewMode === '3d' ? '#FFFFFF' : 'var(--muted)',
                  transition: 'all 0.2s var(--ease)',
                }}
              >
                <Box size={14} />
                <span>{isVi ? 'Mô hình 3D tương tác' : 'Interactive 3D'}</span>
              </button>
            </div>

            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>
              {viewMode === '3d'
                ? isVi
                  ? 'Rê chuột hoặc bấm vào thành phần'
                  : 'Hover or click dish parts'
                : isVi
                  ? 'Bấm "Mô hình 3D" để soi nguyên liệu'
                  : 'Switch to 3D to inspect layers'}
            </span>
          </div>

          {viewMode === 'photo' ? (
            <div className="detail-img-wrap">
              <img src={r.image} alt={r.name} />
              <div
                style={{
                  position: 'absolute',
                  top: 18,
                  left: 18,
                  backgroundColor: 'var(--paper)',
                  backdropFilter: 'blur(8px)',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--line)',
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--ink)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {getCuisineLabel(r.cuisine)} · {getCategoryLabel(r.category)}
              </div>
            </div>
          ) : (
            <div
              style={{
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                border: '1px solid var(--line)',
                boxShadow: 'var(--shadow-lg)',
                backgroundColor: 'var(--paper)',
              }}
            >
              <Dish3DViewer recipe={r} onJumpToSection={scrollToSection} />
            </div>
          )}

          {/* Nutrition Facts Preview if available */}
          {r.nutrition && (
            <div
              style={{
                marginTop: 20,
                padding: '18px 22px',
                backgroundColor: 'var(--paper)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--muted)',
                  }}
                >
                  {t('recipe.nutritionEstimate')}
                </span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {t('recipe.calculated')}
                </span>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 12,
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    padding: '8px 4px',
                    backgroundColor: 'var(--paper-warm)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                    {r.nutrition.calories}
                  </div>
                  <div
                    style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}
                  >
                    {t('common.calories')}
                  </div>
                </div>
                <div
                  style={{
                    padding: '8px 4px',
                    backgroundColor: 'var(--paper-warm)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                    {r.nutrition.protein}
                  </div>
                  <div
                    style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}
                  >
                    {t('common.protein')}
                  </div>
                </div>
                <div
                  style={{
                    padding: '8px 4px',
                    backgroundColor: 'var(--paper-warm)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                    {r.nutrition.carbs}
                  </div>
                  <div
                    style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}
                  >
                    {t('common.carbs')}
                  </div>
                </div>
                <div
                  style={{
                    padding: '8px 4px',
                    backgroundColor: 'var(--paper-warm)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                    {r.nutrition.fat}
                  </div>
                  <div
                    style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}
                  >
                    {t('common.fat')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Recipe Information & Action Bar */}
        <div>
          <div className="eyebrow" style={{ color: 'var(--green)' }}>
            {t('recipes.authenticallyFrom', { cuisine: getCuisineLabel(r.cuisine) })}
          </div>

          <h1 className="serif" style={{ margin: '12px 0 16px' }}>
            {r.name}
          </h1>

          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--muted)', margin: '0 0 24px' }}>
            {r.description}
          </p>

          {/* Metrics Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
              gap: 12,
              padding: '16px 20px',
              backgroundColor: 'var(--paper)',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--line)',
              marginBottom: 28,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {t('recipe.totalTime')}
              </div>
              <strong
                style={{
                  fontSize: 16,
                  color: 'var(--ink)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  marginTop: 4,
                }}
              >
                <Clock size={15} style={{ color: 'var(--accent)' }} />
                {r.time} {t('common.min')}
              </strong>
            </div>

            <div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {t('recipe.difficulty')}
              </div>
              <strong
                style={{ fontSize: 16, color: 'var(--ink)', display: 'block', marginTop: 4 }}
              >
                {getDifficultyLabel(r.difficulty)}
              </strong>
            </div>

            <div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {t('recipe.rating')}
              </div>
              <strong
                style={{
                  fontSize: 16,
                  color: 'var(--ink)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  marginTop: 4,
                }}
              >
                <Star size={15} fill="var(--gold)" color="var(--gold)" />
                {r.rating.toFixed(1)} / 5
              </strong>
            </div>

            <div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {t('recipe.servingsLabel')}
              </div>
              <strong
                style={{ fontSize: 16, color: 'var(--ink)', display: 'block', marginTop: 4 }}
              >
                {r.servings} {t('common.servings')}
              </strong>
            </div>
          </div>

          {/* Action Bar */}
          <div className="toolbar" style={{ gap: 12, marginBottom: 28 }}>
            <Link
              className="btn btn-primary"
              to={`/cooking/${r.slug}`}
              style={{ fontSize: 16, padding: '0 28px', height: 50 }}
            >
              <Play size={18} fill="currentColor" />
              <span>{t('recipe.startCooking')}</span>
            </Link>

            <SaveRecipeButton slug={r.slug} />

            <AddToShoppingButton recipe={r} />

            <ShareRecipeButton title={r.name} />
          </div>

          {/* Chef Tip Card */}
          {r.chefTip && (
            <div
              style={{
                padding: '18px 22px',
                backgroundColor: 'var(--paper-warm)',
                borderRadius: 'var(--radius)',
                borderLeft: '4px solid var(--accent)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: 'var(--accent)',
                  fontWeight: 700,
                  fontSize: 13,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: 6,
                }}
              >
                <ChefHat size={16} />
                <span>{t('home.chefTechniqueNote')}</span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontStyle: 'italic',
                  color: 'var(--ink-light)',
                  lineHeight: 1.6,
                }}
              >
                &ldquo;{r.chefTip}&rdquo;
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Detailed Layout: Ingredients & Steps */}
      <section className="detail-layout">
        {/* Column 1: Dynamic Scaled Ingredients Panel */}
        <div className="panel" id="recipe-ingredients">
          <ScaledIngredients
            ingredients={r.ingredients}
            base={r.servings}
            recipeName={r.name}
          />
        </div>

        {/* Column 2: Cooking Steps Panel */}
        <div className="panel" id="recipe-steps">
          <div className="split" style={{ marginBottom: 20 }}>
            <div>
              <h2 className="serif" style={{ fontSize: 28, margin: 0 }}>
                {t('recipe.cookingSteps')}
              </h2>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>
                {t('recipe.detailedSteps', { count: r.steps.length, time: r.time })}
              </p>
            </div>

            <Link
              to={`/cooking/${r.slug}`}
              className="btn btn-soft"
              style={{ fontSize: 13, padding: '0 16px', minHeight: 36 }}
            >
              <Play size={14} /> {t('recipe.fullscreenMode')}
            </Link>
          </div>

          {/* Prep vs Cook Time Breakdown */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 'var(--radius)',
              backgroundColor: 'var(--paper-warm)',
              border: '1px solid var(--line)',
              marginBottom: 20,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)' }}>
                {isVi ? 'Sơ chế & Chuẩn bị' : 'Prep Time'}
              </div>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>
                {r.prepTime ?? Math.max(5, Math.round(r.time * 0.3))} {t('common.min')}
              </strong>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)' }}>
                {isVi ? 'Chế biến' : 'Cook Time'}
              </div>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>
                {r.cookTime ?? Math.max(0, r.time - Math.max(5, Math.round(r.time * 0.3)))} {t('common.min')}
              </strong>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)' }}>
                {isVi ? 'Tổng thời gian' : 'Total'}
              </div>
              <strong style={{ fontSize: 15, color: 'var(--accent)' }}>
                {r.time} {t('common.min')}
              </strong>
            </div>
          </div>

          {/* Detailed Mise en Place (Preparation Checklist) */}
          {(() => {
            const stepsText = r.steps.map((s) => s.instruction.toLowerCase()).join(' ');
            const tools: string[] = [];
            if (/oven|bake|roast|lò nướng|nướng/.test(stepsText)) tools.push(isVi ? 'Lò nướng & khay nướng' : 'Oven & baking tray');
            if (/pan|skillet|fry|sauté|sear|chảo/.test(stepsText)) tools.push(isVi ? 'Chảo chống dính / chảo gang' : 'Skillet / frying pan');
            if (/pot|simmer|boil|saucepan|nồi|hầm|luộc/.test(stepsText)) tools.push(isVi ? 'Nồi nấu' : 'Pot / saucepan');
            if (/bowl|whisk|mix|tô|âu trộn/.test(stepsText)) tools.push(isVi ? 'Tô trộn & phới lồng' : 'Mixing bowl & whisk');
            if (/blender|food processor|máy xay/.test(stepsText)) tools.push(isVi ? 'Máy xay' : 'Blender / processor');
            if (tools.length === 0) tools.push(isVi ? 'Dao, thớt & dụng cụ bếp cơ bản' : 'Knife, cutting board & basic cookware');

            return (
              <div
                style={{
                  marginBottom: 20,
                  padding: '14px 16px',
                  borderRadius: 'var(--radius)',
                  backgroundColor: 'var(--paper-warm)',
                  border: '1px solid var(--line)',
                  borderLeft: '4px solid var(--gold)',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--gold)', marginBottom: 8 }}>
                  {isVi ? 'Chuẩn bị trước khi nấu (Mise en place)' : 'Before You Cook (Mise en Place)'}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.6, color: 'var(--ink-light)' }}>
                  <li>
                    {isVi
                      ? `Rửa sạch, sơ chế và cân đong sẵn ${r.ingredients.length} nguyên liệu cho ${r.servings} khẩu phần.`
                      : `Wash, prep, and measure all ${r.ingredients.length} ingredients for ${r.servings} servings beforehand.`}
                  </li>
                  <li>
                    {isVi ? `Dụng cụ cần dùng: ${tools.join(', ')}.` : `Suggested cookware: ${tools.join(', ')}.`}
                  </li>
                  {r.chefTip && (
                    <li>
                      {isVi ? `Lưu ý kỹ thuật: ${r.chefTip}` : `Key technique: ${r.chefTip}`}
                    </li>
                  )}
                </ul>
              </div>
            );
          })()}

          <div className="steps">
            {r.steps.map((s, i) => {
              const phaseLabel =
                i === 0
                  ? isVi
                    ? 'Chuẩn bị & Sơ chế'
                    : 'Prep'
                  : i === r.steps.length - 1
                    ? isVi
                      ? 'Hoàn thiện & Thưởng thức'
                      : 'Finish & Serve'
                    : isVi
                      ? 'Chế biến'
                      : 'Cook';
              const phaseColor =
                i === 0 ? 'var(--gold)' : i === r.steps.length - 1 ? 'var(--green)' : 'var(--accent)';
              return (
                <div className="step" key={i}>
                  <div className="step-num">{i + 1}</div>
                  <div>
                    <div style={{ marginBottom: 6 }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          color: phaseColor,
                        }}
                      >
                        {phaseLabel}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: '0 0 8px',
                        fontSize: 16,
                        lineHeight: 1.6,
                        color: 'var(--ink)',
                      }}
                    >
                      {s.instruction}
                    </p>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        flexWrap: 'wrap',
                      }}
                    >
                      {s.duration > 0 ? (
                        <span
                          className="muted"
                          style={{
                            fontSize: 13,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <Clock size={13} />
                          {t('recipe.stepTime', { duration: s.duration })}
                        </span>
                      ) : (
                        <span
                          className="muted"
                          style={{
                            fontSize: 12,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            opacity: 0.75,
                          }}
                        >
                          {isVi ? 'Thao tác trực tiếp · Không cần hẹn giờ' : 'Active prep · No timer needed'}
                        </span>
                      )}

                      {s.tip && (
                        <span
                          style={{
                            fontSize: 13,
                            color: 'var(--green)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            fontWeight: 500,
                          }}
                        >
                          <Sparkles size={12} />
                          {t('recipe.chefTip', { tip: s.tip })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Related Recipes Section */}
      {relatedRecipes.length > 0 && (
        <section
          style={{ marginTop: 72, paddingTop: 48, borderTop: '1px solid var(--line)' }}
        >
          <div className="section-head">
            <div>
              <div className="eyebrow">{t('recipe.relatedEyebrow')}</div>
              <h2 className="serif">{t('recipe.relatedTitle')}</h2>
            </div>
            <Link to="/recipes" className="btn btn-ghost" style={{ fontSize: 14 }}>
              {t('common.exploreMore')} <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid-recipes">
            {relatedRecipes.map((rel) => (
              <RecipeCard key={rel.slug} recipe={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
