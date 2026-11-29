import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, CheckCircle2, LogOut } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { ApiError } from '@/lib/api';

export default function Login() {
  const { t } = useT();
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [success, setSuccess] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !password) {
      setError(t('auth.errorFillBoth'));
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      setSuccess(true);
      setTimeout(() => {
        navigate('/profile');
      }, 450);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-wrap">
      <div className="auth-split">
        {/* Left Side: Culinary Imagery & Editorial Quote */}
        <div className="auth-side-media">
          <img
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=85"
            alt="Warm culinary kitchen ambiance"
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
              {t('auth.quote1')}
            </p>
            <div
              style={{
                fontSize: 13,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                opacity: 0.8,
              }}
            >
              {t('auth.quote1Author')}
            </div>
          </div>
        </div>

        {/* Right Side: Authentication Card */}
        <div className="auth-card">
          <div className="eyebrow" style={{ color: 'var(--accent)' }}>
            {t('auth.loginEyebrow')}
          </div>

          <h1 className="serif" style={{ margin: '8px 0 10px', fontSize: 34 }}>
            {t('auth.loginTitle')}
          </h1>

          <p className="muted" style={{ margin: '0 0 28px', fontSize: 15, lineHeight: 1.5 }}>
            {t('auth.loginSubtitle')}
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
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/profile" className="btn btn-soft" style={{ minHeight: 36, padding: '0 12px', fontSize: 13 }}>
                  {t('nav.profile')}
                </Link>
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
            </div>
          )}

          <form className="form-stack" onSubmit={submit}>
            {/* Email Field */}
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
                  autoComplete="email"
                  required
                />
              </div>
            </label>

            {/* Password Field */}
            <label>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{t('auth.passwordLabel')}</span>
                <button
                  type="button"
                  style={{
                    fontSize: 12,
                    color: 'var(--muted)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                  onClick={() => {
                    setError('');
                    setInfo(t('auth.demoPasswordReset'));
                  }}
                >
                  {t('auth.forgotPassword')}
                </button>
              </div>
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
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.passwordPlaceholder')}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--muted)',
                    padding: 0,
                  }}
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {/* Error & Info & Success States */}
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

            {info && (
              <div
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'var(--paper-warm)',
                  color: 'var(--ink)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 13,
                  border: '1px solid var(--line)',
                }}
              >
                {info}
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
                <span>{t('auth.loginSuccess')}</span>
              </div>
            )}

            {/* Submit CTA */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || success}
              style={{ height: 48, fontSize: 15, marginTop: 4 }}
            >
              {loading ? t('auth.loggingIn') : t('auth.loginBtn')}
            </button>
          </form>

          {/* Footer note */}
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
            <span>{t('auth.noAccount')} </span>
            <Link
              to="/register"
              style={{ fontWeight: 600, color: 'var(--accent)', textDecoration: 'underline' }}
            >
              {t('auth.createAccount')}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
