import { Link } from 'react-router-dom';
import { useEffect, useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Check,
  ShoppingBag,
  Sparkles,
  ClipboardCheck,
} from 'lucide-react';
import { SHOPPING_KEY, readJson, writeJson } from '@/lib/storage';
import { recipes } from '@/lib/data';
import { CustomSelect } from '@/components/CustomSelect';
import { useT } from '@/lib/i18n';

type ShoppingItem = {
  id: string;
  name: string;
  category: 'Produce' | 'Meat & Seafood' | 'Dairy & Eggs' | 'Pantry & Aromatics' | 'Other';
  group?: string; // recipe source
  done: boolean;
};

const CATEGORIES: ShoppingItem['category'][] = [
  'Produce',
  'Meat & Seafood',
  'Dairy & Eggs',
  'Pantry & Aromatics',
  'Other',
];

function autoDetectCategory(name: string): ShoppingItem['category'] {
  const n = name.toLowerCase();
  if (
    n.includes('beef') ||
    n.includes('pork') ||
    n.includes('chicken') ||
    n.includes('meat') ||
    n.includes('pancetta') ||
    n.includes('brisket') ||
    n.includes('bones') ||
    n.includes('bò') ||
    n.includes('heo') ||
    n.includes('gà') ||
    n.includes('thịt') ||
    n.includes('cá') ||
    n.includes('tôm')
  ) {
    return 'Meat & Seafood';
  }
  if (
    n.includes('egg') ||
    n.includes('milk') ||
    n.includes('butter') ||
    n.includes('cheese') ||
    n.includes('yogurt') ||
    n.includes('pecorino') ||
    n.includes('buttermilk') ||
    n.includes('trứng') ||
    n.includes('sữa') ||
    n.includes('bơ') ||
    n.includes('phô mai')
  ) {
    return 'Dairy & Eggs';
  }
  if (
    n.includes('onion') ||
    n.includes('ginger') ||
    n.includes('carrot') ||
    n.includes('daikon') ||
    n.includes('cucumber') ||
    n.includes('cilantro') ||
    n.includes('herb') ||
    n.includes('scallion') ||
    n.includes('lemon') ||
    n.includes('garlic') ||
    n.includes('peach') ||
    n.includes('strawberry') ||
    n.includes('banana') ||
    n.includes('lemongrass') ||
    n.includes('hành') ||
    n.includes('gừng') ||
    n.includes('tỏi') ||
    n.includes('cà chua') ||
    n.includes('chanh') ||
    n.includes('ngò') ||
    n.includes('rau') ||
    n.includes('sả')
  ) {
    return 'Produce';
  }
  if (
    n.includes('rice') ||
    n.includes('noodle') ||
    n.includes('sauce') ||
    n.includes('oil') ||
    n.includes('sugar') ||
    n.includes('flour') ||
    n.includes('spaghetti') ||
    n.includes('baguette') ||
    n.includes('matcha') ||
    n.includes('coffee') ||
    n.includes('tea') ||
    n.includes('cinnamon') ||
    n.includes('anise') ||
    n.includes('syrup') ||
    n.includes('gạo') ||
    n.includes('phở') ||
    n.includes('bún') ||
    n.includes('mì') ||
    n.includes('nước mắm') ||
    n.includes('nước tương') ||
    n.includes('đường') ||
    n.includes('tiêu')
  ) {
    return 'Pantry & Aromatics';
  }
  return 'Other';
}

export default function ShoppingList() {
  const { t } = useT();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [text, setText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ShoppingItem['category']>('Produce');
  const [selectedRecipeSlug, setSelectedRecipeSlug] = useState('');
  const [copied, setCopied] = useState(false);

  // Translated category labels
  const categoryLabel: Record<string, string> = useMemo(
    () => ({
      Produce: t('shopping.categories.produce'),
      'Meat & Seafood': t('shopping.categories.meat'),
      'Dairy & Eggs': t('shopping.categories.dairy'),
      'Pantry & Aromatics': t('shopping.categories.pantry'),
      Other: t('shopping.categories.other'),
    }),
    [t]
  );

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const list = readJson<any[]>(SHOPPING_KEY, []);
    const normalized: ShoppingItem[] = list.map((i) => ({
      id: i.id || crypto.randomUUID(),
      name: i.name,
      category: i.category || autoDetectCategory(i.name),
      group: i.group || 'Manual',
      done: !!i.done,
    }));
    setItems(normalized);
  }, []);

  function persist(next: ShoppingItem[]) {
    setItems(next);
    writeJson(SHOPPING_KEY, next);
  }

  function addItem() {
    const clean = text.trim();
    if (!clean) return;
    const cat = selectedCategory || autoDetectCategory(clean);
    const newItem: ShoppingItem = {
      id: crypto.randomUUID(),
      name: clean,
      category: cat,
      group: 'Manual',
      done: false,
    };
    persist([...items, newItem]);
    setText('');
  }

  function addFromRecipe(slug: string) {
    const recipe = recipes.find((r) => r.slug === slug);
    if (!recipe) return;

    const newItems: ShoppingItem[] = recipe.ingredients.map((ing) => ({
      id: crypto.randomUUID(),
      name: `${ing.amount} ${ing.unit} ${ing.name}`,
      category: autoDetectCategory(ing.name),
      group: recipe.name,
      done: false,
    }));

    persist([...items, ...newItems]);
    setSelectedRecipeSlug('');
  }

  function toggleItem(id: string) {
    persist(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  }

  function removeItem(id: string) {
    persist(items.filter((i) => i.id !== id));
  }

  function clearCompleted() {
    persist(items.filter((i) => !i.done));
  }

  function copyToClipboard() {
    const lines = items
      .filter((i) => !i.done)
      .map((i) => `• ${i.name} (${categoryLabel[i.category] ?? i.category})`);
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(`${t('shopping.clipboardTitle')}\n${lines.join('\n')}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  // Group items by category
  const groupedItems = useMemo(() => {
    const map = new Map<ShoppingItem['category'], ShoppingItem[]>();
    CATEGORIES.forEach((cat) => map.set(cat, []));
    items.forEach((item) => {
      const list = map.get(item.category) || [];
      list.push(item);
      map.set(item.category, list);
    });
    return map;
  }, [items]);

  const pendingCount = items.filter((i) => !i.done).length;
  const completedCount = items.filter((i) => i.done).length;

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Editorial Header */}
        <section style={{ marginBottom: 36 }}>
          <div className="eyebrow" style={{ color: 'var(--green)' }}>
            {t('shopping.pageEyebrow')}
          </div>
          <h1 className="serif" style={{ margin: '8px 0 10px' }}>
            {t('shopping.pageTitle')}
          </h1>
          <p className="muted" style={{ maxWidth: 640, fontSize: 17, margin: 0 }}>
            {t('shopping.pageSubtitle')}
          </p>
        </section>

        {/* Input & Recipe Import Panel */}
        <div
          className="panel"
          style={{
            maxWidth: 820,
            margin: '0 auto 32px',
            backgroundColor: 'var(--paper)',
          }}
        >
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <input
                className="field"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setSelectedCategory(autoDetectCategory(e.target.value));
                }}
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                placeholder={t('shopping.addPlaceholder')}
                aria-label={t('shopping.addPlaceholder')}
              />
            </div>

            <div style={{ minWidth: 180 }}>
              <CustomSelect
                value={selectedCategory}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onChange={(val) => setSelectedCategory(val as any)}
                height={48}
                fontSize={15}
                options={CATEGORIES.map((c) => ({
                  value: c,
                  label: categoryLabel[c] ?? c,
                }))}
              />
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={addItem}
              style={{ gap: 6 }}
            >
              <Plus size={17} />
              <span>{t('shopping.addBtn')}</span>
            </button>
          </div>

          {/* Quick Import from Recipe */}
          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: '1px solid var(--line-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                color: 'var(--muted)',
                fontWeight: 600,
              }}
            >
              <Sparkles size={14} style={{ color: 'var(--accent)' }} />
              <span>{t('shopping.quickImportLabel')}</span>
            </div>

            <div style={{ display: 'flex', gap: 8, minWidth: 230 }}>
              <CustomSelect
                value={selectedRecipeSlug}
                onChange={(val) => {
                  setSelectedRecipeSlug(val);
                  if (val) addFromRecipe(val);
                }}
                height={38}
                fontSize={13}
                placeholder={t('shopping.selectRecipe')}
                options={[
                  { value: '', label: t('shopping.selectRecipe') },
                  ...recipes.map((r) => ({
                    value: r.slug,
                    label: t('shopping.recipeItems', {
                      name: r.name,
                      count: r.ingredients.length,
                    }),
                  })),
                ]}
              />
            </div>
          </div>
        </div>

        {/* List Content */}
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          {items.length > 0 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
                padding: '0 8px',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
                <span>
                  {pendingCount === 1
                    ? t('shopping.itemsRemaining_one', { count: pendingCount })
                    : t('shopping.itemsRemaining_other', { count: pendingCount })}
                </span>
                {completedCount > 0 && (
                  <span className="muted" style={{ marginLeft: 8 }}>
                    · {completedCount} {t('shopping.checked')}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                {completedCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={clearCompleted}
                    style={{ fontSize: 13, minHeight: 36, padding: '0 12px' }}
                  >
                    {t('common.clearCompleted')}
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={copyToClipboard}
                  style={{ fontSize: 13, minHeight: 36, padding: '0 12px', gap: 6 }}
                >
                  {copied ? (
                    <>
                      <Check size={14} style={{ color: 'var(--green)' }} />
                      <span style={{ color: 'var(--green)' }}>{t('common.copiedList')}</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCheck size={14} />
                      <span>{t('common.copyList')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <div className="empty">
              <div
                className="empty-icon"
                style={{ backgroundColor: 'var(--green-soft)', color: 'var(--green)' }}
              >
                <ShoppingBag size={30} />
              </div>
              <div className="eyebrow" style={{ color: 'var(--green)' }}>
                {t('shopping.emptyEyebrow')}
              </div>
              <h3 className="serif" style={{ fontSize: 26, margin: '6px 0 8px' }}>
                {t('shopping.emptyTitle')}
              </h3>
              <p className="muted" style={{ maxWidth: 440, margin: '0 auto 20px', lineHeight: 1.6 }}>
                {t('shopping.emptyDesc')}
              </p>
              <Link to="/recipes" className="btn btn-primary">
                {t('shopping.browseRecipes')}
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {CATEGORIES.map((category) => {
                const categoryItems = groupedItems.get(category) || [];
                if (!categoryItems.length) return null;

                return (
                  <div
                    key={category}
                    className="panel"
                    style={{
                      padding: '24px 28px',
                      backgroundColor: 'var(--paper)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 14,
                      }}
                    >
                      <h3
                        className="serif"
                        style={{
                          fontSize: 20,
                          margin: 0,
                          color: 'var(--ink)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <span>{categoryLabel[category] ?? category}</span>
                        <span
                          style={{
                            fontSize: 13,
                            fontFamily: 'var(--font-sans)',
                            fontWeight: 600,
                            color: 'var(--muted)',
                            backgroundColor: 'var(--paper-warm)',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                          }}
                        >
                          {categoryItems.length}
                        </span>
                      </h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {categoryItems.map((item) => (
                        <div
                          key={item.id}
                          className="split"
                          style={{
                            padding: '12px 0',
                            borderBottom: '1px solid var(--line-light)',
                            opacity: item.done ? 0.45 : 1,
                            transition: 'opacity var(--t)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 12,
                              textAlign: 'left',
                              color: 'inherit',
                              flex: 1,
                            }}
                          >
                            <span
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: 6,
                                border: '1.5px solid var(--line)',
                                backgroundColor: item.done ? 'var(--green)' : 'var(--paper)',
                                borderColor: item.done ? 'var(--green)' : 'var(--line)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#FFFFFF',
                                transition: 'all var(--t) var(--ease)',
                                flexShrink: 0,
                              }}
                            >
                              {item.done && <Check size={14} strokeWidth={2.5} />}
                            </span>

                            <span
                              style={{
                                fontSize: 15,
                                fontWeight: 500,
                                textDecoration: item.done ? 'line-through' : 'none',
                                color: 'var(--ink)',
                              }}
                            >
                              {item.name}
                            </span>

                            {item.group && item.group !== 'Manual' && (
                              <span
                                style={{
                                  fontSize: 11,
                                  color: 'var(--muted)',
                                  backgroundColor: 'var(--paper-warm)',
                                  padding: '2px 8px',
                                  borderRadius: 'var(--radius-full)',
                                }}
                              >
                                {item.group}
                              </span>
                            )}
                          </button>

                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => removeItem(item.id)}
                            aria-label={t('shopping.deleteItem', { name: item.name })}
                            style={{ width: 34, height: 34, borderRadius: '50%' }}
                          >
                            <Trash2 size={15} style={{ color: 'var(--muted)' }} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
