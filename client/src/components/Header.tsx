import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, User, LogOut, Search } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/recipes?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setMobileOpen(false);
    }
  };

  return (
    <header className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800 sticky top-0 z-50 transition-colors duration-200">
      <div className="container-max">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div
            className="font-serif text-2xl font-bold text-forest dark:text-sage cursor-pointer"
            onClick={() => navigate('/')}
          >
            🍳 Cookiva
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            <Link
              to="/recipes"
              className="text-charcoal dark:text-cream hover:text-forest dark:hover:text-sage transition-colors"
            >
              {t('nav.recipes')}
            </Link>
            <Link
              to="/categories"
              className="text-charcoal dark:text-cream hover:text-forest dark:hover:text-sage transition-colors"
            >
              {t('nav.categories')}
            </Link>
            <Link
              to="/articles"
              className="text-charcoal dark:text-cream hover:text-forest dark:hover:text-sage transition-colors"
            >
              {t('nav.articles')}
            </Link>
            <Link
              to="/match-ingredients"
              className="text-charcoal dark:text-cream hover:text-forest dark:hover:text-sage transition-colors"
            >
              {t('nav.matchIngredients')}
            </Link>
          </nav>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="hidden lg:flex items-center gap-2 flex-1 max-w-xs mx-6">
            <input
              type="text"
              placeholder={`${t('common.search')}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field"
            />
            <button
              type="submit"
              aria-label={t('common.search')}
              className="p-2 text-forest dark:text-sage hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg"
            >
              <Search className="w-5 h-5" />
            </button>
          </form>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />

            {user ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/favorites"
                  className="text-charcoal dark:text-cream hover:text-forest dark:hover:text-sage"
                >
                  {t('nav.favorites')}
                </Link>
                <div className="dropdown">
                  <button className="flex items-center gap-2 text-charcoal dark:text-cream hover:text-forest dark:hover:text-sage">
                    <User className="w-5 h-5" />
                    {user.name}
                  </button>
                </div>
                <button
                  onClick={() => logout().then(() => navigate('/'))}
                  className="flex items-center gap-2 text-charcoal dark:text-cream hover:text-terracotta"
                >
                  <LogOut className="w-5 h-5" />
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-secondary btn-sm">
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="btn-primary btn-sm">
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg text-charcoal dark:text-cream"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <nav className="md:hidden pb-4 border-t border-gray-200 dark:border-neutral-800 space-y-2 pt-2">
            <Link
              to="/recipes"
              onClick={() => setMobileOpen(false)}
              className="block px-2 py-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded text-charcoal dark:text-cream"
            >
              {t('nav.recipes')}
            </Link>
            <Link
              to="/categories"
              onClick={() => setMobileOpen(false)}
              className="block px-2 py-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded text-charcoal dark:text-cream"
            >
              {t('nav.categories')}
            </Link>
            <Link
              to="/articles"
              onClick={() => setMobileOpen(false)}
              className="block px-2 py-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded text-charcoal dark:text-cream"
            >
              {t('nav.articles')}
            </Link>
            <Link
              to="/match-ingredients"
              onClick={() => setMobileOpen(false)}
              className="block px-2 py-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded text-charcoal dark:text-cream"
            >
              {t('nav.matchIngredients')}
            </Link>
            {user ? (
              <>
                <Link
                  to="/favorites"
                  onClick={() => setMobileOpen(false)}
                  className="block px-2 py-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded text-charcoal dark:text-cream"
                >
                  {t('nav.favorites')}
                </Link>
                <Link
                  to="/submit-recipe"
                  onClick={() => setMobileOpen(false)}
                  className="block px-2 py-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded text-charcoal dark:text-cream"
                >
                  {t('nav.submit')}
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout().then(() => navigate('/'));
                  }}
                  className="block w-full text-left px-2 py-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded text-terracotta"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 btn-secondary btn-sm text-center"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 btn-primary btn-sm text-center"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
