import { Link } from 'react-router-dom';
import { ArrowRight, Utensils, GlassWater, Clock3, Coffee } from 'lucide-react';
import { recipes } from '@/lib/data';
import { useT } from '@/lib/i18n';

export default function Categories() {
  const { t } = useT();

  const categoryDetails = [
    {
      key: 'main' as const,
      name: 'Main',
      icon: Utensils,
      image:
        'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=85',
    },
    {
      key: 'quick' as const,
      name: 'Quick',
      icon: Clock3,
      image:
        'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=800&q=85',
    },
    {
      key: 'breakfast' as const,
      name: 'Breakfast',
      icon: Coffee,
      image:
        'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=85',
    },
    {
      key: 'drinks' as const,
      name: 'Drinks',
      icon: GlassWater,
      image:
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=85',
    },
  ];

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Editorial Header */}
        <section style={{ marginBottom: 40 }}>
          <div className="eyebrow" style={{ color: 'var(--accent)' }}>
            {t('categories.pageEyebrow')}
          </div>
          <h1 className="serif" style={{ margin: '8px 0 10px' }}>
            {t('categories.pageTitle')}
          </h1>
          <p className="muted" style={{ maxWidth: 640, fontSize: 17, margin: 0 }}>
            {t('categories.pageSubtitle')}
          </p>
        </section>

        {/* Category Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24,
            marginBottom: 48,
          }}
        >
          {categoryDetails.map(({ key, name, icon: Icon, image }) => {
            const count = recipes.filter((r) => r.category === name).length;
            const translatedName = t(`categories.${key}.name` as Parameters<typeof t>[0]);
            const translatedDesc = t(`categories.${key}.desc` as Parameters<typeof t>[0]);
            const countLabel =
              count === 1
                ? t('categories.recipeCount_one', { count })
                : t('categories.recipeCount_other', { count });

            return (
              <Link
                key={name}
                to={`/recipes?category=${name}`}
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: 'var(--paper)',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-sm)',
                  transition:
                    'transform var(--t) var(--ease), box-shadow var(--t) var(--ease)',
                }}
                className="category-card"
              >
                {/* Media banner */}
                <div style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
                  <img
                    src={image}
                    alt={translatedName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to top, rgba(31,29,27,0.7) 0%, rgba(31,29,27,0.1) 60%)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 14,
                      left: 16,
                      right: 16,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Icon size={20} />
                      <h3 className="serif" style={{ margin: 0, color: '#FFFFFF', fontSize: 24 }}>
                        {translatedName}
                      </h3>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        backgroundColor: 'rgba(255,255,255,0.25)',
                        backdropFilter: 'blur(6px)',
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                      }}
                    >
                      {countLabel}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div
                  style={{
                    padding: '20px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                  }}
                >
                  <p
                    style={{ margin: '0 0 16px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.55 }}
                  >
                    {translatedDesc}
                  </p>

                  <div
                    style={{
                      marginTop: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 14,
                      fontWeight: 700,
                      color: 'var(--accent)',
                    }}
                  >
                    <span>{t('categories.explore', { name: translatedName })}</span>
                    <ArrowRight size={15} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
