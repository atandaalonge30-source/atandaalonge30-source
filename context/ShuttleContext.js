"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { api } from "../lib/api";

const ShuttleContext = createContext(null);

const POLL_INTERVAL_MS = 4000;

export function ShuttleProvider({ children }) {
  const [shuttles, setShuttles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState(null);
  const intervalRef = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const [{ shuttles: s }, { routes: r }] = await Promise.all([api.getShuttles(), api.getRoutes()]);
      setShuttles(s);
      setRoutes(r);
      setLastSync(new Date());
    } catch (e) {
      console.warn("Failed to refresh shuttle data:", e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    intervalRef.current = setInterval(refresh, POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [refresh]);

  return (
    <ShuttleContext.Provider value={{ shuttles, routes, loading, lastSync, refresh }}>
      {children}
    </ShuttleContext.Provider>
  );
}

export function useShuttles() {
  const ctx = useContext(ShuttleContext);
  if (!ctx) throw new Error("useShuttles must be used within ShuttleProvider");
  return ctx;
}
