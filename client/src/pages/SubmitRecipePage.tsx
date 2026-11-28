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
    <div className="container-max py-12">
      <h1 className="mb-8">Gửi công thức của bạn</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl card p-8 space-y-6">
        {error && (
          <div className="p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <section>
          <h3 className="font-semibold mb-4">Thông tin cơ bản</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Tên công thức *</label>
              <input
                type="text"
                value={form.title || ''}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">Mô tả ngắn *</label>
              <textarea
                value={form.description || ''}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
                rows={3}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">URL ảnh bìa</label>
              <input
                type="url"
                value={form.imageUrl || ''}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="input-field"
                placeholder="https://..."
              />
            </div>
          </div>
        </section>

        {/* Time & Difficulty */}
        <section>
          <h3 className="font-semibold mb-4">Thời gian & Độ khó</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Chuẩn bị (phút) *</label>
              <input
                type="number"
                value={form.prepMinutes || 0}
                onChange={(e) => setForm({ ...form, prepMinutes: parseInt(e.target.value) || 0 })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Nấu (phút) *</label>
              <input
                type="number"
                value={form.cookMinutes || 0}
                onChange={(e) => setForm({ ...form, cookMinutes: parseInt(e.target.value) || 0 })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Khẩu phần *</label>
              <input
                type="number"
                value={form.servings || 2}
                onChange={(e) => setForm({ ...form, servings: parseInt(e.target.value) || 2 })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Độ khó *</label>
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
          <h3 className="font-semibold mb-4">Nguyên liệu *</h3>
          <div className="space-y-3">
            {form.ingredients?.map((ing, i) => (
              <div key={i} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  placeholder="Tên nguyên liệu"
                  value={ing.name}
                  onChange={(e) => {
                    const newIngs = [...(form.ingredients || [])];
                    newIngs[i].name = e.target.value;
                    setForm({ ...form, ingredients: newIngs });
                  }}
                  className="input-field col-span-6"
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
                  className="input-field col-span-3"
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
                  className="input-field col-span-3"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section>
          <h3 className="font-semibold mb-4">Cách làm *</h3>
          <div className="space-y-3">
            {form.steps?.map((step, i) => (
              <div key={i} className="space-y-2">
                <textarea
                  placeholder={`Bước ${i + 1}`}
                  value={step.description}
                  onChange={(e) => {
                    const newSteps = [...(form.steps || [])];
                    newSteps[i].description = e.target.value;
                    setForm({ ...form, steps: newSteps });
                  }}
                  className="input-field"
                  rows={2}
                  required
                />
              </div>
            ))}
          </div>
        </section>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full disabled:opacity-50"
        >
          {loading ? 'Đang gửi...' : 'Gửi công thức'}
        </button>
      </form>

      <p className="text-center text-gray-600 text-sm mt-8">
        * Các trường bắt buộc. Công thức của bạn sẽ được xem xét bởi quản trị viên trước khi được xuất bản.
      </p>
    </div>
  );
}
