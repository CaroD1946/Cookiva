import { Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';

export function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/newsletter/subscribe', {
        method: 'POST',
        body: { email },
      });
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    } catch {
      // Error handled by API layer
    }
  };

  return (
    <footer className="bg-forest dark:bg-neutral-900 text-white mt-16 border-t border-transparent dark:border-neutral-800 transition-colors duration-200">
      <div className="container-max py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-serif font-bold mb-2">{t('app.name')}</h3>
            <p className="text-gray-300 text-sm">{t('app.tagline')}</p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">{t('nav.recipes')}</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link to="/recipes" className="hover:text-white transition-colors">
                  {t('nav.recipes')}
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-white transition-colors">
                  {t('nav.categories')}
                </Link>
              </li>
              <li>
                <Link to="/match-ingredients" className="hover:text-white transition-colors">
                  {t('nav.matchIngredients')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{t('footer.about')}</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link to="/articles" className="hover:text-white transition-colors">
                  {t('nav.articles')}
                </Link>
              </li>
              <li>
                <Link to="/submit-recipe" className="hover:text-white transition-colors">
                  {t('nav.submit')}
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  {t('footer.contact')}
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-semibold mb-4">{t('nav.articles')}</h4>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                placeholder={t('auth.email')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3 py-2 rounded bg-white dark:bg-neutral-800 text-charcoal dark:text-cream text-sm flex-1 border border-transparent dark:border-neutral-700"
              />
              <button
                type="submit"
                aria-label={t('common.save')}
                className="p-2 bg-terracotta hover:bg-opacity-90 rounded transition-colors"
              >
                <Mail className="w-5 h-5" />
              </button>
            </form>
            {subscribed && (
              <p className="text-green-300 text-xs mt-2">{t('common.success')}</p>
            )}
          </div>
        </div>

        <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">{t('footer.copyright')}</p>
          <div className="flex gap-6 text-sm text-gray-400 mt-4 md:mt-0">
            <a href="#" className="hover:text-white">
              {t('footer.privacy')}
            </a>
            <a href="#" className="hover:text-white">
              {t('footer.terms')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
