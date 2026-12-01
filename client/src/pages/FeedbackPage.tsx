import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChefHat,
  MessageSquarePlus,
  Send,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { categories, cuisines } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { CustomSelect } from '@/components/CustomSelect';

type FeedbackTab = 'feedback' | 'recipe_suggestion';

interface LocalSubmission {
  id: string;
  type: FeedbackTab;
  subject: string;
  createdAt: string;
}

const HISTORY_KEY = 'cookiva_user_feedback_history';

export function FeedbackPage() {
  const { locale, getCategoryLabel, getCuisineLabel } = useT();
  const { user } = useAuth();
  const isVi = locale === 'vi';

  const [tab, setTab] = useState<FeedbackTab>('recipe_suggestion');
  const [senderName, setSenderName] = useState(user?.name || '');
  const [senderEmail, setSenderEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Main');
  const [cuisine, setCuisine] = useState('Vietnamese');
  const [message, setMessage] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedOk, setSubmittedOk] = useState(false);
  const [history, setHistory] = useState<LocalSubmission[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? (JSON.parse(raw) as LocalSubmission[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (user) {
      if (!senderName) setSenderName(user.name);
      if (!senderEmail) setSenderEmail(user.email);
    }
  }, [user, senderName, senderEmail]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmittedOk(false);

    if (!senderName.trim() || !subject.trim() || message.trim().length < 8) {
      setError(
        isVi
          ? 'Vui lòng nhập tên, tiêu đề/tên món và nội dung tối thiểu 8 ký tự.'
          : 'Please enter your name, subject/dish name, and at least 8 characters of details.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api<{ ok: boolean; feedback: { id: string; createdAt: string } }>('/feedback', {
        method: 'POST',
        body: {
          type: tab,
          senderName: senderName.trim(),
          senderEmail: senderEmail.trim() || undefined,
          subject: subject.trim(),
          category: tab === 'recipe_suggestion' ? category : undefined,
          cuisine: tab === 'recipe_suggestion' ? cuisine : undefined,
          message: message.trim(),
          referenceUrl: referenceUrl.trim() || undefined,
        },
      });

      const nextHistory: LocalSubmission[] = [
        {
          id: res.feedback?.id || String(Date.now()),
          type: tab,
          subject: subject.trim(),
          createdAt: res.feedback?.createdAt || new Date().toISOString(),
        },
        ...history,
      ].slice(0, 6);
      setHistory(nextHistory);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
      } catch {
        // ignore storage quota errors
      }

      setSubject('');
      setMessage('');
      setReferenceUrl('');
      setSubmittedOk(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          isVi
            ? 'Không thể gửi lúc này. Vui lòng thử lại sau ít phút.'
            : 'Unable to submit right now. Please try again shortly.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 860, paddingTop: 28, paddingBottom: 64 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--accent)',
            marginBottom: 8,
          }}
        >
          <MessageSquarePlus size={14} />
          <span>{isVi ? 'Cộng đồng Cookiva' : 'Cookiva Community'}</span>
        </div>
        <h1 className="serif" style={{ fontSize: 'clamp(28px, 4vw, 38px)', margin: '0 0 10px' }}>
          {isVi ? 'Góp ý & Đề xuất công thức mới' : 'Feedback & Suggest a Recipe'}
        </h1>
        <p className="muted" style={{ margin: 0, fontSize: 15.5, lineHeight: 1.6 }}>
          {isVi
            ? 'Chia sẻ ý kiến giúp Cookiva hoàn thiện hơn hoặc đề xuất món ăn bạn muốn chúng tôi bổ sung vào kho 5.200+ công thức.'
            : 'Share feedback to help us improve Cookiva or suggest a dish you would love to see added to our 5,200+ recipe collection.'}
        </p>
      </div>

      {/* Mode Switch Tabs */}
      <div
        role="tablist"
        style={{
          display: 'inline-flex',
          gap: 6,
          padding: 5,
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--paper)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: 22,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'recipe_suggestion'}
          onClick={() => {
            setTab('recipe_suggestion');
            setSubmittedOk(false);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '9px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: 13.5,
            fontWeight: 600,
            backgroundColor: tab === 'recipe_suggestion' ? 'var(--accent)' : 'transparent',
            color: tab === 'recipe_suggestion' ? '#FFFFFF' : 'var(--muted)',
          }}
        >
          <UtensilsCrossed size={15} />
          <span>{isVi ? 'Đề xuất thêm công thức' : 'Suggest a Recipe'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'feedback'}
          onClick={() => {
            setTab('feedback');
            setSubmittedOk(false);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '9px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: 13.5,
            fontWeight: 600,
            backgroundColor: tab === 'feedback' ? 'var(--accent)' : 'transparent',
            color: tab === 'feedback' ? '#FFFFFF' : 'var(--muted)',
          }}
        >
          <Sparkles size={15} />
          <span>{isVi ? 'Góp ý cải thiện web' : 'Website Feedback'}</span>
        </button>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="panel"
        style={{ backgroundColor: 'var(--paper)', padding: '24px 26px', marginBottom: 24 }}
      >
        {submittedOk && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 'var(--radius)',
              backgroundColor: 'var(--green-soft)',
              border: '1px solid var(--green-border)',
              color: 'var(--green)',
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            <CheckCircle2 size={18} />
            <span>
              {isVi
                ? 'Cảm ơn bạn! Đóng góp của bạn đã được ghi nhận vào hệ thống.'
                : 'Thank you! Your submission has been received.'}
            </span>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius)',
              backgroundColor: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
              color: 'var(--accent)',
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              {isVi ? 'Tên của bạn *' : 'Your Name *'}
            </label>
            <input
              type="text"
              className="field"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={isVi ? 'Ví dụ: Minh Anh' : 'e.g. Alex Nguyen'}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              {isVi ? 'Email liên hệ (không bắt buộc)' : 'Email (optional)'}
            </label>
            <input
              type="email"
              className="field"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            {tab === 'recipe_suggestion'
              ? isVi
                ? 'Tên món ăn muốn đề xuất *'
                : 'Suggested Dish Name *'
              : isVi
                ? 'Tiêu đề góp ý *'
                : 'Feedback Subject *'}
          </label>
          <input
            type="text"
            className="field"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={
              tab === 'recipe_suggestion'
                ? isVi
                  ? 'Ví dụ: Bún Đậu Mắm Tôm Hà Nội'
                  : 'e.g. Authentic Chicken Katsu Curry'
                : isVi
                  ? 'Ví dụ: Góp ý về chế độ nấu ăn / tìm kiếm nguyên liệu'
                  : 'e.g. Suggestion for ingredient search or cooking mode'
            }
            required
          />
        </div>

        {tab === 'recipe_suggestion' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                {isVi ? 'Danh mục' : 'Category'}
              </label>
              <CustomSelect
                value={category}
                onChange={setCategory}
                options={categories
                  .filter((c) => c !== 'All')
                  .map((c) => ({ value: c, label: getCategoryLabel(c) }))}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                {isVi ? 'Vùng ẩm thực' : 'Cuisine'}
              </label>
              <CustomSelect
                value={cuisine}
                onChange={setCuisine}
                options={cuisines
                  .filter((c) => c !== 'All')
                  .map((c) => ({ value: c, label: getCuisineLabel(c) }))}
              />
            </div>
          </div>
        )}

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            {tab === 'recipe_suggestion'
              ? isVi
                ? 'Nguyên liệu chính & mô tả cách làm *'
                : 'Key Ingredients & Preparation Notes *'
              : isVi
                ? 'Nội dung góp ý chi tiết *'
                : 'Detailed Feedback *'}
          </label>
          <textarea
            className="field"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              tab === 'recipe_suggestion'
                ? isVi
                  ? 'Liệt kê nguyên liệu chính, định lượng ước chừng và các bước nấu cơ bản...'
                  : 'List key ingredients, approximate amounts, and basic cooking steps...'
                : isVi
                  ? 'Mô tả điều bạn thích, lỗi gặp phải hoặc tính năng bạn muốn Cookiva bổ sung...'
                  : 'Tell us what you like, any bug you noticed, or features you want next...'
            }
            required
            style={{ resize: 'vertical', minHeight: 120, height: 'auto', paddingTop: 12, paddingBottom: 12 }}
          />
        </div>

        {tab === 'recipe_suggestion' && (
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              {isVi ? 'Link ảnh hoặc bài tham khảo (không bắt buộc)' : 'Reference Photo or URL (optional)'}
            </label>
            <input
              type="url"
              className="field"
              value={referenceUrl}
              onChange={(e) => setReferenceUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={15} />
            <span>
              {submitting
                ? isVi
                  ? 'Đang gửi...'
                  : 'Submitting...'
                : tab === 'recipe_suggestion'
                  ? isVi
                    ? 'Gửi đề xuất công thức'
                    : 'Submit Recipe Suggestion'
                  : isVi
                    ? 'Gửi góp ý'
                    : 'Send Feedback'}
            </span>
          </button>

          {tab === 'recipe_suggestion' && (
            <Link
              to="/submit-recipe"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--accent)',
              }}
            >
              <ChefHat size={15} />
              <span>
                {isVi
                  ? 'Hoặc tự đăng công thức đầy đủ (cần tài khoản)'
                  : 'Or publish a full recipe directly (account required)'}
              </span>
            </Link>
          )}
        </div>
      </form>

      {/* Recent Submissions on this device */}
      {history.length > 0 && (
        <div className="panel" style={{ backgroundColor: 'var(--paper-soft)', padding: '18px 22px' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700 }}>
            {isVi ? 'Các góp ý / đề xuất bạn vừa gửi' : 'Your Recent Submissions'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {history.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--paper)',
                  border: '1px solid var(--line)',
                  fontSize: 13.5,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: item.type === 'recipe_suggestion' ? 'var(--accent-soft)' : 'var(--green-soft)',
                      color: item.type === 'recipe_suggestion' ? 'var(--accent)' : 'var(--green)',
                    }}
                  >
                    {item.type === 'recipe_suggestion'
                      ? isVi
                        ? 'Đề xuất món'
                        : 'Recipe'
                      : isVi
                        ? 'Góp ý'
                        : 'Feedback'}
                  </span>
                  <strong>{item.subject}</strong>
                </div>
                <span className="muted" style={{ fontSize: 12 }}>
                  {new Date(item.createdAt).toLocaleDateString(isVi ? 'vi-VN' : 'en-US')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default FeedbackPage;
