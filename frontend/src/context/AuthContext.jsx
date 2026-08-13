import { createContext, useContext, useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await axiosClient.get("/auth/me");
        setUser(res.data);
      } catch {
        localStorage.removeItem("token");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const register = async (name, email, password) => {
    const res = await axiosClient.post("/auth/register", { name, email, password });
    localStorage.setItem("token", res.data.token);
    setUser(res.data);
    toast.success(`Welcome, ${res.data.name}!`);
    return res.data;
  };

  const login = async (email, password) => {
    const res = await axiosClient.post("/auth/login", { email, password });
    localStorage.setItem("token", res.data.token);
    setUser(res.data);
    toast.success(`Welcome back, ${res.data.name}!`);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    toast("Logged out");
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};