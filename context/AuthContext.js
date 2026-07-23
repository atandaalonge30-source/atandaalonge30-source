"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bootstrap();
  }, []);

  function bootstrap() {
    try {
      const cached = window.localStorage.getItem("user");
      const token = window.localStorage.getItem("token");
      if (cached && token) setUser(JSON.parse(cached));
    } catch (e) {
      // ignore corrupted cache
    } finally {
      setLoading(false);
    }
  }

  const login = useCallback(async (email, password) => {
    try {
      const { token, user: loggedInUser } = await api.login(email, password);
      window.localStorage.setItem("token", token);
      window.localStorage.setItem("user", JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }, []);

  const register = useCallback(async (payload) => {
    try {
      const { token, user: newUser } = await api.register(payload);
      window.localStorage.setItem("token", token);
      window.localStorage.setItem("user", JSON.stringify(newUser));
      setUser(newUser);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("user");
    setUser(null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      window.localStorage.setItem("user", JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
