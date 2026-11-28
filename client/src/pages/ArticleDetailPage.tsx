import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { Article } from '../lib/types';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadArticle = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const res = await api<{ article: Article }>(`/articles/${slug}`);
        setArticle(res.article);
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : 'Không thể tải bài viết';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [slug]);

  if (loading) {
    return (
      <div className="container-max py-12 text-center">
        <p className="text-gray-600">Đang tải...</p>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="container-max py-12 text-center">
        <p className="text-red-600">{error || 'Bài viết không tìm thấy.'}</p>
      </div>
    );
  }

  return (
    <div>
      {article.imageUrl && (
        <div className="w-full h-96 relative">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="bg-cream py-12">
        <div className="container-max max-w-3xl">
          <div className="mb-6">
            <span className="text-sage font-semibold text-sm">
              {article.category.name}
            </span>
          </div>

          <h1 className="mb-4">{article.title}</h1>

          <div className="flex items-center justify-between text-sm text-gray-600 mb-8 pb-8 border-b border-gray-200">
            <div className="flex items-center gap-4">
              {article.author && (
                <>
                  {article.author.avatarUrl && (
                    <img
                      src={article.author.avatarUrl}
                      alt={article.author.name}
                      className="w-10 h-10 rounded-full"
                    />
                  )}
                  <div>
                    <div className="font-semibold">{article.author.name}</div>
                    <div className="text-xs">
                      {new Date(article.publishedAt).toLocaleDateString('vi-VN')}
                    </div>
                  </div>
                </>
              )}
            </div>
            <div>📖 {article.readMinutes} phút đọc</div>
          </div>

          <div className="prose prose-sm max-w-none">
            <p className="leading-relaxed whitespace-pre-wrap text-lg">
              {article.content}
            </p>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="text-gray-600">
              Bạn thích bài viết này?{' '}
              <a href="/recipes" className="text-forest font-semibold hover:underline">
                Duyệt công thức nấu ăn
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
