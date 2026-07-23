"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AuthGuard from "../../../components/AuthGuard";
import { ShuttleProvider, useShuttles } from "../../../context/ShuttleContext";
import { api } from "../../../lib/api";

const TrackingMap = dynamic(() => import("../../../components/TrackingMap"), { ssr: false });

function TrackShuttleContent() {
  const { id } = useParams();
  const router = useRouter();
  const { shuttles, routes } = useShuttles();
  const [etaByStop, setEtaByStop] = useState({});
  const [loadingEta, setLoadingEta] = useState(false);

  const shuttle = shuttles.find((s) => s.id === id);
  const route = routes.find((r) => r.id === shuttle?.routeId);

  useEffect(() => {
    if (!shuttle || !route) return;
    loadEtas();
    const interval = setInterval(loadEtas, 6000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuttle?.id, route?.id]);

  async function loadEtas() {
    if (!route?.stops?.length) return;
    setLoadingEta(true);
    try {
      const results = await Promise.all(
        route.stops.map((stop) => api.getEta(id, stop.id).then((r) => [stop.id, r]).catch(() => [stop.id, null]))
      );
      setEtaByStop(Object.fromEntries(results));
    } finally {
      setLoadingEta(false);
    }
  }

  if (!shuttle) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 text-center text-muted">
         Shuttle not found or still loading...
        <div className="mt-4">
          <button onClick={() => router.push("/dashboard")} className="text-teal font-semibold hover:underline">
            ← Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <button onClick={() => router.push("/dashboard")} className="text-sm text-muted hover:text-teal mb-4">
        ← Back to all shuttles
      </button>

      <TrackingMap shuttle={shuttle} route={route} height={320} />

      <div className="bg-white border border-line rounded-card p-5 mt-5">
        <div className="flex items-center justify-between mb-2">
          <h1 className="font-display font-semibold text-xl">{shuttle.name}</h1>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              shuttle.status === "active" ? "bg-teal-light text-teal-dark" : "bg-line text-muted"
            }`}
          >
            {shuttle.status.toUpperCase()}
          </span>
        </div>
        <dl className="grid grid-cols-2 gap-y-1 text-sm text-muted font-mono">
          <dt>Route</dt>
          <dd className="text-ink text-right">{route?.name || "Unassigned"}</dd>
          <dt>Speed</dt>
          <dd className="text-ink text-right">{Math.round(shuttle.currentLocation.speedKmh)} km/h</dd>
          <dt>Source</dt>
          <dd className="text-ink text-right capitalize">{shuttle.currentLocation.source}</dd>
          <dt>Updated</dt>
          <dd className="text-ink text-right">{new Date(shuttle.lastUpdated).toLocaleTimeString()}</dd>
        </dl>
      </div>

      <h2 className="font-display font-semibold text-lg mt-8 mb-3">Estimated arrival by stop</h2>
      <div className="space-y-4">
        {route?.stops?.map((stop) => {
          const eta = etaByStop[stop.id];
          return (
            <div key={stop.id} className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-amber mt-1.5 shrink-0" />
              <div className="flex-1 flex items-center justify-between border-b border-line pb-3">
                <span className="text-sm font-medium">{stop.name}</span>
                <span className="text-sm font-mono text-muted">
                   {loadingEta && !eta ? "..." : eta ? `~${eta.etaMinutes} min · ${eta.distanceKm} km` : "-"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TrackShuttlePage() {
  return (
    <AuthGuard>
      <ShuttleProvider>
        <TrackShuttleContent />
      </ShuttleProvider>
    </AuthGuard>
  );
}
