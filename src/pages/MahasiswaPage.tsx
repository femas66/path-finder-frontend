import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { Modal } from '../components/Modal';
import { useDebounce } from '../hooks/useDebounce';
import { adminMahasiswaApi } from '../lib/api';
import type { Mahasiswa } from '../types/api';

interface FormState {
  name: string;
  email: string;
  nim: string;
  password: string;
  profile_picture: string;
  cv: string;
  portfolio_url: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  email: '',
  nim: '',
  password: '',
  profile_picture: '',
  cv: '',
  portfolio_url: '',
};

export function MahasiswaPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const { data, isPending, error } = useQuery({
    queryKey: ['admin-mahasiswa', page, debouncedSearch],
    queryFn: () =>
      adminMahasiswaApi.list({ page, size: 10, search: debouncedSearch }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (modalMode === 'create') {
        return adminMahasiswaApi.create({
          name: form.name.trim(),
          email: form.email.trim(),
          nim: form.nim.trim(),
          profile_picture: form.profile_picture.trim() || undefined,
          cv: form.cv.trim() || undefined,
          portfolio_url: form.portfolio_url.trim() || undefined,
        });
      }
      if (modalMode === 'edit' && editingId) {
        return adminMahasiswaApi.update(editingId, {
          name: form.name.trim() || undefined,
          email: form.email.trim() || undefined,
          nim: form.nim.trim() || undefined,
          password: form.password || undefined,
          profile_picture: form.profile_picture.trim() || undefined,
          cv: form.cv.trim() || undefined,
          portfolio_url: form.portfolio_url.trim() || undefined,
        });
      }
      return null;
    },
    onSuccess: () => {
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-mahasiswa'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminMahasiswaApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-mahasiswa'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
    },
  });

  const openCreate = () => {
    saveMutation.reset();
    setForm(EMPTY_FORM);
    setEditingId(null);
    setModalMode('create');
  };

  const openEdit = (mhs: Mahasiswa) => {
    saveMutation.reset();
    setForm({
      name: mhs.name,
      email: mhs.email,
      nim: mhs.nim,
      password: '',
      profile_picture: mhs.profile_picture ?? '',
      cv: mhs.cv ?? '',
      portfolio_url: mhs.portfolio_url ?? '',
    });
    setEditingId(mhs.id);
    setModalMode('edit');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const handleDelete = (mhs: Mahasiswa) => {
    if (!window.confirm(`Hapus mahasiswa "${mhs.name}" (${mhs.nim})?`)) return;
    deleteMutation.mutate(mhs.id);
  };

  const items = data?.items ?? [];
  const paging = data?.paging;
  const activeError = error || saveMutation.error || deleteMutation.error;

  return (
    <AdminLayout title="Kelola Mahasiswa">
      <div className="page-header">
        <div>
          <h1>Data Mahasiswa</h1>
          <p>Tambah, cari, perbarui, atau hapus akun mahasiswa Program Studi.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Tambah Mahasiswa
        </button>
      </div>

      {activeError && (
        <div className="alert alert-error" role="alert">
          {activeError instanceof Error
            ? activeError.message
            : 'Terjadi kesalahan saat memproses data mahasiswa.'}
        </div>
      )}

      <div className="card">
        <div className="toolbar">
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
              aria-label="Cari mahasiswa berdasarkan nama, NIM, atau email"
              placeholder="Cari nama, NIM, atau email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              style={{ paddingLeft: 34, width: 280 }}
            />
          </div>
          {paging && (
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Total {paging.total_item} mahasiswa
            </span>
          )}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>NIM</th>
                <th>Nama</th>
                <th>Email</th>
                <th>Kelengkapan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={5}>Memuat data mahasiswa...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: 'var(--text-muted)' }}>
                    Belum ada data mahasiswa.
                  </td>
                </tr>
              ) : (
                items.map((mhs) => {
                  const complete = Boolean(
                    mhs.profile_picture && mhs.cv && mhs.portfolio_url,
                  );
                  return (
                    <tr key={mhs.id}>
                      <td>
                        <strong>{mhs.nim || '—'}</strong>
                      </td>
                      <td>{mhs.name}</td>
                      <td>{mhs.email}</td>
                      <td>
                        {complete ? (
                          <span className="badge badge-green">Profil Lengkap</span>
                        ) : (
                          <span className="badge badge-slate">Belum Lengkap</span>
                        )}
                      </td>
                      <td>
                        <div className="toolbar-group">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEdit(mhs)}
                          >
                            <Pencil size={13} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => handleDelete(mhs)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            Hapus
                          </button>
                        </div>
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

      {modalMode && (
        <Modal
          title={modalMode === 'create' ? 'Tambah Mahasiswa Baru' : 'Edit Mahasiswa'}
          onClose={() => setModalMode(null)}
        >
          {modalMode === 'create' && (
            <div className="alert alert-info">
              Password awal akun mahasiswa otomatis diset sama dengan NIM.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="mhs-name">Nama Lengkap *</label>
              <input
                id="mhs-name"
                className="input"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
                minLength={3}
              />
            </div>
            <div className="field">
              <label htmlFor="mhs-nim">NIM *</label>
              <input
                id="mhs-nim"
                className="input"
                value={form.nim}
                onChange={(e) => setForm((f) => ({ ...f, nim: e.target.value }))}
                required
                minLength={5}
              />
            </div>
            <div className="field">
              <label htmlFor="mhs-email">Email *</label>
              <input
                id="mhs-email"
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            {modalMode === 'edit' && (
              <div className="field">
                <label htmlFor="mhs-pass">Password Baru (Opsional)</label>
                <input
                  id="mhs-pass"
                  type="password"
                  className="input"
                  placeholder="Kosongkan jika tidak diubah"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  minLength={6}
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="mhs-cv">URL CV (Opsional)</label>
              <input
                id="mhs-cv"
                className="input"
                placeholder="https://..."
                value={form.cv}
                onChange={(e) => setForm((f) => ({ ...f, cv: e.target.value }))}
              />
            </div>
            <div className="field">
              <label htmlFor="mhs-port">URL Portofolio (Opsional)</label>
              <input
                id="mhs-port"
                className="input"
                placeholder="https://..."
                value={form.portfolio_url}
                onChange={(e) => setForm((f) => ({ ...f, portfolio_url: e.target.value }))}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setModalMode(null)}
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AdminLayout>
  );
}
