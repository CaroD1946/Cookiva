import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Article } from '../lib/types';

export function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const loadArticles = async () => {
      setLoading(true);
      try {
        const res = await api<{
          articles: Article[];
          pagination: { total: number };
        }>(`/articles?page=${page}`);
        setArticles(res.articles);
        setTotal(res.pagination.total);
      } finally {
        setLoading(false);
      }
    };

    loadArticles();
  }, [page]);

  return (
    <div className="bg-cream py-12 min-h-screen">
      <div className="container-max">
        <h1 className="mb-2">Bài viết nấu ăn</h1>
        <p className="text-gray-600 text-lg mb-8">
          Khám phá các bài viết, mẹo và hướng dẫn nấu ăn từ các chuyên gia
        </p>

        {loading ? (
          <p className="text-gray-600">Đang tải...</p>
        ) : articles.length === 0 ? (
          <p className="text-gray-600">Chưa có bài viết nào.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {articles.map((article) => (
                <a
                  key={article.id}
                  href={`/articles/${article.slug}`}
                  className="card overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {article.imageUrl && (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-4">
                    <div className="text-xs text-sage font-semibold mb-2">
                      {article.category.name}
                    </div>
                    <h3 className="font-serif font-semibold text-lg mb-2 line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                      {article.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>📖 {article.readMinutes} phút đọc</span>
                      {article.author && (
                        <span>Bởi {article.author.name}</span>
                      )}
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {Math.ceil(total / 9) > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded disabled:opacity-50"
                >
                  Trước
                </button>
                <span className="px-4 py-2">
                  Trang {page} / {Math.ceil(total / 9)}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page * 9 >= total}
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
