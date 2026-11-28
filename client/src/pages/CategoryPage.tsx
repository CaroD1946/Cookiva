import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { RecipeCard } from '../components/RecipeCard';
import type { Category, Recipe } from '../lib/types';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const loadCategory = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const res = await api<{
          category: Category;
          recipes: Recipe[];
          pagination: { total: number };
        }>(`/categories/${slug}/recipes?page=${page}`);
        setCategory(res.category);
        setRecipes(res.recipes);
        setTotal(res.pagination.total);
      } finally {
        setLoading(false);
      }
    };

    loadCategory();
  }, [slug, page]);

  if (loading) {
    return (
      <div className="container-max py-12 text-center">
        <p className="text-gray-600">Đang tải...</p>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container-max py-12 text-center">
        <p className="text-red-600">Danh mục không tìm thấy.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      {category.imageUrl && (
        <div className="w-full h-64 relative overflow-hidden">
          <img
            src={category.imageUrl}
            alt={category.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end">
            <div className="container-max pb-8 text-white">
              <h1 className="text-4xl">{category.name}</h1>
              {category.description && (
                <p className="text-gray-100 mt-2">{category.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {!category.imageUrl && (
        <div className="container-max py-12">
          <h1>{category.name}</h1>
          {category.description && (
            <p className="text-gray-600 mt-2">{category.description}</p>
          )}
        </div>
      )}

      {/* Recipes */}
      <div className="container-max py-12">
        {recipes.length === 0 ? (
          <p className="text-gray-600">Chưa có công thức nào trong danh mục này.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={{
                    slug: recipe.slug,
                    name: recipe.title,
                    description: recipe.description,
                    image: recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
                    time: recipe.totalMinutes,
                    servings: recipe.servings,
                    difficulty:
                      recipe.difficulty === 'EASY'
                        ? 'Easy'
                        : recipe.difficulty === 'MEDIUM'
                          ? 'Medium'
                          : 'Hard',
                    category: category?.name || 'Main',
                    cuisine: 'Global',
                    rating: recipe.ratingAvg || 4.8,
                    tags: [],
                    ingredients: [],
                    steps: [],
                  }}
                />
              ))}
            </div>

            {/* Pagination */}
            {Math.ceil(total / 12) > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded disabled:opacity-50"
                >
                  Trước
                </button>
                <span className="px-4 py-2">
                  Trang {page} / {Math.ceil(total / 12)}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page * 12 >= total}
                  className="px-4 py-2 border rounded disabled:opacity-50"
                >
                  Sau
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
