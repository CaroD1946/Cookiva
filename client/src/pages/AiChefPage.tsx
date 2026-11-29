import { Link } from 'react-router-dom';
import { useState } from 'react';
import {
  ChefHat,
  Sparkles,
  Clock,
  Star,
  ArrowRight,
  Play,
  CheckCircle2,
  AlertCircle,
  Plus,
  Lock,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { cuisines } from '@/lib/data';
import { generateRecipeIdeas, ScoredRecipe } from '@/lib/services/ai';
import { CustomSelect } from '@/components/CustomSelect';
import { useT } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { ApiError } from '@/lib/api';

export default function AIChef() {
  const { t, locale, getCategoryLabel, getCuisineLabel, getDifficultyLabel } = useT();
  const { user, loading: authLoading } = useAuth();

  const quickPrompts =
    locale === 'vi'
      ? [
          'Trứng, cơm, hành lá',
          'Đùi gà, nước tương, gừng',
          'Mì Ý, trứng, phô mai pecorino',
          'Bánh mì, thịt heo, dưa leo, ngò',
          'Xương bò, bánh phở, hành tây, gừng',
        ]
      : [
          'Eggs, rice, scallions',
          'Chicken thighs, soy sauce, ginger',
          'Spaghetti, eggs, pecorino cheese',
          'Baguette, pork, cucumber, cilantro',
          'Beef bones, rice noodles, onion, ginger',
        ];

  const [ingredientsText, setIngredientsText] = useState(
    locale === 'vi' ? 'trứng, cà chua, thịt gà, phô mai' : 'eggs, tomato, chicken, cheese'
  );
  const [servings, setServings] = useState('2');
  const [time, setTime] = useState('30');
  const [difficulty, setDifficulty] = useState('All');
  const [cuisine, setCuisine] = useState('Any');
  const [diet, setDiet] = useState('Any');

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [results, setResults] = useState<ScoredRecipe[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [aiSource, setAiSource] = useState<'gemini' | 'local-fallback' | null>(null);
  const [authError, setAuthError] = useState('');

  const loadingMessages =
    locale === 'vi'
      ? [
          'Đang kết nối Gemini AI & phân tích nguyên liệu…',
          'Thiết kế công thức, định lượng & thời gian nấu…',
          'Hoàn thiện gợi ý ẩm thực cho căn bếp của bạn…',
        ]
      : [
          'Connecting to Gemini AI & analyzing your pantry…',
          'Designing recipes, ratios & cooking timings…',
          'Finalizing culinary recommendations for your kitchen…',
        ];

  async function runAISearch() {
    setLoading(true);
    setLoadingStep(0);
    setAuthError('');

    const stepInterval = setInterval(() => {
      setLoadingStep((s) => (s < loadingMessages.length - 1 ? s + 1 : s));
    }, 900);

    try {
      const response = await generateRecipeIdeas({
        ingredientsText,
        servings: Number(servings) || 2,
        time,
        difficulty,
        cuisine,
        diet,
        locale: locale === 'vi' ? 'vi' : 'en',
      });
      setResults(response.recipes);
      setModelUsed(response.modelUsed);
      setAiSource(response.source);
      setHasGenerated(true);
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : t('aiChef.memberOnlyTitle'));
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  }

  function applyPrompt(prompt: string) {
    setIngredientsText(prompt);
  }

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Editorial AI Chef Hero */}
        <section style={{ marginBottom: 36 }}>
          <div className="eyebrow" style={{ color: 'var(--accent)' }}>
            <Sparkles size={14} />
            <span>{t('aiChef.eyebrow')}</span>
          </div>

          <h1 className="serif" style={{ margin: '8px 0 12px' }}>
            {t('aiChef.headline').split('\n').map((line, i) => (
              <span key={i}>
                {line}
                {i === 0 && <br />}
              </span>
            ))}
          </h1>

          <p className="muted" style={{ maxWidth: 640, fontSize: 17, margin: 0 }}>
            {t('aiChef.subheadline')}
          </p>
        </section>

        {authLoading ? (
          <div className="panel" style={{ backgroundColor: 'var(--paper)', textAlign: 'center', padding: '56px 24px' }}>
            <div className="muted">{t('common.loading')}</div>
          </div>
        ) : !user ? (
          <div
            className="panel"
            style={{
              backgroundColor: 'var(--paper)',
              maxWidth: 640,
              margin: '0 auto',
              padding: '44px 32px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 18,
              }}
            >
              <Lock size={28} />
            </div>
            <div className="eyebrow" style={{ justifyContent: 'center', color: 'var(--accent)' }}>
              {t('aiChef.memberOnlyEyebrow')}
            </div>
            <h2 className="serif" style={{ fontSize: 30, margin: '8px 0 12px' }}>
              {t('aiChef.memberOnlyTitle')}
            </h2>
            <p className="muted" style={{ maxWidth: 480, margin: '0 auto 28px', lineHeight: 1.6, fontSize: 16 }}>
              {t('aiChef.memberOnlyDesc')}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary" style={{ minHeight: 46, padding: '0 22px', fontSize: 15 }}>
                <UserPlus size={17} />
                <span>{t('aiChef.memberOnlyRegisterBtn')}</span>
              </Link>
              <Link to="/login" className="btn btn-ghost" style={{ minHeight: 46, padding: '0 22px', fontSize: 15 }}>
                <LogIn size={17} />
                <span>{t('aiChef.memberOnlyLoginBtn')}</span>
              </Link>
            </div>
          </div>
        ) : (
        /* AI Kitchen Studio Layout */
        <div className="ai-layout">
          {/* Left: Input & Preferences Panel */}
          <aside className="ai-card">
            <h2 className="serif" style={{ fontSize: 22, margin: '0 0 16px' }}>
              {t('aiChef.panelTitle')}
            </h2>

            <div className="form-stack">
              <label>
                <span>{t('aiChef.ingredientsLabel')}</span>
                <textarea
                  className="field"
                  style={{
                    height: 100,
                    padding: '12px 14px',
                    lineHeight: 1.5,
                    resize: 'vertical',
                  }}
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder={t('aiChef.ingredientsPlaceholder')}
                />
              </label>

              {/* Quick Inspiration Prompts */}
              <div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: 'var(--muted)',
                  }}
                >
                  {t('aiChef.quickCombos')}
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  {quickPrompts.slice(0, 3).map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => applyPrompt(prompt)}
                      style={{
                        textAlign: 'left',
                        fontSize: 13,
                        padding: '6px 10px',
                        backgroundColor: 'var(--paper-soft)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--ink-light)',
                        border: '1px solid var(--line-light)',
                        transition: 'background var(--t)',
                      }}
                    >
                      <Plus size={12} style={{ display: 'inline', marginRight: 4 }} />
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preference Controls */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <label>
                  <span>{t('aiChef.servingsLabel')}</span>
                  <CustomSelect
                    value={servings}
                    onChange={setServings}
                    height={48}
                    fontSize={15}
                    options={[
                      { value: '1', label: t('aiChef.serving1') },
                      { value: '2', label: t('aiChef.serving2') },
                      { value: '4', label: t('aiChef.serving4') },
                      { value: '6', label: t('aiChef.serving6') },
                    ]}
                  />
                </label>

                <label>
                  <span>{t('aiChef.timeLabel')}</span>
                  <CustomSelect
                    value={time}
                    onChange={setTime}
                    height={48}
                    fontSize={15}
                    options={[
                      { value: '15', label: `15 ${t('common.min')}` },
                      { value: '30', label: `30 ${t('common.min')}` },
                      { value: '60', label: `60 ${t('common.min')}` },
                      { value: 'Any', label: t('aiChef.anyTime') },
                    ]}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <label>
                  <span>{t('aiChef.cuisineLabel')}</span>
                  <CustomSelect
                    value={cuisine}
                    onChange={setCuisine}
                    height={48}
                    fontSize={15}
                    options={[
                      { value: 'Any', label: t('aiChef.anyCuisine') },
                      ...cuisines
                        .filter((c) => c !== 'All')
                        .map((c) => ({ value: c, label: getCuisineLabel(c) })),
                    ]}
                  />
                </label>

                <label>
                  <span>{t('aiChef.difficultyLabel')}</span>
                  <CustomSelect
                    value={difficulty}
                    onChange={setDifficulty}
                    height={48}
                    fontSize={15}
                    options={[
                      { value: 'All', label: t('recipes.anySkill') },
                      { value: 'Easy', label: t('aiChef.beginner') },
                      { value: 'Medium', label: t('aiChef.intermediate') },
                    ]}
                  />
                </label>
              </div>

              <label>
                <span>{t('aiChef.dietLabel')}</span>
                <CustomSelect
                  value={diet}
                  onChange={setDiet}
                  height={48}
                  fontSize={15}
                  options={[
                    { value: 'Any', label: t('aiChef.anyDiet') },
                    { value: 'Vegetarian', label: t('aiChef.dietVegetarian') },
                    { value: 'High Protein', label: t('aiChef.dietHighProtein') },
                  ]}
                />
              </label>

              {/* Submit Button */}
              <button
                type="button"
                className="btn btn-primary"
                onClick={runAISearch}
                disabled={loading}
                style={{ height: 50, fontSize: 16, marginTop: 8 }}
              >
                {loading ? (
                  <>
                    <Sparkles size={18} style={{ animation: 'spin 2s linear infinite' }} />
                    <span>{t('aiChef.generatingBtn')}</span>
                  </>
                ) : (
                  <>
                    <ChefHat size={18} />
                    <span>{t('aiChef.generateBtn')}</span>
                  </>
                )}
              </button>
            </div>
          </aside>

          {/* Right: Results / Reasoning Area */}
          <div>
            {loading ? (
              <div
                className="ai-card"
                style={{
                  textAlign: 'center',
                  padding: '72px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'floatSubtle 1.8s ease-in-out infinite',
                  }}
                >
                  <ChefHat size={32} />
                </div>
                <h3 className="serif" style={{ margin: 0, fontSize: 24 }}>
                  {t('aiChef.thinkingTitle')}
                </h3>
                <p className="muted" style={{ margin: 0, fontSize: 16 }}>
                  {loadingMessages[loadingStep]}
                </p>
              </div>
            ) : hasGenerated && results.length > 0 ? (
              <div>
                {/* Chef Reasoning Brief */}
                <div
                  className="ai-card"
                  style={{
                    marginBottom: 28,
                    borderLeft: '4px solid var(--green)',
                    backgroundColor: 'var(--paper)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div className="eyebrow" style={{ color: 'var(--green)' }}>
                      {t('aiChef.reasoningEyebrow')}
                    </div>
                    {modelUsed && (
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: aiSource === 'gemini' ? 'var(--green-soft)' : 'var(--paper-warm)',
                          color: aiSource === 'gemini' ? 'var(--green)' : 'var(--muted)',
                          border: `1px solid ${aiSource === 'gemini' ? 'var(--green-border)' : 'var(--line)'}`,
                        }}
                      >
                        {aiSource === 'gemini' ? `✨ Gemini · ${modelUsed}` : 'Local Fallback'}
                      </span>
                    )}
                  </div>
                  <h3 className="serif" style={{ fontSize: 24, margin: '6px 0 8px' }}>
                    {t('aiChef.reasoningTitle')}
                  </h3>
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15, lineHeight: 1.6 }}>
                    {t('aiChef.reasoningDesc', {
                      ingredients: ingredientsText,
                      count: results.length,
                    })}
                  </p>
                </div>

                {/* Scored Recipe Cards */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {results.map((recipe) => (
                    <div
                      key={recipe.slug}
                      style={{
                        backgroundColor: 'var(--paper)',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--radius)',
                        overflow: 'hidden',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'grid',
                        gridTemplateColumns: '280px 1fr',
                      }}
                    >
                      <div style={{ position: 'relative', minHeight: 220 }}>
                        <img
                          src={recipe.image}
                          alt={recipe.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            backgroundColor: 'var(--paper)',
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            border: '1px solid var(--line)',
                            fontSize: 12,
                            fontWeight: 700,
                            color: 'var(--ink)',
                          }}
                        >
                          {t('aiChef.pantryMatch', { pct: recipe.matchPercentage })}
                        </div>
                      </div>

                      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: 'var(--green)',
                              textTransform: 'uppercase',
                            }}
                          >
                            {getCuisineLabel(recipe.cuisine)} · {getCategoryLabel(recipe.category)}
                          </span>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 13,
                              fontWeight: 700,
                            }}
                          >
                            <Star size={13} fill="var(--gold)" color="var(--gold)" />
                            {recipe.rating.toFixed(1)}
                          </span>
                        </div>

                        <h3 className="serif" style={{ margin: '4px 0 8px', fontSize: 24 }}>
                          <Link to={`/recipes/${recipe.slug}`} style={{ color: 'inherit' }}>
                            {recipe.name}
                          </Link>
                        </h3>

                        <p
                          style={{
                            margin: '0 0 16px',
                            fontSize: 14,
                            color: 'var(--muted)',
                            lineHeight: 1.5,
                          }}
                        >
                          {recipe.description}
                        </p>

                        {/* Pantry Breakdown */}
                        <div
                          style={{
                            backgroundColor: 'var(--paper-warm)',
                            padding: '12px 14px',
                            borderRadius: 'var(--radius-sm)',
                            marginBottom: 20,
                          }}
                        >
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              color: 'var(--green)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              marginBottom: 4,
                            }}
                          >
                            <CheckCircle2 size={14} />
                            <span>
                              {t('aiChef.pantryInHand', {
                                count: recipe.matchedIngredients.length,
                              })}
                            </span>
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--ink)' }}>
                            {recipe.matchedIngredients.join(', ') || t('aiChef.pantryStaples')}
                          </div>

                          {recipe.missingIngredients.length > 0 && (
                            <div
                              style={{
                                marginTop: 8,
                                paddingTop: 8,
                                borderTop: '1px solid var(--line-light)',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 11,
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  color: 'var(--muted)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  marginBottom: 2,
                                }}
                              >
                                <AlertCircle size={13} />
                                <span>{t('aiChef.mayNeedToBuy')}</span>
                              </div>
                              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                                {recipe.missingIngredients.slice(0, 3).join(', ')}
                                {recipe.missingIngredients.length > 3 ? '...' : ''}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Card Actions */}
                        <div
                          style={{
                            marginTop: 'auto',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div className="meta">
                            <span className="meta-item">
                              <Clock size={14} /> {recipe.time} {t('common.min')}
                            </span>
                            <span className="meta-dot" />
                            <span className="meta-item">{getDifficultyLabel(recipe.difficulty)}</span>
                          </div>

                          <div style={{ display: 'flex', gap: 10 }}>
                            <Link
                              to={`/cooking/${recipe.slug}`}
                              className="btn btn-ghost"
                              style={{ fontSize: 13, minHeight: 38, padding: '0 14px' }}
                            >
                              <Play size={14} />
                              <span>{t('aiChef.cookBtn')}</span>
                            </Link>
                            <Link
                              to={`/recipes/${recipe.slug}`}
                              className="btn btn-primary"
                              style={{ fontSize: 13, minHeight: 38, padding: '0 16px' }}
                            >
                              <span>{t('aiChef.viewRecipeBtn')}</span>
                              <ArrowRight size={14} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : hasGenerated && results.length === 0 ? (
              <div className="empty">
                <ChefHat size={36} style={{ color: 'var(--muted)' }} />
                <h3 className="serif" style={{ fontSize: 26, margin: '8px 0' }}>
                  {t('aiChef.noExactTitle')}
                </h3>
                <p className="muted" style={{ maxWidth: 440, margin: '0 auto 20px', lineHeight: 1.6 }}>
                  {t('aiChef.noExactDesc')}
                </p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setIngredientsText(
                      locale === 'vi' ? 'trứng, cà chua, thịt gà' : 'eggs, tomato, chicken'
                    );
                    setCuisine('Any');
                    setTime('60');
                  }}
                >
                  {t('aiChef.resetIngredients')}
                </button>
              </div>
            ) : (
              <div
                className="empty"
                style={{
                  backgroundColor: 'var(--paper)',
                  padding: '64px 32px',
                  border: '1px solid var(--line)',
                }}
              >
                <div
                  className="empty-icon"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Sparkles size={30} />
                </div>
                <div className="eyebrow">{t('aiChef.emptyEyebrow')}</div>
                <h3 className="serif" style={{ fontSize: 28, margin: '6px 0 10px' }}>
                  {t('aiChef.emptyTitle')}
                </h3>
                <p className="muted" style={{ maxWidth: 460, margin: '0 auto 24px', lineHeight: 1.6 }}>
                  {t('aiChef.emptyDesc')}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={runAISearch}
                  style={{ gap: 8 }}
                >
                  <Sparkles size={17} />
                  <span>{t('aiChef.tryWithCurrent')}</span>
                </button>
              </div>
            )}
            {authError && (
              <div
                style={{
                  marginTop: 16,
                  padding: '12px 16px',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  borderRadius: 'var(--radius)',
                  fontSize: 14,
                }}
              >
                {authError}
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </main>
  );
}
