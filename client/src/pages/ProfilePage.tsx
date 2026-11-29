import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Heart,
  ShoppingBag,
  ChefHat,
  SlidersHorizontal,
  ArrowRight,
  Award,
  LogOut,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { FAVORITES_KEY, SHOPPING_KEY, PREFERENCES_KEY, readJson, writeJson } from '@/lib/storage';
import { recipes } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { useUnitSystem } from '@/contexts/UnitContext';
import type { UnitSystem } from '@/lib/units';

type Preferences = {
  metric: boolean;
  lowWaste: boolean;
  quickOnly: boolean;
  spicyOk: boolean;
};

export default function Profile() {
  const { t, getCuisineLabel } = useT();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { unitSystem, setUnitSystem } = useUnitSystem();
  const [loggingOut, setLoggingOut] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [shoppingCount, setShoppingCount] = useState(0);
  const [prefs, setPrefs] = useState<Preferences>({
    metric: true,
    lowWaste: true,
    quickOnly: false,
    spicyOk: true,
  });

  useEffect(() => {
    const favs = readJson<string[]>(FAVORITES_KEY, []);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const shop = readJson<any[]>(SHOPPING_KEY, []);
    const savedPrefs = readJson<Preferences>(PREFERENCES_KEY, {
      metric: true,
      lowWaste: true,
      quickOnly: false,
      spicyOk: true,
    });
    setFavoriteCount(favs.length);
    setShoppingCount(shop.filter((i) => !i.done).length);
    setPrefs(savedPrefs);
  }, []);

  function togglePref(key: keyof Preferences) {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    writeJson(PREFERENCES_KEY, next);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  // Cooking history demo items
  const historyRecipes = [recipes[0], recipes[3], recipes[4]];

  return (
    <main>
      <div className="container" style={{ padding: '36px 0 72px' }}>
        {/* Editorial Header */}
        <section
          style={{
            marginBottom: 36,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <div className="eyebrow" style={{ color: 'var(--green)' }}>
              {t('profile.pageEyebrow')}
            </div>
            <h1 className="serif" style={{ margin: '8px 0 10px' }}>
              {user
                ? t('profile.signedInTitle', { name: user.name.split(' ')[0] || user.name })
                : t('profile.guestTitle')}
            </h1>
            <p className="muted" style={{ maxWidth: 640, fontSize: 17, margin: 0 }}>
              {user ? t('profile.pageSubtitle') : t('profile.guestDesc')}
            </p>
          </div>

          {user ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleLogout}
              disabled={loggingOut}
              style={{
                borderColor: 'var(--accent-border)',
                color: 'var(--accent)',
                minHeight: 42,
                padding: '0 18px',
                fontSize: 14,
              }}
            >
              <LogOut size={16} />
              <span>{loggingOut ? t('auth.loggingOut') : t('profile.logoutBtn')}</span>
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/login" className="btn btn-primary" style={{ minHeight: 42, fontSize: 14 }}>
                <LogIn size={16} />
                <span>{t('profile.loginNow')}</span>
              </Link>
              <Link to="/register" className="btn btn-ghost" style={{ minHeight: 42, fontSize: 14 }}>
                <UserPlus size={16} />
                <span>{t('profile.registerNow')}</span>
              </Link>
            </div>
          )}
        </section>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)',
            gap: 32,
            alignItems: 'start',
          }}
        >
          {/* Main Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            {/* Profile Overview Card */}
            <div
              className="panel"
              style={{
                backgroundColor: 'var(--paper)',
                padding: '32px',
              }}
            >
              <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: '50%',
                    backgroundColor: 'var(--paper-warm)',
                    border: '2px solid var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--display)',
                    fontSize: 32,
                    color: 'var(--ink)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  {(user?.name || 'G').charAt(0).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h2 className="serif" style={{ margin: 0, fontSize: 26 }}>
                      {user ? user.name : t('profile.guestTitle')}
                    </h2>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        backgroundColor: 'var(--green-soft)',
                        color: 'var(--green)',
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Award size={13} />
                      <span>{user?.role === 'ADMIN' ? 'Admin' : t('profile.chefTag')}</span>
                    </span>
                  </div>

                  <p className="muted" style={{ margin: '4px 0 12px', fontSize: 14 }}>
                    {user ? `${user.email}${user.bio ? ` · ${user.bio}` : ''}` : t('profile.guestDesc')}
                  </p>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <span className="chip" style={{ fontSize: 12, minHeight: 28, padding: '0 10px' }}>
                      {t('profile.chips.vietnameseCuisine')}
                    </span>
                    <span className="chip" style={{ fontSize: 12, minHeight: 28, padding: '0 10px' }}>
                      {t('profile.chips.italianPastas')}
                    </span>
                    <span className="chip" style={{ fontSize: 12, minHeight: 28, padding: '0 10px' }}>
                      {t('profile.chips.highProtein')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Kitchen Milestones Strip */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 12,
                  marginTop: 28,
                  paddingTop: 24,
                  borderTop: '1px solid var(--line-light)',
                  textAlign: 'center',
                }}
              >
                <div>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: 24,
                      fontFamily: 'var(--display)',
                      color: 'var(--ink)',
                    }}
                  >
                    {favoriteCount}
                  </strong>
                  <span
                    className="muted"
                    style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}
                  >
                    {t('profile.statSaved')}
                  </span>
                </div>

                <div>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: 24,
                      fontFamily: 'var(--display)',
                      color: 'var(--ink)',
                    }}
                  >
                    {shoppingCount}
                  </strong>
                  <span
                    className="muted"
                    style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}
                  >
                    {t('profile.statGrocery')}
                  </span>
                </div>

                <div>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: 24,
                      fontFamily: 'var(--display)',
                      color: 'var(--ink)',
                    }}
                  >
                    8
                  </strong>
                  <span
                    className="muted"
                    style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}
                  >
                    {t('profile.statCooked')}
                  </span>
                </div>

                <div>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: 24,
                      fontFamily: 'var(--display)',
                      color: 'var(--ink)',
                    }}
                  >
                    14
                  </strong>
                  <span
                    className="muted"
                    style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}
                  >
                    {t('profile.statAI')}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Cooking History */}
            <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
              <div className="split" style={{ marginBottom: 20 }}>
                <h3 className="serif" style={{ margin: 0, fontSize: 22 }}>
                  {t('profile.recentTitle')}
                </h3>
                <Link to="/recipes" className="muted" style={{ fontSize: 14 }}>
                  {t('profile.recentBrowse')}
                </Link>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {historyRecipes.map((r) => (
                  <Link
                    key={r.slug}
                    to={`/recipes/${r.slug}`}
                    className="split"
                    style={{
                      padding: '12px 14px',
                      backgroundColor: 'var(--paper-soft)',
                      borderRadius: 'var(--radius)',
                      textDecoration: 'none',
                      color: 'inherit',
                      transition: 'background var(--t)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <img
                        src={r.image}
                        alt={r.name}
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: 'var(--radius-sm)',
                          objectFit: 'cover',
                        }}
                      />
                      <div>
                        <strong style={{ display: 'block', fontSize: 16 }}>{r.name}</strong>
                        <span className="muted" style={{ fontSize: 13 }}>
                          {getCuisineLabel(r.cuisine)} · {r.time} {t('common.min')} · {t('profile.recentMadeRecently')}
                        </span>
                      </div>
                    </div>

                    <ArrowRight size={16} style={{ color: 'var(--muted)' }} />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Preferences & Fast Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Kitchen Preferences Card */}
            <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <SlidersHorizontal size={18} style={{ color: 'var(--accent)' }} />
                <h3 className="serif" style={{ margin: 0, fontSize: 20 }}>
                  {t('profile.prefsTitle')}
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ paddingBottom: 12, borderBottom: '1px solid var(--line-light)' }}>
                  <strong style={{ display: 'block', fontSize: 14, marginBottom: 2 }}>
                    {t('recipe.units.label')}
                  </strong>
                  <span className="muted" style={{ display: 'block', fontSize: 12, marginBottom: 10 }}>
                    {t('profile.prefMetricDesc')}
                  </span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(
                      [
                        { value: 'original', label: t('recipe.units.original') },
                        { value: 'metric', label: t('recipe.units.metric') },
                        { value: 'imperial', label: t('recipe.units.imperial') },
                      ] as Array<{ value: UnitSystem; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setUnitSystem(opt.value)}
                        className={`chip ${unitSystem === opt.value ? 'active' : ''}`}
                        style={{ minHeight: 32, padding: '0 12px', fontSize: 12 }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <div>
                    <strong style={{ display: 'block', fontSize: 14 }}>
                      {t('profile.prefWasteTitle')}
                    </strong>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {t('profile.prefWasteDesc')}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.lowWaste}
                    onChange={() => togglePref('lowWaste')}
                    style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
                  />
                </label>

                <label
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <div>
                    <strong style={{ display: 'block', fontSize: 14 }}>
                      {t('profile.prefSpicyTitle')}
                    </strong>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {t('profile.prefSpicyDesc')}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.spicyOk}
                    onChange={() => togglePref('spicyOk')}
                    style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
                  />
                </label>
              </div>
            </div>

            {/* Quick Hub Links */}
            <div className="panel" style={{ backgroundColor: 'var(--paper)' }}>
              <h3 className="serif" style={{ margin: '0 0 16px', fontSize: 20 }}>
                {t('profile.notebookTitle')}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link
                  to="/favorites"
                  className="btn btn-ghost"
                  style={{ justifyContent: 'space-between', width: '100%', fontSize: 14 }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Heart size={16} style={{ color: 'var(--accent)' }} />
                    <span>{t('profile.notebookSaved')}</span>
                  </span>
                  <span className="chip" style={{ minHeight: 24, padding: '0 8px', fontSize: 12 }}>
                    {favoriteCount}
                  </span>
                </Link>

                <Link
                  to="/shopping-list"
                  className="btn btn-ghost"
                  style={{ justifyContent: 'space-between', width: '100%', fontSize: 14 }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <ShoppingBag size={16} style={{ color: 'var(--green)' }} />
                    <span>{t('profile.notebookShopping')}</span>
                  </span>
                  <span className="chip" style={{ minHeight: 24, padding: '0 8px', fontSize: 12 }}>
                    {shoppingCount}
                  </span>
                </Link>

                <Link
                  to="/ai-chef"
                  className="btn btn-ghost"
                  style={{ justifyContent: 'space-between', width: '100%', fontSize: 14 }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <ChefHat size={16} style={{ color: 'var(--gold)' }} />
                    <span>{t('profile.notebookAI')}</span>
                  </span>
                  <ArrowRight size={14} />
                </Link>

                <Link
                  to="/admin"
                  className="btn btn-ghost"
                  style={{
                    justifyContent: 'space-between',
                    width: '100%',
                    fontSize: 14,
                    marginTop: 8,
                    borderColor: 'var(--line)',
                  }}
                >
                  <span className="muted">{t('profile.notebookAdmin')}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
