import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { CustomSelect } from '../components/CustomSelect';
import type { RecipeInput } from '../lib/schemas';

const initialFormData: Partial<RecipeInput> = {
  title: '',
  description: '',
  story: '',
  imageUrl: '',
  categorySlug: '',
  cuisineSlug: '',
  prepMinutes: 0,
  cookMinutes: 0,
  servings: 2,
  difficulty: 'EASY',
  ingredients: [{ name: '', quantity: null, unit: '', isOptional: false }],
  steps: [{ description: '', imageUrl: '' }],
  tags: [],
  dietTags: [],
};

export function SubmitRecipePage() {
  const [form, setForm] = useState<Partial<RecipeInput>>(initialFormData);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api('/recipes', {
        method: 'POST',
        body: form,
      });

      alert('Công thức của bạn đã được gửi! Chúng tôi sẽ xem xét và phê duyệt sớm.');
      navigate('/');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Gửi công thức thất bại';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 820, paddingTop: 28, paddingBottom: 64 }}>
      <h1 className="serif" style={{ fontSize: 'clamp(28px, 4vw, 38px)', margin: '0 0 22px' }}>
        Gửi công thức của bạn
      </h1>

      <form
        onSubmit={handleSubmit}
        className="panel"
        style={{ backgroundColor: 'var(--paper)', padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}
      >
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
            }}
          >
            {error}
          </div>
        )}

        {/* Basic Info */}
        <section>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 14px' }}>Thông tin cơ bản</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Tên công thức *</label>
              <input
                type="text"
                value={form.title || ''}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="field"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Mô tả ngắn *</label>
              <textarea
                value={form.description || ''}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="field"
                rows={3}
                style={{ height: 'auto', paddingTop: 12, paddingBottom: 12, resize: 'vertical' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>URL ảnh bìa</label>
              <input
                type="url"
                value={form.imageUrl || ''}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="field"
                placeholder="https://..."
              />
            </div>
          </div>
        </section>

        {/* Time & Difficulty */}
        <section>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 14px' }}>Thời gian & Độ khó</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Chuẩn bị (phút) *</label>
              <input
                type="number"
                value={form.prepMinutes || 0}
                onChange={(e) => setForm({ ...form, prepMinutes: parseInt(e.target.value) || 0 })}
                className="field"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Nấu (phút) *</label>
              <input
                type="number"
                value={form.cookMinutes || 0}
                onChange={(e) => setForm({ ...form, cookMinutes: parseInt(e.target.value) || 0 })}
                className="field"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Khẩu phần *</label>
              <input
                type="number"
                value={form.servings || 2}
                onChange={(e) => setForm({ ...form, servings: parseInt(e.target.value) || 2 })}
                className="field"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Độ khó *</label>
              <CustomSelect
                value={form.difficulty || 'EASY'}
                onChange={(val) => setForm({ ...form, difficulty: val as any })}
                height={44}
                fontSize={14}
                options={[
                  { value: 'EASY', label: 'Dễ' },
                  { value: 'MEDIUM', label: 'Trung bình' },
                  { value: 'HARD', label: 'Khó' },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Ingredients */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Nguyên liệu *</h3>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ fontSize: 12.5, padding: '6px 12px', height: 'auto' }}
              onClick={() =>
                setForm({
                  ...form,
                  ingredients: [...(form.ingredients || []), { name: '', quantity: null, unit: '', isOptional: false }],
                })
              }
            >
              + Thêm nguyên liệu
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {form.ingredients?.map((ing, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10 }}>
                <input
                  type="text"
                  placeholder="Tên nguyên liệu"
                  value={ing.name}
                  onChange={(e) => {
                    const newIngs = [...(form.ingredients || [])];
                    newIngs[i].name = e.target.value;
                    setForm({ ...form, ingredients: newIngs });
                  }}
                  className="field"
                  required
                />
                <input
                  type="number"
                  placeholder="Lượng"
                  value={ing.quantity || ''}
                  onChange={(e) => {
                    const newIngs = [...(form.ingredients || [])];
                    newIngs[i].quantity = e.target.value ? parseFloat(e.target.value) : null;
                    setForm({ ...form, ingredients: newIngs });
                  }}
                  className="field"
                />
                <input
                  type="text"
                  placeholder="Đơn vị"
                  value={ing.unit || ''}
                  onChange={(e) => {
                    const newIngs = [...(form.ingredients || [])];
                    newIngs[i].unit = e.target.value;
                    setForm({ ...form, ingredients: newIngs });
                  }}
                  className="field"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Cách làm *</h3>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ fontSize: 12.5, padding: '6px 12px', height: 'auto' }}
              onClick={() =>
                setForm({
                  ...form,
                  steps: [
                    ...(form.steps || []),
                    { description: '' },
                  ],
                })
              }
            >
              + Thêm bước
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {form.steps?.map((step, i) => (
              <div key={i}>
                <textarea
                  placeholder={`Bước ${i + 1}`}
                  value={step.description}
                  onChange={(e) => {
                    const newSteps = [...(form.steps || [])];
                    newSteps[i].description = e.target.value;
                    setForm({ ...form, steps: newSteps });
                  }}
                  className="field"
                  rows={2}
                  style={{ height: 'auto', paddingTop: 10, paddingBottom: 10, resize: 'vertical' }}
                  required
                />
              </div>
            ))}
          </div>
        </section>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{ width: '100%', height: 46, justifyContent: 'center' }}
        >
          {loading ? 'Đang gửi...' : 'Gửi công thức'}
        </button>
      </form>

      <p className="muted" style={{ textAlign: 'center', fontSize: 13.5, marginTop: 22 }}>
        * Các trường bắt buộc. Công thức của bạn sẽ được xem xét bởi quản trị viên trước khi được xuất bản.
      </p>
    </div>
  );
}
