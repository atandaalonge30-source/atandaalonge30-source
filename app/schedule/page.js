"use client";

import { useState } from "react";
import AuthGuard from "../../components/AuthGuard";
import { ShuttleProvider, useShuttles } from "../../context/ShuttleContext";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";

function ScheduleContent() {
  const { routes } = useShuttles();
  const { user, updateUser } = useAuth();
  const [busyRoute, setBusyRoute] = useState(null);

  async function toggleFavorite(routeId) {
    setBusyRoute(routeId);
    try {
      const { favoriteRouteIds } = await api.toggleFavorite(routeId);
      updateUser({ favoriteRouteIds });
    } catch (e) {
      // no-op for demo
    } finally {
      setBusyRoute(null);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl mb-6">Route schedules</h1>

      <div className="space-y-5">
        {routes.map((route) => {
          const isFavorite = user?.favoriteRouteIds?.includes(route.id);
          return (
            <div key={route.id} className="bg-white border border-line rounded-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: route.color }} />
                  <h2 className="font-display font-semibold text-base">{route.name}</h2>
                </div>
                {user?.role === "student" && (
                  <button
                    onClick={() => toggleFavorite(route.id)}
                    disabled={busyRoute === route.id}
                    className="text-xl leading-none"
                    aria-label="Toggle favorite"
                  >
                    {isFavorite ? "⭐" : "☆"}
                  </button>
                )}
              </div>

              <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-1">Stops</p>
              <p className="text-sm mb-4">{route.stops.map((s) => s.name).join("  →  ")}</p>

              <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Daily departures</p>
              <div className="flex flex-wrap gap-2">
                {route.schedule.map((time) => (
                  <span key={time} className="text-xs font-mono bg-paper border border-line rounded-md px-2 py-1">
                    {time}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SchedulePage() {
  return (
    <AuthGuard>
      <ShuttleProvider>
        <ScheduleContent />
      </ShuttleProvider>
    </AuthGuard>
  );
}
