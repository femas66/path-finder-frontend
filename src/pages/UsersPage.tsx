import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Eye, EyeOff, Lock, Search } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { Modal } from '../components/Modal';
import { useAuthState } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { adminUsersApi } from '../lib/api';
import type { AuthUser } from '../types/api';

const ROLE_OPTIONS = [
  { value: 'all', label: 'Semua Role' },
  { value: 'mahasiswa', label: 'Mahasiswa' },
  { value: 'mitra', label: 'Mitra' },
  { value: 'admin', label: 'Admin' },
] as const;

function roleBadgeClass(role: string): string {
  switch (role.toLowerCase()) {
    case 'admin':
      return 'badge badge-blue';
    case 'mitra':
      return 'badge badge-amber';
    case 'mahasiswa':
      return 'badge badge-green';
    default:
      return 'badge badge-slate';
  }
}

function roleLabel(role: string): string {
  switch (role.toLowerCase()) {
    case 'admin':
      return 'Admin';
    case 'mitra':
      return 'Mitra';
    case 'mahasiswa':
      return 'Mahasiswa';
    default:
      return role;
  }
}

export function UsersPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthState();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const debouncedSearch = useDebounce(search, 300);

  const [targetUser, setTargetUser] = useState<AuthUser | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data, isPending, error } = useQuery({
    queryKey: ['admin-users', page, debouncedSearch, roleFilter],
    queryFn: () =>
      adminUsersApi.list({
        page,
        size: 10,
        search: debouncedSearch,
        role: roleFilter,
      }),
  });

  const passwordMutation = useMutation({
    mutationFn: ({
      id,
      newPassword,
      newConfirmPassword,
    }: {
      id: string;
      newPassword: string;
      newConfirmPassword: string;
    }) =>
      adminUsersApi.updatePassword(id, {
        password: newPassword,
        confirm_password: newConfirmPassword,
      }),
    onSuccess: (updatedUser) => {
      setTargetUser(null);
      setPassword('');
      setConfirmPassword('');
      setFormError(null);
      setSuccessMessage(
        `Password untuk ${updatedUser.name} (${updatedUser.email}) berhasil diperbarui.`,
      );
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Gagal memperbarui password pengguna.',
      );
    },
  });

  const openPasswordModal = (user: AuthUser) => {
    passwordMutation.reset();
    setTargetUser(user);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError(null);
  };

  const closeModal = () => {
    if (passwordMutation.isPending) return;
    setTargetUser(null);
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!targetUser) return;

    if (password.length < 6) {
      setFormError('Password baru minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Konfirmasi password tidak cocok.');
      return;
    }

    setFormError(null);
    passwordMutation.mutate({
      id: targetUser.id,
      newPassword: password,
      newConfirmPassword: confirmPassword,
    });
  };

  const items = data?.items ?? [];
  const paging = data?.paging;

  return (
    <AdminLayout title="Manajemen Akun & Password">
      <div className="page-header">
        <div>
          <h1>Manajemen Akun & Password</h1>
          <p>
            Lihat seluruh akun pengguna (Mahasiswa, Mitra, dan Admin) serta atur
            atau ganti password kapan saja tanpa pengiriman email.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error instanceof Error
            ? error.message
            : 'Terjadi kesalahan saat memuat daftar pengguna.'}
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                className="input"
                aria-label="Cari pengguna berdasarkan nama, email, atau NIM"
                placeholder="Cari nama, email, atau NIM..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                style={{ paddingLeft: 34, width: 280 }}
              />
            </div>

            <select
              className="select"
              aria-label="Filter berdasarkan role"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              style={{ width: 170 }}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {paging && (
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Total {paging.total_item} pengguna
            </span>
          )}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Role</th>
                <th>NIM / Info</th>
                <th>Terdaftar</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={6}>Memuat daftar pengguna...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    Tidak ada pengguna yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                items.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        {isSelf && (
                          <span
                            className="badge badge-slate"
                            style={{ marginLeft: 8 }}
                          >
                            Anda
                          </span>
                        )}
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={roleBadgeClass(u.role)}>
                          {roleLabel(u.role)}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {u.nim
                          ? `NIM: ${u.nim}`
                          : u.industry
                            ? u.industry
                            : '—'}
                      </td>
                      <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {u.created_at
                          ? new Date(u.created_at).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openPasswordModal(u)}
                        >
                          <Lock size={13} aria-hidden="true" />
                          Atur Password
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {paging && paging.total_page > 1 && (
          <div className="pagination">
            <span>
              Halaman {paging.page} dari {paging.total_page}
            </span>
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Sebelumnya
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={page >= paging.total_page}
                onClick={() => setPage((p) => p + 1)}
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {targetUser && (
        <Modal title="Atur Password Pengguna" onClose={closeModal}>
          <div
            className="alert alert-info"
            style={{ flexDirection: 'column', gap: 4 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong>{targetUser.name}</strong>
              <span className={roleBadgeClass(targetUser.role)}>
                {roleLabel(targetUser.role)}
              </span>
            </div>
            <span style={{ fontSize: 13 }}>{targetUser.email}</span>
            {targetUser.nim && (
              <span style={{ fontSize: 12.5 }}>NIM: {targetUser.nim}</span>
            )}
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="admin-new-password">Password Baru *</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="admin-new-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingRight: 44 }}
                  placeholder="Minimal 6 karakter"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  maxLength={100}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                  }
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="admin-confirm-password">
                Konfirmasi Password Baru *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="admin-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingRight: 44 }}
                  placeholder="Ulangi password baru"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  maxLength={100}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Sembunyikan konfirmasi password'
                      : 'Tampilkan konfirmasi password'
                  }
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeModal}
                disabled={passwordMutation.isPending}
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={passwordMutation.isPending}
              >
                {passwordMutation.isPending
                  ? 'Menyimpan...'
                  : 'Simpan Password Baru'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AdminLayout>
  );
}
