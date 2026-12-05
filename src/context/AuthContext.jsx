import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("fiit_token");
    if (!token) { setLoading(false); return; }
    authService.me()
      .then((result) => setUser(result.data.user))
      .catch(() => { localStorage.removeItem("fiit_token"); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const result = await authService.login(credentials);
    localStorage.setItem("fiit_token", result.data.token);
    setUser(result.data.user);
    return result.data.user;
  };

  const register = async (payload) => {
    const result = await authService.register(payload);
    localStorage.setItem("fiit_token", result.data.token);
    setUser(result.data.user);
    return result.data.user;
  };

  const logout = async () => {
    try { await authService.logout(); } catch (_) {}
    localStorage.removeItem("fiit_token");
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const result = await authService.updateProfile(payload);
    setUser(result.data.user);
    return result.data.user;
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
