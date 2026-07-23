"use client";

import { useCallback, useEffect, useState } from "react";
import AuthGuard from "../../components/AuthGuard";
import { api } from "../../lib/api";

const POLL_INTERVAL_MS = 5000;

function NotificationsContent() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { notifications: list } = await api.getNotifications();
      setNotifications(list);
    } catch (e) {
      // ignore for demo
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [load]);

  async function markRead(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await api.markNotificationRead(id);
    } catch (e) {
      // ignore
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="font-display font-semibold text-2xl mb-6">Notifications</h1>

      {loading && notifications.length === 0 ? (
         <p className="text-sm text-muted">Loading...</p>
      ) : notifications.length === 0 ? (
        <p className="text-sm text-muted">You&apos;re all caught up. No notifications yet.</p>
      ) : (
        <div className="space-y-3">
          {notifications.map((note) => (
            <button
              key={note.id}
              onClick={() => !note.read && markRead(note.id)}
              className={`w-full text-left rounded-card border p-4 transition-colors ${
                note.read ? "bg-white border-line" : "bg-teal-light/60 border-teal/40"
              }`}
            >
              <p className="font-semibold text-sm">{note.title}</p>
              <p className="text-sm text-muted mt-1">{note.message}</p>
              <p className="text-xs font-mono text-muted mt-2">{new Date(note.createdAt).toLocaleString()}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <AuthGuard>
      <NotificationsContent />
    </AuthGuard>
  );
}
