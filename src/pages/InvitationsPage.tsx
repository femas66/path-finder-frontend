import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Check, Copy, Plus, Search } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { useDebounce } from '../hooks/useDebounce';
import { adminInvitationsApi } from '../lib/api';
import type { InvitationStatus, MitraInvitation } from '../types/api';

function statusBadge(status: InvitationStatus) {
  switch (status) {
    case 'active':
      return <span className="badge badge-green">Aktif</span>;
    case 'used':
      return <span className="badge badge-blue">Terpakai</span>;
    case 'expired':
      return <span className="badge badge-amber">Kedaluwarsa</span>;
    case 'revoked':
      return <span className="badge badge-red">Dicabut</span>;
  }
}

export function InvitationsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [note, setNote] = useState('');
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [latestCreated, setLatestCreated] = useState<MitraInvitation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedId) return;
    const timer = setTimeout(() => setCopiedId(null), 1800);
    return () => clearTimeout(timer);
  }, [copiedId]);

  const { data, isPending, error } = useQuery({
    queryKey: ['admin-invitations', page, statusFilter, debouncedSearch],
    queryFn: () =>
      adminInvitationsApi.list({
        page,
        size: 10,
        status: statusFilter,
        search: debouncedSearch,
      }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      adminInvitationsApi.create({
        note: note.trim() || undefined,
        expires_in_days: expiresInDays,
      }),
    onSuccess: (created) => {
      setLatestCreated(created);
      setNote('');
      setPage(1);
      queryClient.invalidateQueries({ queryKey: ['admin-invitations'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => adminInvitationsApi.revoke(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-invitations'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  const handleRevoke = (inv: MitraInvitation) => {
    if (!window.confirm(`Cabut kode undangan ${inv.code}?`)) return;
    revokeMutation.mutate(inv.id);
  };

  const copyCode = async (id: string, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
  };

  const items = data?.items ?? [];
  const paging = data?.paging;
  const activeError =
    error || createMutation.error || revokeMutation.error;

  return (
    <AdminLayout title="Undangan Mitra (6 Digit)">
      <div className="page-header">
        <div>
          <h1>Undangan Mitra Industri</h1>
          <p>Buat kode undangan 6 digit sekali pakai agar mitra baru dapat mendaftar & melengkapi profil awal.</p>
        </div>
      </div>

      {activeError && (
        <div className="alert alert-error" role="alert">
          {activeError instanceof Error
            ? activeError.message
            : 'Terjadi kesalahan saat memproses undangan.'}
        </div>
      )}

      <div className="two-col-grid">
        <div className="card col-5">
          <div className="card-title">Buat Kode Undangan Baru</div>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="inv-note">Catatan / Nama Calon Perusahaan (Opsional)</label>
              <input
                id="inv-note"
                className="input"
                placeholder="Contoh: PT Teknologi Batam"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={255}
              />
            </div>
            <div className="field">
              <label htmlFor="inv-days">Masa Berlaku (Hari)</label>
              <input
                id="inv-days"
                type="number"
                className="input"
                min={1}
                max={365}
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(Number(e.target.value))}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={createMutation.isPending}
            >
              <Plus size={16} aria-hidden="true" />
              {createMutation.isPending ? 'Membuat Kode...' : 'Generate Kode 6 Digit'}
            </button>
          </form>

          {latestCreated && (
            <div
              className="alert alert-success"
              role="status"
              aria-live="polite"
              style={{
                marginTop: 16,
                marginBottom: 0,
                flexDirection: 'column',
                alignItems: 'stretch',
              }}
            >
              <span style={{ fontWeight: 700 }}>Kode Undangan Siap Dibagikan:</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginTop: 6,
                }}
              >
                <span className="code-pill">{latestCreated.code}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyCode(latestCreated.id, latestCreated.code)}
                >
                  {copiedId === latestCreated.id ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === latestCreated.id ? 'Tersalin' : 'Salin'}
                </button>
              </div>
              <small style={{ color: '#166534' }}>
                Berlaku hingga {new Date(latestCreated.expired_at).toLocaleString('id-ID')}
              </small>
            </div>
          )}
        </div>

        <div className="card col-7">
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
                  aria-label="Cari kode atau catatan undangan"
                  placeholder="Cari kode / catatan..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  style={{ paddingLeft: 34, width: 220 }}
                />
              </div>
              <select
                className="select"
                aria-label="Filter status undangan"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                style={{ width: 'auto' }}
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="used">Terpakai</option>
                <option value="expired">Kedaluwarsa</option>
                <option value="revoked">Dicabut</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Catatan</th>
                  <th>Status</th>
                  <th>Kedaluwarsa</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {isPending ? (
                  <tr>
                    <td colSpan={5}>Memuat daftar undangan...</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ color: 'var(--text-muted)' }}>
                      Tidak ada undangan ditemukan.
                    </td>
                  </tr>
                ) : (
                  items.map((inv) => (
                    <tr key={inv.id}>
                      <td>
                        <span className="code-pill">{inv.code}</span>
                      </td>
                      <td>{inv.note || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                      <td>{statusBadge(inv.status)}</td>
                      <td>{new Date(inv.expired_at).toLocaleDateString('id-ID')}</td>
                      <td>
                        <div className="toolbar-group">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => copyCode(inv.id, inv.code)}
                            aria-label={`Salin kode ${inv.code}`}
                          >
                            {copiedId === inv.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                          {inv.status === 'active' && (
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => handleRevoke(inv)}
                              disabled={revokeMutation.isPending}
                            >
                              <Ban size={14} aria-hidden="true" />
                              Cabut
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {paging && paging.total_page > 1 && (
            <div className="pagination">
              <span>
                Halaman {paging.page} dari {paging.total_page} ({paging.total_item} total)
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
      </div>
    </AdminLayout>
  );
}
