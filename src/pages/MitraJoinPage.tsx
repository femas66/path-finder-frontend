import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, KeyRound } from 'lucide-react';
import { mitraOnboardingApi } from '../lib/api';

type Step = 'verify' | 'claim' | 'onboarding' | 'done';

export function MitraJoinPage() {
  const [step, setStep] = useState<Step>('verify');
  const [code, setCode] = useState('');
  const [inviteNote, setInviteNote] = useState<string | undefined>();
  const [mitraToken, setMitraToken] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [namaPerusahaan, setNamaPerusahaan] = useState('');
  const [alamat, setAlamat] = useState('');
  const [bidangIndustri, setBidangIndustri] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [noTelepon, setNoTelepon] = useState('');
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await mitraOnboardingApi.verifyCode(code.trim());
      setInviteNote(res.note);
      if (res.note && !namaPerusahaan) setNamaPerusahaan(res.note);
      setStep('claim');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kode undangan tidak valid.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaim = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await mitraOnboardingApi.claimCode({
        code: code.trim(),
        email: email.trim(),
        password,
        confirm_password: confirmPassword,
      });
      setMitraToken(res.token);
      setStep('onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengklaim kode undangan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOnboarding = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await mitraOnboardingApi.submitOnboardingProfile(mitraToken, {
        nama_perusahaan: namaPerusahaan.trim(),
        alamat: alamat.trim(),
        bidang_industri: bidangIndustri.trim(),
        deskripsi: deskripsi.trim() || undefined,
        no_telepon: noTelepon.trim() || undefined,
        website: website.trim() || undefined,
      });
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan profil awal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-header">
        <div className="auth-badge">
          <Building2 size={14} />
          AKTIVASI MITRA INDUSTRI
        </div>
        <h1>
          {step === 'verify' && 'Masukkan Kode Undangan'}
          {step === 'claim' && 'Buat Akun Mitra'}
          {step === 'onboarding' && 'Lengkapi Profil Perusahaan'}
          {step === 'done' && 'Aktivasi Selesai!'}
        </h1>
        <p>
          {step === 'verify' && 'Masukkan kode undangan 6 digit dari Administrator PathFinder.'}
          {step === 'claim' && 'Kode valid. Silakan buat email & password untuk akun mitra Anda.'}
          {step === 'onboarding' && 'Lengkapi profil awal perusahaan Anda sebelum menggunakan aplikasi mobile.'}
          {step === 'done' && 'Akun mitra dan profil perusahaan Anda telah aktif dan siap digunakan di aplikasi mobile PathFinder.'}
        </p>
      </div>

      <main className={`auth-card ${step === 'onboarding' ? 'wide' : ''}`}>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {step === 'verify' && (
          <form onSubmit={handleVerify}>
            <div className="field">
              <label htmlFor="invite-code">Kode Undangan (6 Digit)</label>
              <input
                id="invite-code"
                className="input"
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric"
                maxLength={6}
                required
                style={{ fontSize: 22, letterSpacing: '0.28em', textAlign: 'center', fontWeight: 800 }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={submitting || code.length !== 6}>
              <KeyRound size={16} />
              {submitting ? 'MEMERIKSA...' : 'CEK KODE UNDANGAN'}
            </button>
          </form>
        )}

        {step === 'claim' && (
          <form onSubmit={handleClaim}>
            {inviteNote && (
              <div className="alert alert-info">
                Undangan untuk: <strong>{inviteNote}</strong>
              </div>
            )}
            <div className="field">
              <label htmlFor="mitra-email">Email Perusahaan</label>
              <input
                id="mitra-email"
                type="email"
                className="input"
                placeholder="hr@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="mitra-pass">Password</label>
              <input
                id="mitra-pass"
                type="password"
                className="input"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="mitra-pass2">Konfirmasi Password</label>
              <input
                id="mitra-pass2"
                type="password"
                className="input"
                placeholder="Ulangi password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'MEMBUAT AKUN...' : 'LANJUT KE PROFIL PERUSAHAAN'}
            </button>
          </form>
        )}

        {step === 'onboarding' && (
          <form onSubmit={handleOnboarding}>
            <div className="field">
              <label htmlFor="onb-name">Nama Perusahaan *</label>
              <input
                id="onb-name"
                className="input"
                placeholder="PT Inovasi Digital"
                value={namaPerusahaan}
                onChange={(e) => setNamaPerusahaan(e.target.value)}
                minLength={2}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="onb-industry">Bidang Industri *</label>
              <input
                id="onb-industry"
                className="input"
                placeholder="Teknologi Informasi / Software"
                value={bidangIndustri}
                onChange={(e) => setBidangIndustri(e.target.value)}
                minLength={2}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="onb-address">Alamat Lengkap *</label>
              <textarea
                id="onb-address"
                className="textarea"
                placeholder="Jl. Ahmad Yani No. 10, Batam"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                minLength={5}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="onb-desc">Deskripsi Perusahaan (Opsional)</label>
              <textarea
                id="onb-desc"
                className="textarea"
                placeholder="Profil singkat perusahaan..."
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
              />
            </div>
            <div className="two-col-grid" style={{ marginBottom: 0 }}>
              <div className="field col-6" style={{ marginBottom: 12 }}>
                <label htmlFor="onb-phone">No. Telepon (Opsional)</label>
                <input
                  id="onb-phone"
                  className="input"
                  placeholder="08123456789"
                  value={noTelepon}
                  onChange={(e) => setNoTelepon(e.target.value)}
                />
              </div>
              <div className="field col-6" style={{ marginBottom: 12 }}>
                <label htmlFor="onb-web">Website (Opsional)</label>
                <input
                  id="onb-web"
                  className="input"
                  placeholder="https://perusahaan.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'MENYIMPAN...' : 'SELESAIKAN PROFIL AWAL'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <CheckCircle2 size={52} color="var(--success)" style={{ marginBottom: 12 }} />
            <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--text-body)' }}>
              Silakan masuk melalui aplikasi mobile PathFinder menggunakan email <strong>{email}</strong>.
            </p>
            <Link to="/login" className="btn btn-secondary">
              Kembali ke Halaman Login
            </Link>
          </div>
        )}

        {step !== 'done' && (
          <div style={{ marginTop: 18, textAlign: 'center', fontSize: 13 }}>
            <Link to="/login" style={{ color: 'var(--text-muted)' }}>
              ← Kembali ke Login Admin
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
