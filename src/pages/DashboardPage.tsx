import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Briefcase,
  Building2,
  FileCheck2,
  GraduationCap,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { adminStatsApi } from '../lib/api';

export function DashboardPage() {
  const [months, setMonths] = useState<number>(6);

  const {
    data: stats,
    isPending,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin-statistics', months],
    queryFn: () => adminStatsApi.getStatistics(months),
  });

  const summary = stats?.summary;
  const maxTrend = Math.max(
    1,
    ...(stats?.monthly_trends.flatMap((m) => [
      m.new_mahasiswa,
      m.new_mitra,
      m.new_jobs,
      m.new_applications,
    ]) ?? [1]),
  );

  const maxCategory = Math.max(
    1,
    ...(stats?.job_categories.map((c) => c.total) ?? [1]),
  );

  return (
    <AdminLayout title="Statistik & Analitik">
      <div className="page-header">
        <div>
          <h1>Ringkasan Ekosistem PathFinder</h1>
          <p>Pantau keterserapan magang mahasiswa, aktivitas mitra, lowongan, dan undangan.</p>
        </div>
        <div className="toolbar-group">
          <select
            className="select"
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            style={{ width: 'auto', minWidth: 160 }}
            aria-label="Rentang bulan"
          >
            <option value={3}>3 Bulan Terakhir</option>
            <option value={6}>6 Bulan Terakhir</option>
            <option value={12}>12 Bulan Terakhir</option>
            <option value={24}>24 Bulan Terakhir</option>
          </select>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Muat Ulang
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error instanceof Error ? error.message : 'Gagal memuat statistik.'}
        </div>
      )}

      {isPending && !stats ? (
        <div className="card">Memuat data statistik...</div>
      ) : summary ? (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-top">
                <span>Total Mahasiswa</span>
                <div
                  className="kpi-icon"
                  style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
                >
                  <GraduationCap size={18} aria-hidden="true" />
                </div>
              </div>
              <div className="kpi-value">{summary.total_mahasiswa}</div>
              <div className="kpi-sub">
                {summary.mahasiswa_with_story} isi cerita · {summary.mahasiswa_without_story} belum
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Mitra Industri</span>
                <div
                  className="kpi-icon"
                  style={{ background: 'var(--secondary-soft)', color: 'var(--secondary)' }}
                >
                  <Building2 size={18} aria-hidden="true" />
                </div>
              </div>
              <div className="kpi-value">{summary.total_mitra}</div>
              <div className="kpi-sub">
                {summary.active_invitations} undangan aktif · {summary.used_invitations} terpakai
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Lowongan Magang</span>
                <div
                  className="kpi-icon"
                  style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}
                >
                  <Briefcase size={18} aria-hidden="true" />
                </div>
              </div>
              <div className="kpi-value">{summary.total_jobs}</div>
              <div className="kpi-sub">
                {summary.active_jobs} aktif · {summary.closed_jobs} ditutup
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Keterserapan Magang</span>
                <div
                  className="kpi-icon"
                  style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
                >
                  <FileCheck2 size={18} aria-hidden="true" />
                </div>
              </div>
              <div className="kpi-value">{summary.internship_absorption_rate.toFixed(1)}%</div>
              <div className="kpi-sub">
                {summary.mahasiswa_accepted_internship} mahasiswa diterima ({summary.total_applications} lamaran)
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span>Undangan Mitra</span>
                <div
                  className="kpi-icon"
                  style={{ background: '#f1f5f9', color: '#334155' }}
                >
                  <KeyRound size={18} aria-hidden="true" />
                </div>
              </div>
              <div className="kpi-value">{summary.total_invitations}</div>
              <div className="kpi-sub">
                {summary.expired_invitations} kedaluwarsa · {summary.revoked_invitations} dicabut
              </div>
            </div>
          </div>

          <div className="two-col-grid">
            <div className="card col-7">
              <div className="card-title">
                <span>Tren Bulanan ({stats.months} Bulan)</span>
                <div className="toolbar-group" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  <span style={{ color: 'var(--primary)' }}>● Mahasiswa</span>
                  <span style={{ color: 'var(--secondary)' }}>● Mitra</span>
                  <span style={{ color: 'var(--warning)' }}>● Lowongan</span>
                  <span style={{ color: 'var(--success)' }}>● Lamaran</span>
                </div>
              </div>

              <div className="trend-chart">
                {stats.monthly_trends.map((item) => (
                  <div key={item.month} className="trend-col">
                    <div className="trend-bars">
                      <div
                        className="trend-bar"
                        style={{
                          height: `${Math.max(4, (item.new_mahasiswa / maxTrend) * 100)}%`,
                          background: 'var(--primary)',
                        }}
                        title={`Mahasiswa baru: ${item.new_mahasiswa}`}
                      />
                      <div
                        className="trend-bar"
                        style={{
                          height: `${Math.max(4, (item.new_mitra / maxTrend) * 100)}%`,
                          background: 'var(--secondary)',
                        }}
                        title={`Mitra baru: ${item.new_mitra}`}
                      />
                      <div
                        className="trend-bar"
                        style={{
                          height: `${Math.max(4, (item.new_jobs / maxTrend) * 100)}%`,
                          background: 'var(--warning)',
                        }}
                        title={`Lowongan baru: ${item.new_jobs}`}
                      />
                      <div
                        className="trend-bar"
                        style={{
                          height: `${Math.max(4, (item.new_applications / maxTrend) * 100)}%`,
                          background: 'var(--success)',
                        }}
                        title={`Lamaran masuk: ${item.new_applications}`}
                      />
                    </div>
                    <span className="trend-label">{item.month}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card col-5">
              <div className="card-title">
                <span>Status Lamaran Magang</span>
                <span className="badge badge-green">
                  Acceptance: {stats.application_statuses.acceptance_rate.toFixed(1)}%
                </span>
              </div>

              {[
                {
                  label: 'Menunggu Seleksi (Pending)',
                  value: stats.application_statuses.pending,
                  color: 'var(--warning)',
                },
                {
                  label: 'Diterima (Accepted)',
                  value: stats.application_statuses.accepted,
                  color: 'var(--success)',
                },
                {
                  label: 'Ditolak (Rejected)',
                  value: stats.application_statuses.rejected,
                  color: 'var(--danger)',
                },
              ].map((row) => {
                const total = Math.max(1, summary.total_applications);
                return (
                  <div key={row.label} className="bar-row">
                    <div className="bar-row-head">
                      <span>{row.label}</span>
                      <span>{row.value}</span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${(row.value / total) * 100}%`,
                          background: row.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              <div
                style={{
                  marginTop: 20,
                  paddingTop: 14,
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  color: 'var(--text-muted)',
                }}
              >
                <span>Total Lamaran Diproses</span>
                <strong style={{ color: 'var(--text-main)' }}>
                  {summary.total_applications}
                </strong>
              </div>
            </div>
          </div>

          <div className="two-col-grid">
            <div className="card col-6">
              <div className="card-title">Distribusi Kategori Lowongan</div>
              {stats.job_categories.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
                  Belum ada data kategori lowongan.
                </p>
              ) : (
                stats.job_categories.map((cat) => (
                  <div key={cat.category} className="bar-row">
                    <div className="bar-row-head">
                      <span>{cat.category}</span>
                      <span>
                        {cat.total} ({cat.active} aktif)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${(cat.total / maxCategory) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="card col-6">
              <div className="card-title">Top 5 Mitra Teraktif</div>
              {stats.top_companies.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
                  Belum ada data mitra aktif.
                </p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Perusahaan</th>
                        <th>Lowongan</th>
                        <th>Pelamar</th>
                        <th>Diterima</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.top_companies.map((c) => (
                        <tr key={c.mitra_id}>
                          <td>
                            <strong>{c.company_name}</strong>
                          </td>
                          <td>{c.total_jobs}</td>
                          <td>{c.total_applications}</td>
                          <td>
                            <span className="badge badge-green">
                              {c.accepted_applications}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </AdminLayout>
  );
}
