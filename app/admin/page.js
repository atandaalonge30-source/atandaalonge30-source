"use client";

import { useEffect, useState } from "react";
import AuthGuard from "../../components/AuthGuard";
import InputField from "../../components/InputField";
import PrimaryButton from "../../components/PrimaryButton";
import { ShuttleProvider, useShuttles } from "../../context/ShuttleContext";
import { api } from "../../lib/api";

function AdminContent() {
  const { shuttles, routes, refresh } = useShuttles();
  const [drivers, setDrivers] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [busyShuttle, setBusyShuttle] = useState(null);

  useEffect(() => {
    loadDrivers();
  }, []);

  async function loadDrivers() {
    try {
      const { drivers: list } = await api.getDrivers();
      setDrivers(list);
    } catch (e) {
      // ignore for demo
    }
  }

  async function assignDriver(shuttleId, driverId) {
    setBusyShuttle(shuttleId);
    try {
      await api.assignDriver(shuttleId, driverId);
      await refresh();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusyShuttle(null);
    }
  }

  async function toggleStatus(shuttle) {
    setBusyShuttle(shuttle.id);
    const next = shuttle.status === "active" ? "idle" : "active";
    try {
      await api.setShuttleStatus(shuttle.id, next);
      await refresh();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusyShuttle(null);
    }
  }

  async function sendBroadcast(e) {
    e.preventDefault();
    setNotice("");
    if (!title || !message) {
      setNotice("Please enter both a title and a message.");
      return;
    }
    setSending(true);
    try {
      await api.createNotification({ title, message });
      setTitle("");
      setMessage("");
      setNotice("Broadcast sent to everyone.");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl">Admin console</h1>
      <p className="text-sm text-muted mt-1 mb-6">
        {shuttles.length} shuttles · {routes.length} routes · {drivers.length} drivers
      </p>

      <h2 className="font-display font-semibold text-lg mb-3">Fleet management</h2>
      <div className="space-y-4 mb-10">
        {shuttles.map((shuttle) => (
          <div key={shuttle.id} className="bg-white border border-line rounded-card p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold">{shuttle.name}</h3>
              <button
                onClick={() => toggleStatus(shuttle)}
                disabled={busyShuttle === shuttle.id}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                  shuttle.status === "active" ? "bg-red-50 text-red-600" : "bg-teal-light text-teal-dark"
                }`}
              >
                {shuttle.status === "active" ? "Deactivate" : "Activate"}
              </button>
            </div>
            <p className="text-sm text-muted font-mono">
              {shuttle.plateNumber} · capacity {shuttle.capacity}
            </p>
            <p className="text-sm text-muted mt-1">Route: {shuttle.routeName || "Unassigned"}</p>

            <p className="text-xs font-semibold uppercase tracking-wide text-muted mt-4 mb-2">Assign driver</p>
            <div className="flex flex-wrap gap-2">
              {drivers.length === 0 && <span className="text-sm text-muted">No drivers registered yet.</span>}
              {drivers.map((driver) => (
                <button
                  key={driver.id}
                  onClick={() => assignDriver(shuttle.id, driver.id)}
                  disabled={busyShuttle === shuttle.id}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                    shuttle.driverId === driver.id
                      ? "bg-teal text-white border-teal"
                      : "border-line text-ink"
                  }`}
                >
                  {driver.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-display font-semibold text-lg mb-3">Send broadcast notification</h2>
      <form onSubmit={sendBroadcast} className="bg-white border border-line rounded-card p-5">
        <InputField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Route A delayed" />
        <InputField
          label="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
           placeholder="Details for students and drivers..."
        />
        {notice && <p className="text-sm text-teal-dark mb-3">{notice}</p>}
        <PrimaryButton type="submit" loading={sending} className="w-full">
          Send to everyone
        </PrimaryButton>
      </form>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AuthGuard allowRoles={["admin"]}>
      <ShuttleProvider>
        <AdminContent />
      </ShuttleProvider>
    </AuthGuard>
  );
}
