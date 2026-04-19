"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getCurrentUser, loginUser, registerUser } from "@/lib/api";

const TOKEN_STORAGE_KEY = "token";

const AuthContext = createContext(null);

const readStoredToken = () => {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(TOKEN_STORAGE_KEY) || "";
};

const storeToken = (token) => {
  if (typeof window === "undefined") {
    return;
  }

  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function hydrateAuth() {
      const storedToken = readStoredToken();

      if (!storedToken) {
        if (isMounted) {
          setToken("");
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const response = await getCurrentUser(storedToken);

        if (!isMounted) {
          return;
        }

        setToken(storedToken);
        setUser(response.user || null);
      } catch (error) {
        storeToken("");

        if (isMounted) {
          setToken("");
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    hydrateAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    const nextToken = response.token || "";

    storeToken(nextToken);
    setToken(nextToken);
    setUser(response.user || null);

    return response;
  };

  const register = async (payload) => {
    return registerUser(payload);
  };

  const logout = () => {
    storeToken("");
    setToken("");
    setUser(null);
  };

  const refreshUser = async () => {
    const activeToken = readStoredToken();

    if (!activeToken) {
      setToken("");
      setUser(null);
      return null;
    }

    const response = await getCurrentUser(activeToken);

    setToken(activeToken);
    setUser(response.user || null);

    return response.user || null;
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshUser,
    }),
    [token, user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}

export { TOKEN_STORAGE_KEY };
