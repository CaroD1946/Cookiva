import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { recipes as initialRecipes, Recipe, categories, cuisines } from '@/lib/data';
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  ExternalLink,
  Users,
  BookOpen,
  X,
  SlidersHorizontal,
  MessageSquarePlus,
} from 'lucide-react';
import { useT } from '@/lib/i18n';
import { api } from '@/lib/api';
import { CustomSelect } from '@/components/CustomSelect';

interface AdminFeedbackItem {
  id: string;
  type: string;
  senderName: string;
  senderEmail?: string | null;
  subject: string;
  cuisine?: string | null;
  category?: string | null;
  message: string;
  referenceUrl?: string | null;
  status: 'NEW' | 'REVIEWED' | 'APPROVED';
  createdAt: string;
}

export default function Admin() {
  const { t, locale, getCategoryLabel, getCuisineLabel, getDifficultyLabel } = useT();
  const isVi = locale === 'vi';
  const [items, setItems] = useState<Recipe[]>(initialRecipes);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'recipes' | 'categories' | 'users' | 'feedback'>('recipes');
  const [feedbackItems, setFeedbackItems] = useState<AdminFeedbackItem[]>([]);
  const [feedbackError, setFeedbackError] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    if (activeTab !== 'feedback') return;
    setFeedbackError('');
    api<{ items: AdminFeedbackItem[] }>('/feedback')
      .then((res) => setFeedbackItems(res.items || []))
      .catch(() =>
        setFeedbackError(
          isVi
            ? 'Cần đăng nhập tài khoản ADMIN để xem danh sách góp ý từ cơ sở dữ liệu.'
            : 'ADMIN login required to load user feedback from database.',
        ),
      );
  }, [activeTab, isVi]);

  async function handleFeedbackStatus(id: string, status: 'NEW' | 'REVIEWED' | 'APPROVED') {
    try {
      await api(`/feedback/${id}`, { method: 'PATCH', body: { status } });
      setFeedbackItems((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
    } catch {
      // ignore
    }
  }

  // New Recipe Form State
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<string>('Main');
  const [newCuisine, setNewCuisine] = useState<string>('Vietnamese');
  const [newTime, setNewTime] = useState<number>(25);
  const [newDifficulty, setNewDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');

  const filteredRecipes = items.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  function handleCreateRecipe(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;

    const slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newRecipe: Recipe = {
      slug,
      name: newName.trim(),
      description: newDesc.trim() || 'A delicious home-cooked dish.',
      category: newCategory,
      cuisine: newCuisine,
      difficulty: newDifficulty,
      time: Number(newTime) || 20,
      rating: 5.0,
      servings: 2,
      image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
      tags: ['new', 'editorial'],
      ingredients: [
        { name: 'Fresh local herbs', amount: 1, unit: 'handful' },
        { name: 'Sea salt & pepper', amount: 1, unit: 'pinch' },
      ],
      steps: [
        {
          instruction: 'Prep fresh ingredients and preheat cooking surface.',
          duration: 5,
          image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
        },
        {
          instruction: 'Cook with care and season to taste before serving.',
          duration: 15,
          image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
        },
      ],
    };

    setItems([newRecipe, ...items]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewDesc('');
  }

  function handleDeleteRecipe(slug: string) {
    if (confirm(t('admin.deleteConfirm'))) {
      setItems(items.filter((r) => r.slug !== slug));
    }
  }

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Editorial Header */}
        <section style={{ marginBottom: 36 }}>
          <div className="eyebrow" style={{ color: 'var(--ink)' }}>
            {t('admin.pageEyebrow')}
          </div>
          <h1 className="serif" style={{ margin: '8px 0 10px' }}>
            {t('admin.pageTitle')}
          </h1>
          <p className="muted" style={{ maxWidth: 640, fontSize: 17, margin: 0 }}>
            {t('admin.pageSubtitle')}
          </p>
        </section>

        {/* Studio Metric Cards */}
        <div className="admin-grid" style={{ marginBottom: 36 }}>
          <div className="stat">
            <span>{t('admin.statRecipes')}</span>
            <strong>{items.length}</strong>
            <div style={{ fontSize: 12, color: 'var(--green)', marginTop: 4, fontWeight: 600 }}>
              {t('admin.statRecipesGrowth')}
            </div>
          </div>

          <div className="stat">
            <span>{t('admin.statCategories')}</span>
            <strong>{categories.length - 1}</strong>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
              {t('admin.statCategoriesList')}
            </div>
          </div>

          <div className="stat">
            <span>{t('admin.statUsers')}</span>
            <strong>248</strong>
            <div style={{ fontSize: 12, color: 'var(--green)', marginTop: 4, fontWeight: 600 }}>
              {t('admin.statUsersGrowth')}
            </div>
          </div>

          <div className="stat">
            <span>{t('admin.statAI')}</span>
            <strong>1,420</strong>
            <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4, fontWeight: 600 }}>
              {t('admin.statAIGrowth')}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
          <button
            type="button"
            className={`btn ${activeTab === 'recipes' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('recipes')}
            style={{ height: 40, fontSize: 14, padding: '0 18px' }}
          >
            <BookOpen size={16} />
            <span>{t('admin.tabRecipes')} ({items.length})</span>
          </button>

          <button
            type="button"
            className={`btn ${activeTab === 'categories' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('categories')}
            style={{ height: 40, fontSize: 14, padding: '0 18px' }}
          >
            <SlidersHorizontal size={16} />
            <span>{t('admin.tabCategories')}</span>
          </button>

          <button
            type="button"
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('users')}
            style={{ height: 40, fontSize: 14, padding: '0 18px' }}
          >
            <Users size={16} />
            <span>{t('admin.tabUsers')}</span>
          </button>

          <button
            type="button"
            className={`btn ${activeTab === 'feedback' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('feedback')}
            style={{ height: 40, fontSize: 14, padding: '0 18px' }}
          >
            <MessageSquarePlus size={16} />
            <span>{isVi ? 'Góp ý & Đề xuất' : 'Feedback & Suggestions'}</span>
          </button>
        </div>

        {/* Tab 1: Recipe Management */}
        {activeTab === 'recipes' && (
          <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
            <div className="split" style={{ marginBottom: 20 }}>
              <div>
                <h2 className="serif" style={{ fontSize: 24, margin: 0 }}>
                  {t('admin.recipesTitle')}
                </h2>
                <p className="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>
                  {t('admin.recipesSubtitle')}
                </p>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsAddModalOpen(true)}
                style={{ gap: 6 }}
              >
                <Plus size={17} />
                <span>{t('admin.addRecipe')}</span>
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div style={{ position: 'relative', marginBottom: 20 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--muted)',
                }}
              />
              <input
                className="field"
                style={{ paddingLeft: 42, height: 44, fontSize: 14 }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('admin.searchPlaceholder')}
              />
            </div>

            {/* Recipe Table */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {filteredRecipes.map((recipe) => (
                <div
                  key={recipe.slug}
                  className="split"
                  style={{
                    padding: '14px 0',
                    borderBottom: '1px solid var(--line-light)',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <img
                      src={recipe.image}
                      alt={recipe.name}
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: 'var(--radius-sm)',
                        objectFit: 'cover',
                      }}
                    />
                    <div>
                      <strong style={{ display: 'block', fontSize: 16 }}>{recipe.name}</strong>
                      <span className="muted" style={{ fontSize: 13 }}>
                        {getCategoryLabel(recipe.category)} · {getCuisineLabel(recipe.cuisine)} · {recipe.time} {t('common.min')} · {getDifficultyLabel(recipe.difficulty)}
                      </span>
                    </div>
                  </div>

                  <div className="toolbar" style={{ gap: 8 }}>
                    <Link
                      to={`/recipes/${recipe.slug}`}
                      className="icon-btn"
                      aria-label={`${t('admin.viewLive')}: ${recipe.name}`}
                      title={t('admin.viewLive')}
                      style={{ width: 36, height: 36 }}
                    >
                      <ExternalLink size={15} />
                    </Link>

                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => alert(t('admin.editReadyAlert', { name: recipe.name }))}
                      aria-label={`${t('admin.editRecipe')}: ${recipe.name}`}
                      title={t('admin.editRecipe')}
                      style={{ width: 36, height: 36 }}
                    >
                      <Edit3 size={15} />
                    </button>

                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleDeleteRecipe(recipe.slug)}
                      aria-label={`${t('admin.deleteRecipe')}: ${recipe.name}`}
                      title={t('admin.deleteRecipe')}
                      style={{ width: 36, height: 36 }}
                    >
                      <Trash2 size={15} style={{ color: 'var(--accent)' }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: User Feedback & Recipe Suggestions */}
        {activeTab === 'feedback' && (
          <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
            <h2 className="serif" style={{ fontSize: 24, margin: '0 0 16px' }}>
              {isVi ? 'Góp ý & Đề xuất công thức từ người dùng' : 'User Feedback & Recipe Suggestions'}
            </h2>
            {feedbackError && (
              <p style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 600 }}>{feedbackError}</p>
            )}
            {!feedbackError && feedbackItems.length === 0 && (
              <p className="muted" style={{ fontSize: 14 }}>
                {isVi ? 'Chưa có góp ý hay đề xuất nào.' : 'No feedback or suggestions yet.'}
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {feedbackItems.map((fb) => (
                <div
                  key={fb.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: 'var(--paper-soft)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <div className="split" style={{ marginBottom: 6, gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: fb.type === 'recipe_suggestion' ? 'var(--accent-soft)' : 'var(--green-soft)',
                          color: fb.type === 'recipe_suggestion' ? 'var(--accent)' : 'var(--green)',
                        }}
                      >
                        {fb.type === 'recipe_suggestion'
                          ? isVi
                            ? 'Đề xuất món'
                            : 'Recipe Suggestion'
                          : isVi
                            ? 'Góp ý web'
                            : 'Web Feedback'}
                      </span>
                      <strong style={{ fontSize: 15 }}>{fb.subject}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['NEW', 'REVIEWED', 'APPROVED'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleFeedbackStatus(fb.id, st)}
                          className={`chip ${fb.status === st ? 'active' : ''}`}
                          style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.5, color: 'var(--ink-light)' }}>
                    {fb.message}
                  </p>
                  <div className="muted" style={{ fontSize: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span>
                      {isVi ? 'Người gửi:' : 'From:'} {fb.senderName}
                      {fb.senderEmail ? ` (${fb.senderEmail})` : ''}
                    </span>
                    {fb.category && <span>{fb.category}</span>}
                    {fb.cuisine && <span>{fb.cuisine}</span>}
                    {fb.referenceUrl && (
                      <a href={fb.referenceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                        {isVi ? 'Link tham khảo' : 'Reference'}
                      </a>
                    )}
                    <span>{new Date(fb.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-US')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Categories */}
        {activeTab === 'categories' && (
          <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
            <h2 className="serif" style={{ fontSize: 24, margin: '0 0 16px' }}>
              {t('admin.categoriesTitle')}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {categories.filter((c) => c !== 'All').map((cat) => {
                const count = items.filter((r) => r.category === cat).length;
                return (
                  <div
                    key={cat}
                    className="split"
                    style={{
                      padding: '16px',
                      backgroundColor: 'var(--paper-soft)',
                      borderRadius: 'var(--radius)',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 16 }}>{getCategoryLabel(cat)}</strong>
                      <span className="muted" style={{ marginLeft: 12, fontSize: 14 }}>
                        {t('admin.publishedCount', { count })}
                      </span>
                    </div>

                    <Link
                      to={`/recipes?category=${cat}`}
                      className="btn btn-ghost"
                      style={{ height: 36, fontSize: 13 }}
                    >
                      <span>{t('admin.viewCategoryPage')}</span>
                      <ExternalLink size={14} />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: User Feedback & Recipe Suggestions */}
        {activeTab === 'feedback' && (
          <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
            <h2 className="serif" style={{ fontSize: 24, margin: '0 0 16px' }}>
              {isVi ? 'Góp ý & Đề xuất công thức từ người dùng' : 'User Feedback & Recipe Suggestions'}
            </h2>
            {feedbackError && (
              <p style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 600 }}>{feedbackError}</p>
            )}
            {!feedbackError && feedbackItems.length === 0 && (
              <p className="muted" style={{ fontSize: 14 }}>
                {isVi ? 'Chưa có góp ý hay đề xuất nào.' : 'No feedback or suggestions yet.'}
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {feedbackItems.map((fb) => (
                <div
                  key={fb.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: 'var(--paper-soft)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <div className="split" style={{ marginBottom: 6, gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: fb.type === 'recipe_suggestion' ? 'var(--accent-soft)' : 'var(--green-soft)',
                          color: fb.type === 'recipe_suggestion' ? 'var(--accent)' : 'var(--green)',
                        }}
                      >
                        {fb.type === 'recipe_suggestion'
                          ? isVi
                            ? 'Đề xuất món'
                            : 'Recipe Suggestion'
                          : isVi
                            ? 'Góp ý web'
                            : 'Web Feedback'}
                      </span>
                      <strong style={{ fontSize: 15 }}>{fb.subject}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['NEW', 'REVIEWED', 'APPROVED'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleFeedbackStatus(fb.id, st)}
                          className={`chip ${fb.status === st ? 'active' : ''}`}
                          style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.5, color: 'var(--ink-light)' }}>
                    {fb.message}
                  </p>
                  <div className="muted" style={{ fontSize: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span>
                      {isVi ? 'Người gửi:' : 'From:'} {fb.senderName}
                      {fb.senderEmail ? ` (${fb.senderEmail})` : ''}
                    </span>
                    {fb.category && <span>{fb.category}</span>}
                    {fb.cuisine && <span>{fb.cuisine}</span>}
                    {fb.referenceUrl && (
                      <a href={fb.referenceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                        {isVi ? 'Link tham khảo' : 'Reference'}
                      </a>
                    )}
                    <span>{new Date(fb.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-US')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Users */}
        {activeTab === 'users' && (
          <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
            <h2 className="serif" style={{ fontSize: 24, margin: '0 0 16px' }}>
              {t('admin.usersTitle')}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { name: 'Caro Nguyen', email: 'caro@cookiva.studio', role: t('admin.roles.headCook'), joined: 'Oct 2026' },
                { name: 'Liam Takahashi', email: 'liam@cookiva.studio', role: t('admin.roles.editorialChef'), joined: 'Sep 2026' },
                { name: 'Elena Rossi', email: 'elena@cookiva.studio', role: t('admin.roles.recipeReviewer'), joined: 'Aug 2026' },
              ].map((user) => (
                <div
                  key={user.email}
                  className="split"
                  style={{
                    padding: '14px',
                    borderBottom: '1px solid var(--line-light)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        backgroundColor: 'var(--paper-warm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: 'var(--ink)',
                      }}
                    >
                      {user.name[0]}
                    </div>
                    <div>
                      <strong style={{ display: 'block', fontSize: 15 }}>{user.name}</strong>
                      <span className="muted" style={{ fontSize: 13 }}>
                        {user.email} · {user.role}
                      </span>
                    </div>
                  </div>

                  <span className="chip" style={{ fontSize: 12, minHeight: 28, padding: '0 10px' }}>
                    {t('admin.joinedLabel')} {user.joined}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: User Feedback & Recipe Suggestions */}
        {activeTab === 'feedback' && (
          <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
            <h2 className="serif" style={{ fontSize: 24, margin: '0 0 16px' }}>
              {isVi ? 'Góp ý & Đề xuất công thức từ người dùng' : 'User Feedback & Recipe Suggestions'}
            </h2>
            {feedbackError && (
              <p style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 600 }}>{feedbackError}</p>
            )}
            {!feedbackError && feedbackItems.length === 0 && (
              <p className="muted" style={{ fontSize: 14 }}>
                {isVi ? 'Chưa có góp ý hay đề xuất nào.' : 'No feedback or suggestions yet.'}
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {feedbackItems.map((fb) => (
                <div
                  key={fb.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: 'var(--paper-soft)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <div className="split" style={{ marginBottom: 6, gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: fb.type === 'recipe_suggestion' ? 'var(--accent-soft)' : 'var(--green-soft)',
                          color: fb.type === 'recipe_suggestion' ? 'var(--accent)' : 'var(--green)',
                        }}
                      >
                        {fb.type === 'recipe_suggestion'
                          ? isVi
                            ? 'Đề xuất món'
                            : 'Recipe Suggestion'
                          : isVi
                            ? 'Góp ý web'
                            : 'Web Feedback'}
                      </span>
                      <strong style={{ fontSize: 15 }}>{fb.subject}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['NEW', 'REVIEWED', 'APPROVED'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleFeedbackStatus(fb.id, st)}
                          className={`chip ${fb.status === st ? 'active' : ''}`}
                          style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.5, color: 'var(--ink-light)' }}>
                    {fb.message}
                  </p>
                  <div className="muted" style={{ fontSize: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span>
                      {isVi ? 'Người gửi:' : 'From:'} {fb.senderName}
                      {fb.senderEmail ? ` (${fb.senderEmail})` : ''}
                    </span>
                    {fb.category && <span>{fb.category}</span>}
                    {fb.cuisine && <span>{fb.cuisine}</span>}
                    {fb.referenceUrl && (
                      <a href={fb.referenceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                        {isVi ? 'Link tham khảo' : 'Reference'}
                      </a>
                    )}
                    <span>{new Date(fb.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-US')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Recipe Modal */}
        {isAddModalOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(31, 29, 27, 0.6)',
              backdropFilter: 'blur(4px)',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <div
              style={{
                backgroundColor: 'var(--paper)',
                borderRadius: 'var(--radius-lg)',
                maxWidth: 540,
                width: '100%',
                padding: '32px',
                boxShadow: 'var(--shadow-lg)',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <div className="split" style={{ marginBottom: 20 }}>
                <h3 className="serif" style={{ margin: 0, fontSize: 24 }}>
                  {t('admin.modalTitle')}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="icon-btn"
                  style={{ width: 34, height: 34 }}
                >
                  <X size={16} />
                </button>
              </div>

              <form className="form-stack" onSubmit={handleCreateRecipe}>
                <label>
                  <span>{t('admin.recipeTitle')}</span>
                  <input
                    className="field"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={t('admin.recipeTitlePlaceholder')}
                    required
                  />
                </label>

                <label>
                  <span>{t('admin.descLabel')}</span>
                  <textarea
                    className="field"
                    style={{ height: 80, padding: '10px 14px' }}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder={t('admin.descPlaceholder')}
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <label>
                    <span>{t('admin.categoryLabel')}</span>
                    <CustomSelect
                      value={newCategory}
                      onChange={setNewCategory}
                      height={48}
                      fontSize={15}
                      options={categories
                        .filter((c) => c !== 'All')
                        .map((c) => ({ value: c, label: getCategoryLabel(c) }))}
                    />
                  </label>

                  <label>
                    <span>{t('admin.cuisineLabel')}</span>
                    <CustomSelect
                      value={newCuisine}
                      onChange={setNewCuisine}
                      height={48}
                      fontSize={15}
                      options={cuisines
                        .filter((c) => c !== 'All')
                        .map((c) => ({ value: c, label: getCuisineLabel(c) }))}
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <label>
                    <span>{t('admin.timeLabel')}</span>
                    <input
                      type="number"
                      className="field"
                      value={newTime}
                      onChange={(e) => setNewTime(Number(e.target.value))}
                      min={1}
                      max={360}
                    />
                  </label>

                  <label>
                    <span>{t('admin.difficultyLabel')}</span>
                    <CustomSelect
                      value={newDifficulty}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      onChange={(val) => setNewDifficulty(val as any)}
                      height={48}
                      fontSize={15}
                      options={[
                        { value: 'Easy', label: t('common.easy') },
                        { value: 'Medium', label: t('common.medium') },
                        { value: 'Hard', label: t('common.hard') },
                      ]}
                    />
                  </label>
                </div>

                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setIsAddModalOpen(false)}
                  >
                    {t('common.cancel')}
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {t('admin.publishRecipe')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tab 4: User Feedback & Recipe Suggestions */}
        {activeTab === 'feedback' && (
          <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
            <h2 className="serif" style={{ fontSize: 24, margin: '0 0 16px' }}>
              {isVi ? 'Góp ý & Đề xuất công thức từ người dùng' : 'User Feedback & Recipe Suggestions'}
            </h2>
            {feedbackError && (
              <p style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 600 }}>{feedbackError}</p>
            )}
            {!feedbackError && feedbackItems.length === 0 && (
              <p className="muted" style={{ fontSize: 14 }}>
                {isVi ? 'Chưa có góp ý hay đề xuất nào.' : 'No feedback or suggestions yet.'}
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {feedbackItems.map((fb) => (
                <div
                  key={fb.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: 'var(--paper-soft)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <div className="split" style={{ marginBottom: 6, gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: fb.type === 'recipe_suggestion' ? 'var(--accent-soft)' : 'var(--green-soft)',
                          color: fb.type === 'recipe_suggestion' ? 'var(--accent)' : 'var(--green)',
                        }}
                      >
                        {fb.type === 'recipe_suggestion'
                          ? isVi
                            ? 'Đề xuất món'
                            : 'Recipe Suggestion'
                          : isVi
                            ? 'Góp ý web'
                            : 'Web Feedback'}
                      </span>
                      <strong style={{ fontSize: 15 }}>{fb.subject}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['NEW', 'REVIEWED', 'APPROVED'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleFeedbackStatus(fb.id, st)}
                          className={`chip ${fb.status === st ? 'active' : ''}`}
                          style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.5, color: 'var(--ink-light)' }}>
                    {fb.message}
                  </p>
                  <div className="muted" style={{ fontSize: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span>
                      {isVi ? 'Người gửi:' : 'From:'} {fb.senderName}
                      {fb.senderEmail ? ` (${fb.senderEmail})` : ''}
                    </span>
                    {fb.category && <span>{fb.category}</span>}
                    {fb.cuisine && <span>{fb.cuisine}</span>}
                    {fb.referenceUrl && (
                      <a href={fb.referenceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                        {isVi ? 'Link tham khảo' : 'Reference'}
                      </a>
                    )}
                    <span>{new Date(fb.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-US')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
