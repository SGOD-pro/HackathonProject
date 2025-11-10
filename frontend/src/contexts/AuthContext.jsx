import { createContext, useContext, useEffect, useState, useTransition } from 'react';
import api from '../utils/FetchClass';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isPending, startTransition] = useTransition()
  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await api.post("/auth/login", { email, password }, {
        "Content-Type": "application/json",
        credentials: "include",
      });
      setUser({ email: data.user.email, role: data.user.role, id: data.user.id });
      localStorage.setItem("token", data.token);
      return data;
    } catch (error) {
      console.error("Login failed:", error);

      // Fallback demo login
      const demoCredentials = [
        { email: "teacher@demo.com", password: "demo123", role: "teacher" },
        { email: "student@demo.com", password: "demo123", role: "student" },
        { email: "admin@demo.com", password: "demo123", role: "admin" },
      ];

      const foundUser = demoCredentials.find(
        (u) => u.email === email && u.password === password
      );

      if (foundUser) {
        setUser({ email: foundUser.email, role: foundUser.role });
        return foundUser;
      }

      throw new Error(error.message);
    } finally {
      setLoading(false);
    }
  };


  const logout = async () => {
    const data = await api.post("/auth/logout", {}, {
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
    });
    console.log(data)
    setUser(null);
  };
  const autoLogin = async () => {
    try {
      setLoading(true);
      const data = await api.post("/auth/refresh", {}, {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
      });
      setUser({ email: data.user.email, role: data.user.role });
    } catch (error) {
      console.error("Auto login failed:", error);
    } finally {
      setLoading(false);
    }
  }
  const isAuthenticated = !!user;
  useEffect(() => {
    if (!user) {
      startTransition(async () => {
        autoLogin()
      })
    }
  }, [])
  return (
    <AuthContext.Provider value={{ user, login, logout, autoLogin, isAuthenticated, loading: isPending || loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
