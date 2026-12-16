import { lazy, Suspense, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuthState } from './context/AuthContext';

const ProjectHomePage = lazy(() =>
  import('./pages/ProjectHomePage').then((m) => ({ default: m.ProjectHomePage })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const MitraJoinPage = lazy(() =>
  import('./pages/MitraJoinPage').then((m) => ({ default: m.MitraJoinPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const UsersPage = lazy(() =>
  import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })),
);
const MahasiswaPage = lazy(() =>
  import('./pages/MahasiswaPage').then((m) => ({ default: m.MahasiswaPage })),
);
const InvitationsPage = lazy(() =>
  import('./pages/InvitationsPage').then((m) => ({ default: m.InvitationsPage })),
);
const JobsPage = lazy(() =>
  import('./pages/JobsPage').then((m) => ({ default: m.JobsPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function RouteFallback({ text }: { text: string }) {
  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        {text}
      </div>
    </div>
  );
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuthState();

  if (isLoading) {
    return <RouteFallback text="Memverifikasi sesi admin..." />;
  }

  if (!user || user.role.toLowerCase().trim() !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback text="Memuat halaman..." />}>
              <Routes>
                <Route path="/" element={<ProjectHomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/mitra/join" element={<MitraJoinPage />} />
                <Route
                  path="/dashboard"
                  element={
                    <RequireAdmin>
                      <DashboardPage />
                    </RequireAdmin>
                  }
                />
                <Route
                  path="/users"
                  element={
                    <RequireAdmin>
                      <UsersPage />
                    </RequireAdmin>
                  }
                />
                <Route
                  path="/mahasiswa"
                  element={
                    <RequireAdmin>
                      <MahasiswaPage />
                    </RequireAdmin>
                  }
                />
                <Route
                  path="/invitations"
                  element={
                    <RequireAdmin>
                      <InvitationsPage />
                    </RequireAdmin>
                  }
                />
                <Route
                  path="/jobs"
                  element={
                    <RequireAdmin>
                      <JobsPage />
                    </RequireAdmin>
                  }
                />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
