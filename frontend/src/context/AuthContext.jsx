import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("ssb_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me").then(r => setUser(r.data.data.user)).catch(() => localStorage.removeItem("ssb_token")).finally(() => setLoading(false));
  }, []);
  const login = async credentials => {
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("ssb_token", data.data.token);
    setUser(data.data.user);
  };
  const register = async payload => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("ssb_token", data.data.token);
    setUser(data.data.user);
  };
  const logout = () => { localStorage.removeItem("ssb_token"); setUser(null); };
  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
