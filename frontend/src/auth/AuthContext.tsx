import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { adminApi, authApi } from "@/api/auth.ts";
import { getAuthToken, setAuthToken } from "@/api/client.ts";
import type { AuthUser } from "@/types/auth.ts";

const ADMIN_TOKEN_KEY = "admin_token";

interface AuthContextValue {
  user: AuthUser | null;
  ready: boolean;
  impersonating: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  loginAs: (userId: number) => Promise<void>;
  returnToAdmin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [impersonating, setImpersonating] = useState(
    () => sessionStorage.getItem(ADMIN_TOKEN_KEY) !== null,
  );

  useEffect(() => {
    const token = getAuthToken();

    if (!token) {
      setReady(true);
      return;
    }

    authApi
      .me()
      .then((response) => setUser(response.user))
      .catch(() => {
        setAuthToken(null);
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setImpersonating(false);
      })
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      impersonating,
      async login(email, password) {
        const response = await authApi.login({ email, password });
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setImpersonating(false);
        setAuthToken(response.token);
        setUser(response.user);
      },
      async register(name, email, password, passwordConfirmation) {
        const response = await authApi.register({
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
        });
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setImpersonating(false);
        setAuthToken(response.token);
        setUser(response.user);
      },
      async logout() {
        try {
          await authApi.logout();
        } catch {
          // Токен уже недействителен — локальную сессию всё равно закрываем.
        }

        setAuthToken(null);
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setImpersonating(false);
        setUser(null);
        navigate("/login");
      },
      async loginAs(userId) {
        const currentToken = getAuthToken();
        const response = await adminApi.loginAs(userId);

        if (currentToken) {
          sessionStorage.setItem(ADMIN_TOKEN_KEY, currentToken);
        }

        setAuthToken(response.token);
        setUser(response.user);
        setImpersonating(true);
        navigate("/");
      },
      async returnToAdmin() {
        const adminToken = sessionStorage.getItem(ADMIN_TOKEN_KEY);

        if (!adminToken) {
          return;
        }

        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setAuthToken(adminToken);
        setImpersonating(false);
        const response = await authApi.me();
        setUser(response.user);
        navigate("/admin");
      },
    }),
    [impersonating, navigate, ready, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth используется внутри AuthProvider");
  }

  return context;
}
