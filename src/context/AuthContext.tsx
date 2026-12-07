import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError, authApi, TOKEN_STORAGE_KEY } from '../lib/api';
import type { AuthUser } from '../types/api';

interface AuthStateValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
}

interface AuthActionsValue {
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthStateContext = createContext<AuthStateValue | null>(null);
const AuthActionsContext = createContext<AuthActionsValue | null>(null);

const USER_STORAGE_KEY = 'pathfinder_admin_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY),
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const clearAuth = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    queryClient.clear();
  };

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!savedToken) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const currentUser = await authApi.me(savedToken);
        if (currentUser.role.toLowerCase().trim() !== 'admin') {
          clearAuth();
        } else if (active) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
          setToken(savedToken);
          setUser(currentUser);
        }
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          clearAuth();
        } else {
          const cachedRaw = localStorage.getItem(USER_STORAGE_KEY);
          if (cachedRaw && active) {
            try {
              const cached = JSON.parse(cachedRaw) as AuthUser;
              if (cached.role.toLowerCase().trim() === 'admin') {
                setUser(cached);
              } else {
                clearAuth();
              }
            } catch {
              clearAuth();
            }
          }
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const session = await authApi.login(email, password);
    if (session.user.role.toLowerCase().trim() !== 'admin') {
      clearAuth();
      throw new Error(
        'Hanya akun dengan role admin yang dapat masuk ke portal web admin.',
      );
    }
    localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
    setToken(session.token);
    setUser(session.user);
    return session.user;
  };

  const logout = () => {
    clearAuth();
  };

  return (
    <AuthStateContext.Provider value={{ user, token, isLoading }}>
      <AuthActionsContext.Provider value={{ login, logout }}>
        {children}
      </AuthActionsContext.Provider>
    </AuthStateContext.Provider>
  );
}

export function useAuthState(): AuthStateValue {
  const ctx = useContext(AuthStateContext);
  if (!ctx) {
    throw new Error('useAuthState must be used inside AuthProvider');
  }
  return ctx;
}

export function useAuthActions(): AuthActionsValue {
  const ctx = useContext(AuthActionsContext);
  if (!ctx) {
    throw new Error('useAuthActions must be used inside AuthProvider');
  }
  return ctx;
}

export function useAuth(): AuthStateValue & AuthActionsValue {
  return { ...useAuthState(), ...useAuthActions() };
}
