import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Heart,
  Search,
  User,
  ChefHat,
  BookOpen,
  ShoppingBag,
  Home,
  Sparkles,
  X,
  Clock,
  LogOut,
  LogIn,
  UserPlus,
  Shield,
  Scale,
  MessageSquarePlus,
} from 'lucide-react';
import { FAVORITES_KEY, readJson } from '@/lib/storage';
import { recipes, getLocalizedRecipe } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { useUnitSystem } from '@/contexts/UnitContext';
import type { UnitSystem } from '@/lib/units';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, locale, getCuisineLabel } = useT();
  const { user, logout } = useAuth();
  const { unitSystem, setUnitSystem } = useUnitSystem();
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [searchFocused, setSearchFocused] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paramSearch = searchParams.get('search');
    if (paramSearch !== null) {
      setSearchQuery(paramSearch);
    } else if (pathname !== '/recipes') {
      setSearchQuery('');
    }
  }, [searchParams, pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const updateCount = () => {
      const favs = readJson<string[]>(FAVORITES_KEY, []);
      setFavoriteCount(favs.length);
    };
    updateCount();
    window.addEventListener('storage', updateCount);
    window.addEventListener('favorites-updated', updateCount);
    return () => {
      window.removeEventListener('storage', updateCount);
      window.removeEventListener('favorites-updated', updateCount);
    };
  }, []);

  const quickMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return recipes
      .filter((r) => {
        const loc = getLocalizedRecipe(r, locale);
        return (
          loc.name.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          loc.ingredients.some((i) => i.name.toLowerCase().includes(q)) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(q))
        );
      })
      .slice(0, 5);
  }, [searchQuery, locale]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    searchInputRef.current?.blur();
    if (q) {
      navigate(`/recipes?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/recipes');
    }
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        {/* Brand */}
        <Link to="/" className="brand" aria-label="Cookiva Home" style={{ flexShrink: 0 }}>
          <img
            src="/cookiva-mark.png"
            alt=""
            aria-hidden="true"
            style={{ width: 32, height: 32, objectFit: 'contain', backgroundColor: 'transparent' }}
          />
          <span>Cookiva</span>
        </Link>

        {/* Primary Desktop Nav */}
        <nav className="nav-links" aria-label={t('nav.primaryNav')} style={{ flexShrink: 0 }}>
          <Link
            to="/recipes"
            aria-current={isActive(pathname, '/recipes') ? 'page' : undefined}
          >
            {t('nav.recipes')}
          </Link>
          <Link
            to="/categories"
            aria-current={isActive(pathname, '/categories') ? 'page' : undefined}
          >
            {t('nav.categories')}
          </Link>
          <Link
            to="/ingredients"
            aria-current={isActive(pathname, '/ingredients') ? 'page' : undefined}
          >
            {t('nav.ingredients')}
          </Link>
          <Link
            to="/ai-chef"
            aria-current={isActive(pathname, '/ai-chef') ? 'page' : undefined}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Sparkles size={14} style={{ color: 'var(--accent)' }} />
            <span>{t('nav.aiChef')}</span>
          </Link>
          <Link
            to="/shopping-list"
            aria-current={isActive(pathname, '/shopping-list') ? 'page' : undefined}
          >
            {t('nav.shoppingList')}
          </Link>
        </nav>

        {/* Compact Search Bar in gap — expands as overlay popup on focus, shrinks back on Enter */}
        <div className="nav-search" ref={searchWrapRef}>
          <div className={`nav-search-floating ${searchFocused ? 'is-expanded' : ''}`}>
            <form onSubmit={handleSearchSubmit} style={{ position: 'relative' }}>
              <Search
                size={18}
                style={{
                  position: 'absolute',
                  left: 15,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: searchFocused ? 'var(--accent)' : 'var(--muted)',
                  pointerEvents: 'none',
                  transition: 'color 0.2s',
                }}
              />
              <input
                ref={searchInputRef}
                type="text"
                className="nav-search-input"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchFocused(false);
                    searchInputRef.current?.blur();
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  setSearchFocused(true);
                  if (pathname === '/recipes') {
                    navigate(val.trim() ? `/recipes?search=${encodeURIComponent(val)}` : '/recipes', {
                      replace: true,
                    });
                  }
                }}
                placeholder={
                  searchFocused
                    ? t('recipes.searchPlaceholder')
                    : locale === 'vi'
                      ? 'Tìm món ăn...'
                      : 'Search recipes...'
                }
                aria-label={t('nav.searchRecipes')}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                    if (pathname === '/recipes') {
                      navigate('/recipes', { replace: true });
                    }
                  }}
                  aria-label={t('common.clearAll')}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 4,
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </form>

            {/* Instant Live Preview Dropdown */}
            {searchFocused && quickMatches.length > 0 && pathname !== '/recipes' && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  left: 0,
                  right: 0,
                  backgroundColor: 'var(--paper)',
                  border: '1px solid var(--line)',
                  borderRadius: 16,
                  boxShadow: 'var(--shadow-lg)',
                  padding: 8,
                  zIndex: 210,
                }}
              >
                {quickMatches.map((item) => {
                  const loc = getLocalizedRecipe(item, locale);
                  return (
                    <Link
                      key={item.slug}
                      to={`/recipes/${item.slug}`}
                      onClick={() => {
                        setSearchFocused(false);
                        searchInputRef.current?.blur();
                      }}
                      className="custom-select-option"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '8px 10px',
                        justifyContent: 'flex-start',
                      }}
                    >
                      <img
                        src={item.image}
                        alt={loc.name}
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 8,
                          objectFit: 'cover',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: 'var(--ink)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {loc.name}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', gap: 8 }}>
                          <span>{getCuisineLabel(item.cuisine)}</span>
                          <span>·</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Clock size={11} /> {item.time} {t('common.min')}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  style={{
                    width: '100%',
                    marginTop: 4,
                    padding: '8px 10px',
                    borderTop: '1px solid var(--line-light)',
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--accent)',
                    textAlign: 'center',
                  }}
                >
                  {locale === 'vi'
                    ? `Xem tất cả kết quả cho "${searchQuery.trim()}" →`
                    : `See all results for "${searchQuery.trim()}" →`}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Action icons + Language Switcher */}
        <div className="nav-actions" style={{ flexShrink: 0 }}>
          {/* Language Switcher */}
          <LanguageSwitcher />
          <ThemeToggle />

          <Link
            className="icon-btn"
            to="/favorites"
            aria-label={t('nav.savedFavorites')}
            title={t('nav.savedFavorites')}
            style={{ position: 'relative' }}
          >
            <Heart
              size={18}
              strokeWidth={2}
              fill={favoriteCount > 0 ? 'var(--accent)' : 'none'}
              style={{ color: favoriteCount > 0 ? 'var(--accent)' : 'inherit' }}
            />
            {favoriteCount > 0 && (
              <span
                className="badge-count"
                aria-label={`${favoriteCount} ${t('nav.favorites')}`}
              >
                {favoriteCount}
              </span>
            )}
          </Link>

          <div style={{ position: 'relative' }} ref={userMenuRef}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-label={t('nav.yourProfile')}
              aria-expanded={userMenuOpen}
              title={user ? user.name : t('nav.profile')}
              style={
                user
                  ? {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--accent)',
                      fontWeight: 700,
                      fontSize: 14,
                    }
                  : undefined
              }
            >
              {user ? user.name.charAt(0).toUpperCase() : <User size={18} strokeWidth={2} />}
            </button>

            {userMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: 240,
                  backgroundColor: 'var(--paper)',
                  border: '1px solid var(--line)',
                  borderRadius: 16,
                  boxShadow: 'var(--shadow-lg)',
                  padding: 8,
                  zIndex: 220,
                }}
              >
                {user ? (
                  <>
                    <div
                      style={{
                        padding: '10px 12px',
                        borderBottom: '1px solid var(--line-light)',
                        marginBottom: 6,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: 'var(--ink)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {user.name}
                      </div>
                      <div
                        className="muted"
                        style={{
                          fontSize: 12,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {user.email}
                      </div>
                    </div>

                    <Link
                      to="/profile"
                      className="custom-select-option"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', justifyContent: 'flex-start' }}
                    >
                      <User size={15} />
                      <span>{t('nav.profile')}</span>
                    </Link>

                    <Link
                      to="/favorites"
                      className="custom-select-option"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', justifyContent: 'flex-start' }}
                    >
                      <Heart size={15} />
                      <span>{t('nav.favorites')}</span>
                    </Link>

                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        className="custom-select-option"
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', justifyContent: 'flex-start' }}
                      >
                        <Shield size={15} />
                        <span>{t('nav.admin')}</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await logout();
                        navigate('/login');
                      }}
                      className="custom-select-option"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '9px 12px',
                        justifyContent: 'flex-start',
                        width: '100%',
                        color: 'var(--accent)',
                        borderTop: '1px solid var(--line-light)',
                        marginTop: 6,
                        paddingTop: 10,
                      }}
                    >
                      <LogOut size={15} />
                      <span>{t('auth.logoutBtn')}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="custom-select-option"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', justifyContent: 'flex-start', fontWeight: 600 }}
                    >
                      <LogIn size={15} style={{ color: 'var(--accent)' }} />
                      <span>{t('nav.login')}</span>
                    </Link>

                    <Link
                      to="/register"
                      className="custom-select-option"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', justifyContent: 'flex-start' }}
                    >
                      <UserPlus size={15} />
                      <span>{t('nav.register')}</span>
                    </Link>

                    <Link
                      to="/profile"
                      className="custom-select-option"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '9px 12px',
                        justifyContent: 'flex-start',
                        borderTop: '1px solid var(--line-light)',
                        marginTop: 6,
                        paddingTop: 10,
                      }}
                    >
                      <User size={15} />
                      <span>{t('nav.profile')}</span>
                    </Link>
                  </>
                )}

                {/* Feedback & Recipe Suggestion Link */}
                <Link
                  to="/feedback"
                  className="custom-select-option"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    justifyContent: 'flex-start',
                    borderTop: '1px solid var(--line-light)',
                    marginTop: 6,
                    paddingTop: 10,
                  }}
                >
                  <MessageSquarePlus size={15} style={{ color: 'var(--accent)' }} />
                  <span>{locale === 'vi' ? 'Góp ý & Đề xuất món' : 'Feedback & Suggest'}</span>
                </Link>

                {/* Measurement Unit Selector */}
                <div
                  style={{
                    borderTop: '1px solid var(--line-light)',
                    marginTop: 6,
                    padding: '10px 8px 4px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: 'var(--muted)',
                      marginBottom: 8,
                    }}
                  >
                    <Scale size={12} style={{ color: 'var(--accent)' }} />
                    <span>{t('recipe.units.label')}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {(
                      [
                        { value: 'original', label: t('recipe.units.shortOriginal') },
                        { value: 'metric', label: t('recipe.units.shortMetric') },
                        { value: 'imperial', label: t('recipe.units.shortImperial') },
                      ] as Array<{ value: UnitSystem; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setUnitSystem(opt.value)}
                        className={`chip ${unitSystem === opt.value ? 'active' : ''}`}
                        style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function TabBar() {
  const { pathname } = useLocation();
  const { t } = useT();
  const [favoriteCount, setFavoriteCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      const favs = readJson<string[]>(FAVORITES_KEY, []);
      setFavoriteCount(favs.length);
    };
    updateCount();
    window.addEventListener('storage', updateCount);
    window.addEventListener('favorites-updated', updateCount);
    return () => {
      window.removeEventListener('storage', updateCount);
      window.removeEventListener('favorites-updated', updateCount);
    };
  }, []);

  const items = [
    { href: '/', label: t('nav.home'), icon: Home },
    { href: '/recipes', label: t('nav.recipes'), icon: BookOpen },
    { href: '/ai-chef', label: t('nav.aiChef'), icon: ChefHat },
    { href: '/favorites', label: t('nav.favorites'), icon: Heart, count: favoriteCount },
    { href: '/shopping-list', label: t('nav.pantry'), icon: ShoppingBag },
  ];

  return (
    <nav className="tabbar" aria-label={t('nav.mobileNav')}>
      {items.map(({ href, label, icon: Icon, count }) => (
        <Link
          key={href}
          to={href}
          aria-current={isActive(pathname, href) ? 'page' : undefined}
          style={{ position: 'relative' }}
        >
          <div style={{ position: 'relative' }}>
            <Icon size={20} strokeWidth={isActive(pathname, href) ? 2.4 : 1.9} />
            {typeof count === 'number' && count > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -8,
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                }}
              />
            )}
          </div>
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function Footer() {
  const { t } = useT();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <Link to="/" className="brand" style={{ fontSize: 26 }}>
              <img
                src="/cookiva-mark.png"
                alt=""
                aria-hidden="true"
                style={{ width: 28, height: 28, objectFit: 'contain', backgroundColor: 'transparent' }}
              />
              <span>Cookiva</span>
            </Link>
            <p className="muted" style={{ maxWidth: 380, marginTop: 12, fontSize: 15 }}>
              {t('meta.tagline')}{' '}
              {t('meta.description')}
            </p>
          </div>

          <div>
            <h4
              style={{
                margin: '0 0 16px',
                fontSize: 14,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--ink)',
              }}
            >
              {t('footer.explore')}
            </h4>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: 15,
                color: 'var(--muted)',
              }}
            >
              <Link to="/recipes" style={{ transition: 'color var(--t)' }}>
                {t('footer.allRecipes')}
              </Link>
              <Link to="/categories" style={{ transition: 'color var(--t)' }}>
                {t('nav.categories')}
              </Link>
              <Link to="/ingredients" style={{ transition: 'color var(--t)' }}>
                {t('nav.ingredients')}
              </Link>
              <Link to="/ai-chef" style={{ transition: 'color var(--t)' }}>
                {t('footer.aiKitchenChef')}
              </Link>
              <Link to="/shopping-list" style={{ transition: 'color var(--t)' }}>
                {t('footer.smartShoppingList')}
              </Link>
              <Link to="/favorites" style={{ transition: 'color var(--t)' }}>
                {t('footer.savedCollections')}
              </Link>
            </div>
          </div>

          <div>
            <h4
              style={{
                margin: '0 0 16px',
                fontSize: 14,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--ink)',
              }}
            >
              {t('footer.kitchenStudio')}
            </h4>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: 15,
                color: 'var(--muted)',
              }}
            >
              <Link to="/profile" style={{ transition: 'color var(--t)' }}>
                {t('footer.cookProfile')}
              </Link>
              <Link to="/admin" style={{ transition: 'color var(--t)' }}>
                {t('footer.recipeManagement')}
              </Link>
              <Link to="/login" style={{ transition: 'color var(--t)' }}>
                {t('footer.accountLogin')}
              </Link>
              <Link to="/register" style={{ transition: 'color var(--t)' }}>
                {t('footer.joinCookiva')}
              </Link>
              <Link to="/feedback" style={{ transition: 'color var(--t)', color: 'var(--accent)', fontWeight: 600 }}>
                {t('nav.home') === 'Trang chủ' ? 'Góp ý & Đề xuất công thức' : 'Feedback & Suggest Recipe'}
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} {t('footer.copyright')}
          </div>
          <div>{t('footer.nutritionDisclaimer')}</div>
        </div>
      </div>
    </footer>
  );
}
