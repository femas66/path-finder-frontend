import { useActionState, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuthActions, useAuthState } from '../context/AuthContext';

interface LoginFormState {
  error: string | null;
}

export function LoginPage() {
  const { user, isLoading } = useAuthState();
  const { login } = useAuthActions();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, isPending] = useActionState(
    async (_prev: LoginFormState, formData: FormData): Promise<LoginFormState> => {
      const email = String(formData.get('email') ?? '').trim();
      const password = String(formData.get('password') ?? '');

      if (!email || !password) {
        return { error: 'Email dan password wajib diisi.' };
      }

      try {
        await login(email, password);
        navigate('/dashboard', { replace: true });
        return { error: null };
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err.message
              : 'Gagal masuk. Periksa kembali email dan password Anda.',
        };
      }
    },
    { error: null },
  );

  if (!isLoading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth-shell">
      <div className="auth-header">
        <div className="auth-badge">
          <ShieldCheck size={14} aria-hidden="true" />
          PATHFINDER ADMIN PORTAL
        </div>
        <h1>Log In</h1>
        <p>Masuk menggunakan akun Administrator untuk mengelola sistem, statistik, dan undangan mitra.</p>
      </div>

      <main className="auth-card">
        {state.error && (
          <div className="alert alert-error" role="alert">
            {state.error}
          </div>
        )}

        <form action={formAction}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              placeholder="admin@pathfinder.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="Masukkan password"
                autoComplete="current-password"
                style={{ paddingRight: 42 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#64748b',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isPending}
            style={{ marginTop: 8 }}
          >
            {isPending ? 'MEMPROSES...' : 'MASUK'}
          </button>
        </form>

        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
            textAlign: 'center',
            fontSize: 13.5,
            color: 'var(--text-muted)',
          }}
        >
          Diundang sebagai Mitra Industri?{' '}
          <Link
            to="/mitra/join"
            style={{
              color: 'var(--primary)',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <KeyRound size={14} aria-hidden="true" />
            Aktivasi Kode 6 Digit
          </Link>
        </div>
      </main>
    </div>
  );
}
