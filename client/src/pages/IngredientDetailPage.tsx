import { Link, useParams } from 'react-router-dom';
import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  ShoppingBag,
  Check,
  Search,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  getIngredientProfile,
  getIngredientLocalized,
  getSubstitutesForIngredient,
  type IngredientCategory,
} from '@/lib/ingredientsLoader';
import { getFamilyLabel } from '@/lib/ingredientsSubstitutions';
import { recipes } from '@/lib/data';
import { SHOPPING_KEY, readJson, writeJson } from '@/lib/storage';
import { useT } from '@/lib/i18n';

export default function IngredientDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, locale } = useT();
  const [addedToList, setAddedToList] = useState(false);

  const rawItem = slug ? getIngredientProfile(slug) : undefined;

  const matchingRecipeCount = useMemo(() => {
    if (!rawItem) return 0;
    const key = rawItem.name.toLowerCase();
    return recipes.filter(
      (r) =>
        r.ingredients.some((i) => i.name.toLowerCase().includes(key)) ||
        (r.vi?.ingredients?.some((i) => i.name.toLowerCase().includes(rawItem.viName.toLowerCase())) ??
          false),
    ).length;
  }, [rawItem]);

  if (!rawItem) {
    return (
      <main>
        <div className="container" style={{ padding: '72px 0', textAlign: 'center' }}>
          <h1 className="serif">{t('ingredientsPage.notFoundTitle')}</h1>
          <p className="muted" style={{ marginBottom: 24 }}>
            {t('ingredientsPage.notFoundDesc')}
          </p>
          <Link to="/ingredients" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>{t('ingredientsPage.backToAll')}</span>
          </Link>
        </div>
      </main>
    );
  }

  const item = getIngredientLocalized(rawItem, locale);
  const substitutes = getSubstitutesForIngredient(rawItem);

  const categoryLabels: Record<IngredientCategory, string> = {
    Proteins: t('ingredientsPage.categories.proteins'),
    Produce: t('ingredientsPage.categories.produce'),
    'Spices & Herbs': t('ingredientsPage.categories.spices'),
    'Dairy & Eggs': t('ingredientsPage.categories.dairy'),
    'Grains & Pasta': t('ingredientsPage.categories.grains'),
    'Pantry & Sauces': t('ingredientsPage.categories.pantry'),
  };

  function handleAddToShoppingList() {
    type ShoppingItem = { id: string; name: string; group: string; done: boolean };
    const current = readJson<ShoppingItem[]>(SHOPPING_KEY, []);
    writeJson(SHOPPING_KEY, [
      ...current,
      {
        id: crypto.randomUUID(),
        name: item.displayName,
        group: t('ingredientsPage.navLabel'),
        done: false,
      },
    ]);
    setAddedToList(true);
    setTimeout(() => setAddedToList(false), 2400);
  }

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 80px' }}>
        {/* Breadcrumb */}
        <div style={{ marginBottom: 24 }}>
          <Link
            to="/ingredients"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--muted)',
            }}
          >
            <ArrowLeft size={16} />
            <span>{t('ingredientsPage.backToAll')}</span>
          </Link>
        </div>

        {/* Ingredient Information Hero Card */}
        <section
          className="panel"
          style={{
            backgroundColor: 'var(--paper)',
            padding: 'clamp(24px, 4vw, 40px)',
            marginBottom: 40,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 32,
              alignItems: 'center',
            }}
          >
            {/* Studio Photo Frame */}
            <div
              style={{
                height: 280,
                backgroundColor: 'var(--paper-warm)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--line-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 28,
              }}
            >
              <img
                src={item.image}
                alt={item.displayName}
                style={{
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  backgroundColor: 'transparent',
                }}
              />
            </div>

            {/* Info Column */}
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                <span
                  className="chip"
                  style={{
                    minHeight: 28,
                    padding: '0 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    backgroundColor: 'var(--green-soft)',
                    borderColor: 'var(--green-border)',
                    color: 'var(--green)',
                  }}
                >
                  {categoryLabels[item.category]}
                </span>
                <span
                  className="chip"
                  style={{
                    minHeight: 28,
                    padding: '0 12px',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {getFamilyLabel(item.family, locale)}
                </span>
              </div>

              <h1 className="serif" style={{ margin: '0 0 6px', fontSize: 'clamp(30px, 4vw, 42px)' }}>
                {item.displayName}
              </h1>
              <div className="muted" style={{ fontSize: 15, marginBottom: 16 }}>
                {item.altName}
              </div>

              <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--ink-light)', margin: '0 0 20px' }}>
                {item.displaySummary}
              </p>

              {/* Storage & Prep Tip Box */}
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '14px 16px',
                  backgroundColor: 'var(--paper-soft)',
                  border: '1px solid var(--line-light)',
                  borderRadius: 'var(--radius)',
                  marginBottom: 24,
                }}
              >
                <Info size={18} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 14, lineHeight: 1.5 }}>
                  <strong style={{ display: 'block', marginBottom: 2, color: 'var(--ink)' }}>
                    {t('ingredientsPage.storageLabel')}
                  </strong>
                  <span className="muted">{item.displayTip}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link
                  to={`/recipes?ingredients=${encodeURIComponent(item.name)}`}
                  className="btn btn-primary"
                  style={{ fontSize: 14 }}
                >
                  <Search size={16} />
                  <span>
                    {matchingRecipeCount > 0
                      ? t('ingredientsPage.findRecipesCount', { count: matchingRecipeCount })
                      : t('ingredientsPage.findRecipes')}
                  </span>
                </Link>

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleAddToShoppingList}
                  style={{ fontSize: 14 }}
                >
                  {addedToList ? (
                    <>
                      <Check size={16} style={{ color: 'var(--green)' }} />
                      <span style={{ color: 'var(--green)' }}>{t('common.addedToList')}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} />
                      <span>{t('common.addToList')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Similar & Substitute Ingredients Section */}
        <section>
          <div style={{ marginBottom: 24 }}>
            <div className="eyebrow" style={{ color: 'var(--accent)' }}>
              <RefreshCw size={13} />
              <span>{t('ingredientsPage.subsEyebrow')}</span>
            </div>
            <h2 className="serif" style={{ margin: '6px 0 8px', fontSize: 30 }}>
              {t('ingredientsPage.subsTitle', { name: item.displayName })}
            </h2>
            <p className="muted" style={{ maxWidth: 660, margin: 0, fontSize: 15 }}>
              {t('ingredientsPage.subsSubtitle')}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 20,
            }}
          >
            {substitutes.map((sub) => {
              const title = locale === 'vi' ? sub.viName : sub.name;
              const alt = locale === 'vi' ? sub.name : sub.viName;
              const ratio = locale === 'vi' ? sub.viRatio : sub.ratio;
              const bestFor = locale === 'vi' ? sub.viBestFor : sub.bestFor;
              const note = locale === 'vi' ? sub.viNote : sub.note;

              const cardContent = (
                <div
                  className="panel"
                  style={{
                    backgroundColor: 'var(--paper)',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    borderColor: sub.isDirectMatch ? 'var(--accent-border)' : 'var(--line)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 'var(--radius)',
                        backgroundColor: 'var(--paper-warm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 8,
                        flexShrink: 0,
                      }}
                    >
                      {sub.image ? (
                        <img
                          src={sub.image}
                          alt={title}
                          style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain',
                            backgroundColor: 'transparent',
                          }}
                        />
                      ) : (
                        <Sparkles size={20} style={{ color: 'var(--accent)' }} />
                      )}
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: sub.isDirectMatch
                              ? 'var(--accent-soft)'
                              : 'var(--green-soft)',
                            color: sub.isDirectMatch ? 'var(--accent)' : 'var(--green)',
                          }}
                        >
                          {sub.isDirectMatch
                            ? t('ingredientsPage.directSwapBadge')
                            : t('ingredientsPage.similarBadge')}
                        </span>
                        <span
                          className="chip"
                          style={{ minHeight: 22, padding: '0 8px', fontSize: 11, fontWeight: 700 }}
                        >
                          {ratio}
                        </span>
                      </div>

                      <h3 className="serif" style={{ margin: 0, fontSize: 19 }}>
                        {title}
                      </h3>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {alt}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: 'var(--ink)',
                    }}
                  >
                    {t('ingredientsPage.bestForLabel')}: <span className="muted" style={{ fontWeight: 500 }}>{bestFor}</span>
                  </div>

                  <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                    {note}
                  </p>

                  {sub.slug && (
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: 8,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'var(--accent)',
                      }}
                    >
                      <span>{t('ingredientsPage.inspectSubstitute')}</span>
                      <ArrowRight size={13} />
                    </div>
                  )}
                </div>
              );

              return sub.slug ? (
                <Link
                  key={`${sub.slug}-${sub.name}`}
                  to={`/ingredients/${sub.slug}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  {cardContent}
                </Link>
              ) : (
                <div key={sub.name}>{cardContent}</div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
