import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  GraduationCap,
  KeyRound,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import logo from '../assets/logo.png';
import { useAuthActions, useAuthState } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Statistik Admin', icon: BarChart3 },
  { to: '/users', label: 'Manajemen Akun', icon: Users },
  { to: '/mahasiswa', label: 'Data Mahasiswa', icon: GraduationCap },
  { to: '/invitations', label: 'Undangan Mitra', icon: KeyRound },
  { to: '/jobs', label: 'Katalog Lowongan', icon: Briefcase },
];

export function AdminLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { user } = useAuthState();
  const { logout } = useAuthActions();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      {drawerOpen && (
        <button
          type="button"
          className="drawer-backdrop open"
          onClick={() => setDrawerOpen(false)}
          aria-label="Tutup navigasi"
          style={{ border: 'none', padding: 0 }}
        />
      )}
      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Sidebar admin">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <img src={logo} alt="Logo PathFinder" className="sidebar-logo-img" />
          </div>
          <div className="sidebar-brand-text">
            <h2>PathFinder</h2>
            <span>Admin Web Portal</span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              borderColor: 'rgba(255,255,255,0.2)',
              color: '#fff',
            }}
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Menu utama">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu"
              aria-expanded={drawerOpen}
            >
              <Menu size={18} />
            </button>
            <strong style={{ fontSize: 16 }}>{title}</strong>
          </div>

          <div className="topbar-right">
            <div className="topbar-user">
              <span className="topbar-user-name">{user?.name || 'Administrator'}</span>
              <span className="badge badge-blue">
                {user?.role ? user.role.toUpperCase() : 'ADMIN'}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={handleLogout}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
