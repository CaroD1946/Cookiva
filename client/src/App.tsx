import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './lib/auth';
import { ThemeProvider } from './contexts/ThemeContext';
import { UnitProvider } from './contexts/UnitContext';
import { I18nProvider } from './lib/i18n';
import { Navbar, Footer, TabBar } from './components/Shell';
import { ProtectedRoute } from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import RecipesPage from './pages/RecipesPage';
import RecipeDetailPage from './pages/RecipeDetailPage';
import CookingPage from './pages/CookingPage';
import CategoriesPage from './pages/CategoriesPage';
import IngredientsPage from './pages/IngredientsPage';
import IngredientDetailPage from './pages/IngredientDetailPage';
import AiChefPage from './pages/AiChefPage';
import ShoppingListPage from './pages/ShoppingListPage';
import FavoritesPage from './pages/FavoritesPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { CategoryPage } from './pages/CategoryPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { SubmitRecipePage } from './pages/SubmitRecipePage';
import { FeedbackPage } from './pages/FeedbackPage';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <UnitProvider>
          <Router>
          <AuthProvider>
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/recipes" element={<RecipesPage />} />
              <Route path="/recipes/:slug" element={<RecipeDetailPage />} />
              <Route path="/cooking/:slug" element={<CookingPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/categories/:slug" element={<CategoryPage />} />
              <Route path="/ingredients" element={<IngredientsPage />} />
              <Route path="/ingredients/:slug" element={<IngredientDetailPage />} />
              <Route path="/ai-chef" element={<AiChefPage />} />
              <Route path="/shopping-list" element={<ShoppingListPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/articles" element={<ArticlesPage />} />
              <Route path="/articles/:slug" element={<ArticleDetailPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route
                path="/submit-recipe"
                element={
                  <ProtectedRoute>
                    <SubmitRecipePage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
            <TabBar />
          </AuthProvider>
        </Router>
        </UnitProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
