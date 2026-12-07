import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, MapPin, Search } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { Modal } from '../components/Modal';
import { useDebounce } from '../hooks/useDebounce';
import { jobsApi } from '../lib/api';
import type { JobVacancy } from '../types/api';

const CATEGORIES = [
  'Software Engineer Intern',
  'Backend Developer Intern',
  'Mobile Developer Intern',
  'Frontend Developer Intern',
  'Data Analyst Intern',
  'UI/UX Designer Intern',
  'QA Engineer Intern',
  'Network & IT Support Intern',
];

export function JobsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState<JobVacancy | null>(null);

  const { data, isPending, error } = useQuery({
    queryKey: ['admin-jobs', page, debouncedSearch, category, status],
    queryFn: () =>
      jobsApi.list({
        page,
        size: 10,
        search: debouncedSearch,
        category,
        status,
      }),
  });

  const items = data?.items ?? [];
  const paging = data?.paging;

  return (
    <AdminLayout title="Katalog Lowongan Magang">
      <div className="page-header">
        <div>
          <h1>Katalog Lowongan Magang</h1>
          <p>Pantau seluruh lowongan aktif maupun ditutup dari mitra industri dan katalog platform.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error instanceof Error ? error.message : 'Gagal memuat katalog lowongan.'}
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
                aria-label="Cari lowongan berdasarkan posisi atau perusahaan"
                placeholder="Cari posisi / perusahaan..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                style={{ paddingLeft: 34, width: 240 }}
              />
            </div>

            <select
              className="select"
              aria-label="Filter kategori lowongan"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              style={{ width: 'auto' }}
            >
              <option value="">Semua Kategori</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="select"
              aria-label="Filter status lowongan"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              style={{ width: 'auto' }}
            >
              <option value="">Default (Aktif)</option>
              <option value="aktif">Aktif</option>
              <option value="ditutup">Ditutup</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Judul Posisi</th>
                <th>Perusahaan</th>
                <th>Kategori</th>
                <th>Lokasi / Tipe</th>
                <th>Status</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={6}>Memuat lowongan...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    Tidak ada lowongan ditemukan.
                  </td>
                </tr>
              ) : (
                items.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <strong>{job.title}</strong>
                    </td>
                    <td>{job.company || '—'}</td>
                    <td>{job.category}</td>
                    <td>
                      {job.location || '—'} {job.work_type ? `· ${job.work_type}` : ''}
                    </td>
                    <td>
                      {job.status === 'aktif' ? (
                        <span className="badge badge-green">Aktif</span>
                      ) : (
                        <span className="badge badge-slate">Ditutup</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelected(job)}
                      >
                        <Eye size={14} aria-hidden="true" />
                        Lihat
                      </button>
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
              Halaman {paging.page} dari {paging.total_page} ({paging.total_item} lowongan)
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

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div className="toolbar-group" style={{ marginBottom: 14 }}>
            <span className="badge badge-blue">{selected.category}</span>
            <span className="badge badge-slate">
              <MapPin size={12} aria-hidden="true" />
              {selected.location || 'Indonesia'}
            </span>
            {selected.work_type && (
              <span className="badge badge-slate">{selected.work_type}</span>
            )}
          </div>

          <p style={{ margin: '0 0 12px', fontSize: 13.5, fontWeight: 700 }}>
            Perusahaan: {selected.company || '—'}
          </p>
          <p style={{ margin: '0 0 16px', fontSize: 13.5, lineHeight: 1.55, color: 'var(--text-body)' }}>
            {selected.description}
          </p>

          {selected.required_skills?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <strong style={{ fontSize: 12.5, display: 'block', marginBottom: 6 }}>
                Skill Wajib:
              </strong>
              <div className="toolbar-group">
                {selected.required_skills.map((skill) => (
                  <span key={skill} className="badge badge-blue">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {selected.optional_skills?.length > 0 && (
            <div>
              <strong style={{ fontSize: 12.5, display: 'block', marginBottom: 6 }}>
                Skill Opsional:
              </strong>
              <div className="toolbar-group">
                {selected.optional_skills.map((skill) => (
                  <span key={skill} className="badge badge-slate">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}
    </AdminLayout>
  );
}
