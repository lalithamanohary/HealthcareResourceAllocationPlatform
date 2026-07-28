import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

  useEffect(() => {
    const bootstrapUser = async () => {
      const token = localStorage.getItem("hrap_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
      } catch (error) {
        localStorage.removeItem("hrap_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrapUser();
  }, []);

  const login = async (credentials) => {
    const payload = {
      ...credentials,
      email: normalizeEmail(credentials.email)
    };
    const { data } = await api.post("/auth/login", payload);
    localStorage.setItem("hrap_token", data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const normalizedPayload = {
      ...payload,
      email: normalizeEmail(payload.email)
    };
    const { data } = await api.post("/auth/register", normalizedPayload);
    localStorage.setItem("hrap_token", data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("hrap_token");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
};
