import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { User, Mail, Lock, CheckCircle2, LogOut } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { CustomSelect } from '@/components/CustomSelect';
import { useAuth } from '@/lib/auth';
import { ApiError } from '@/lib/api';

export default function Register() {
  const { t } = useT();
  const navigate = useNavigate();
  const { user, register, logout } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cuisineGoal, setCuisineGoal] = useState('Vietnamese & Asian');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      setSuccess(true);
      setTimeout(() => {
        navigate('/profile');
      }, 600);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-wrap">
      <div className="auth-split">
        {/* Left Side: Editorial Food Art & Philosophy */}
        <div className="auth-side-media">
          <img
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=85"
            alt="Fresh colorful vegetables and kitchen workspace"
          />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <Link to="/" className="brand" style={{ color: '#FFFFFF', fontSize: 26 }}>
              <img
                src="/cookiva-mark.png"
                alt=""
                aria-hidden="true"
                style={{ width: 28, height: 28, objectFit: 'contain', backgroundColor: 'transparent' }}
              />
              <span>Cookiva</span>
            </Link>
          </div>

          <div style={{ position: 'relative', zIndex: 2, marginTop: 'auto' }}>
            <p
              style={{
                fontFamily: 'var(--display)',
                fontSize: 22,
                lineHeight: 1.4,
                margin: '0 0 12px',
                fontStyle: 'italic',
              }}
            >
              {t('auth.quote2')}
            </p>
            <div
              style={{
                fontSize: 13,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                opacity: 0.8,
              }}
            >
              {t('auth.quote2Author')}
            </div>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="auth-card">
          <div className="eyebrow" style={{ color: 'var(--green)' }}>
            {t('auth.registerEyebrow')}
          </div>

          <h1 className="serif" style={{ margin: '8px 0 10px', fontSize: 34 }}>
            {t('auth.registerTitle')}
          </h1>

          <p className="muted" style={{ margin: '0 0 28px', fontSize: 15, lineHeight: 1.5 }}>
            {t('auth.registerSubtitle')}
          </p>

          {user && !success && (
            <div
              style={{
                padding: '14px 16px',
                marginBottom: 20,
                backgroundColor: 'var(--paper-warm)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: 14 }}>
                <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{user.name}</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {t('auth.alreadySignedInAs', { email: user.email })}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => logout()}
                style={{ minHeight: 36, padding: '0 12px', fontSize: 13, color: 'var(--accent)' }}
              >
                <LogOut size={14} />
                <span>{t('auth.logoutBtn')}</span>
              </button>
            </div>
          )}

          <form className="form-stack" onSubmit={submit}>
            {/* Full Name */}
            <label>
              <span>{t('auth.nameLabel')}</span>
              <div style={{ position: 'relative' }}>
                <User
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--muted)',
                  }}
                />
                <input
                  className="field"
                  style={{ paddingLeft: 42 }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('auth.namePlaceholder')}
                  required
                />
              </div>
            </label>

            {/* Email Address */}
            <label>
              <span>{t('auth.emailLabel')}</span>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--muted)',
                  }}
                />
                <input
                  className="field"
                  style={{ paddingLeft: 42 }}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  required
                />
              </div>
            </label>

            {/* Password */}
            <label>
              <span>{t('auth.passwordHint')}</span>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--muted)',
                  }}
                />
                <input
                  className="field"
                  style={{ paddingLeft: 42 }}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.passwordPlaceholder')}
                  minLength={8}
                  required
                />
              </div>
            </label>

            {/* Culinary Interest */}
            <label>
              <span>{t('auth.culinaryInterestLabel')}</span>
              <CustomSelect
                value={cuisineGoal}
                onChange={setCuisineGoal}
                height={48}
                fontSize={15}
                options={[
                  { value: 'Vietnamese & Asian', label: t('auth.interests.vietnamese') },
                  { value: 'Quick Dinners', label: t('auth.interests.quick') },
                  { value: 'Italian', label: t('auth.interests.italian') },
                  { value: 'High Protein', label: t('auth.interests.protein') },
                  { value: 'Plant-Based', label: t('auth.interests.plant') },
                ]}
              />
            </label>

            {error && (
              <div
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 14,
                }}
              >
                {error}
              </div>
            )}

            {success && (
              <div
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'var(--green-soft)',
                  color: 'var(--green)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <CheckCircle2 size={16} />
                <span>{t('auth.registerSuccess')}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || success}
              style={{ height: 48, fontSize: 15, marginTop: 6 }}
            >
              {loading ? t('auth.registering') : t('auth.registerBtn')}
            </button>
          </form>

          <div
            style={{
              marginTop: 24,
              paddingTop: 20,
              borderTop: '1px solid var(--line-light)',
              textAlign: 'center',
              fontSize: 14,
              color: 'var(--muted)',
            }}
          >
            <span>{t('auth.alreadyHaveAccount')} </span>
            <Link
              to="/login"
              style={{ fontWeight: 600, color: 'var(--accent)', textDecoration: 'underline' }}
            >
              {t('auth.loginHere')}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
