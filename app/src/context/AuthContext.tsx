"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  login as loginRequest,
  register as registerRequest,
  logout as logoutRequest,
  type RegisterPayload,
} from "@/lib/api/auth";
import { fetchMe, type Me } from "@/lib/api/accounts";
import { registerSessionExpiredHandler, setAccessToken, silentRefresh } from "@/lib/api/browserClient";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: Me | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  /** Swap in a fresher /accounts/me/ response, e.g. the one a PATCH to /me returns. */
  updateUser: (me: Me) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const signOut = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(signOut);
  }, [signOut]);

  // Hard reload: the access token is gone from memory, so silently mint a
  // fresh one from the httpOnly refresh cookie before deciding auth state.
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const access = await silentRefresh();
      if (!access) {
        if (!cancelled) {
          setStatus("unauthenticated");
        }
        return;
      }
      setAccessToken(access);
      try {
        const me = await fetchMe();
        if (!cancelled) {
          setUser(me);
          setStatus("authenticated");
        }
      } catch {
        if (!cancelled) {
          setAccessToken(null);
          setStatus("unauthenticated");
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const access = await loginRequest(email, password);
    setAccessToken(access);
    const me = await fetchMe();
    setUser(me);
    setStatus("authenticated");
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload) => {
      await registerRequest(payload);
      await login(payload.email, payload.password);
    },
    [login]
  );

  const logout = useCallback(async () => {
    await logoutRequest();
    signOut();
  }, [signOut]);

  const updateUser = useCallback((me: Me) => {
    setUser(me);
  }, []);

  const value = useMemo(
    () => ({ user, status, login, register, logout, updateUser }),
    [user, status, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
