import { useCallback, useEffect, useState, type ReactNode } from "react";

import { authService } from "../services/auth.service";
import { setAccessToken } from "../../../api/client";

import type { AuthUser } from "../types/auth.types";
import { AuthContext, type AuthContextType } from "./authContext";
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  function login(token: string, authenticatedUser: AuthUser) {
    setAccessTokenState(token);
    setAccessToken(token);
    setUser(authenticatedUser);
  }

  const updateUser = useCallback((authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
  }, []);

  async function logout() {
    try {
      await authService.logout();
    } catch {
      // Continue with local logout even if the server request fails.
    } finally {
      setAccessTokenState(null);
      setAccessToken(null);
      setUser(null);
    }
  }
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const response = await authService.refresh();

        if (isMounted) {
          login(response.data.accessToken, response.data.user);
        }
      } catch {
        if (isMounted) {
          logout();
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const value: AuthContextType = {
    accessToken,
    user,
    isAuthenticated: Boolean(accessToken && user),
    isLoading,
    login,
    updateUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
