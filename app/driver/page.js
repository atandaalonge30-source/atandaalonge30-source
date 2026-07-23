"use client";

import { useEffect, useRef, useState } from "react";
import AuthGuard from "../../components/AuthGuard";
import PrimaryButton from "../../components/PrimaryButton";
import { ShuttleProvider, useShuttles } from "../../context/ShuttleContext";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";

function DriverContent() {
  const { user } = useAuth();
  const { shuttles, refresh } = useShuttles();
  const [broadcasting, setBroadcasting] = useState(false);
  const [lastSent, setLastSent] = useState(null);
  const [error, setError] = useState("");
  const watchIdRef = useRef(null);

  const myShuttle = shuttles.find((s) => s.driverId === user?.id);

  useEffect(() => {
    return () => stopBroadcast();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startBroadcast() {
    setError("");
    if (!myShuttle) {
      setError("Ask an admin to assign you to a shuttle first.");
      return;
    }
    if (!("geolocation" in navigator)) {
      setError("Your browser doesn't support geolocation.");
      return;
    }

    api.setShuttleStatus(myShuttle.id, "active").catch(() => {});

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, heading, speed } = pos.coords;
        try {
          await api.pushLocation(myShuttle.id, {
            lat: latitude,
            lng: longitude,
            heading: heading || 0,
            speedKmh: speed ? Math.round(speed * 3.6) : 0,
          });
          setLastSent(new Date());
        } catch (e) {
          console.warn("Failed to push location:", e.message);
        }
      },
      (geoErr) => setError(geoErr.message || "Location permission denied."),
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
    setBroadcasting(true);
  }

  function stopBroadcast() {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (myShuttle) api.setShuttleStatus(myShuttle.id, "idle").catch(() => {});
    setBroadcasting(false);
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl">Driver console</h1>
      <p className="text-sm text-muted mt-1 mb-6">Share your live location with students</p>

      {myShuttle ? (
        <div className="bg-white border border-line rounded-card p-5">
          <h2 className="font-display font-semibold text-lg">{myShuttle.name}</h2>
          <dl className="grid grid-cols-2 gap-y-1 text-sm font-mono text-muted mt-3">
            <dt>Plate</dt>
            <dd className="text-ink text-right">{myShuttle.plateNumber}</dd>
            <dt>Route</dt>
            <dd className="text-ink text-right">{myShuttle.routeName || "Unassigned"}</dd>
            <dt>Status</dt>
            <dd className="text-ink text-right">{myShuttle.status}</dd>
            {lastSent && (
              <>
                <dt>Last sent</dt>
                <dd className="text-ink text-right">{lastSent.toLocaleTimeString()}</dd>
              </>
            )}
          </dl>

          {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

          <div className="mt-5">
            {broadcasting ? (
              <PrimaryButton variant="danger" onClick={stopBroadcast} className="w-full">
                Stop trip
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={startBroadcast} className="w-full">
                Start trip
              </PrimaryButton>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-line rounded-card p-5">
          <p className="text-sm text-muted">
            You haven&apos;t been assigned to a shuttle yet. Ask an admin to assign you one from the Admin console.
          </p>
          <PrimaryButton variant="secondary" onClick={refresh} className="w-full mt-4">
            Refresh
          </PrimaryButton>
        </div>
      )}

      <div className="mt-5 bg-amber-light text-amber-dark text-xs rounded-lg p-3 leading-relaxed">
        Your browser will ask for location permission. While broadcasting, your position streams to
         the server via your GPS and updates live for anyone viewing this shuttle - works best over
        HTTPS (Vercel gives you this automatically) on a phone browser.
      </div>
    </div>
  );
}

export default function DriverPage() {
  return (
    <AuthGuard allowRoles={["driver"]}>
      <ShuttleProvider>
        <DriverContent />
      </ShuttleProvider>
    </AuthGuard>
  );
}
