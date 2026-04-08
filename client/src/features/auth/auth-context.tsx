import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";
import { useQuery } from "@tanstack/react-query";
import { loginRequest, meRequest, registerRequest } from "./auth-api";
import type { AuthResponse, User } from "./auth-types";

const AUTH_TOKEN_KEY = "roleflow-token";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isBootstrapping: boolean;
  login: (input: { email: string; password: string }) => Promise<void>;
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function storeAuth(payload: AuthResponse) {
  localStorage.setItem(AUTH_TOKEN_KEY, payload.token);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [user, setUser] = useState<User | null>(null);

  const meQuery = useQuery({
    queryKey: ["auth", "me", token],
    queryFn: () => meRequest(token as string),
    enabled: Boolean(token),
    retry: false
  });

  useEffect(() => {
    if (meQuery.data?.user) {
      setUser(meQuery.data.user);
    }
  }, [meQuery.data]);

  useEffect(() => {
    if (meQuery.error) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setToken(null);
      setUser(null);
    }
  }, [meQuery.error]);

  async function login(input: { email: string; password: string }) {
    const payload = await loginRequest(input);
    storeAuth(payload);
    startTransition(() => {
      setToken(payload.token);
      setUser(payload.user);
    });
  }

  async function register(input: { name: string; email: string; password: string }) {
    const payload = await registerRequest(input);
    storeAuth(payload);
    startTransition(() => {
      setToken(payload.token);
      setUser(payload.user);
    });
  }

  function logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    startTransition(() => {
      setToken(null);
      setUser(null);
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isBootstrapping: Boolean(token) && meQuery.isLoading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
