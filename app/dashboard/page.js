"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "../../components/AuthGuard";
import ShuttleCard from "../../components/ShuttleCard";
import { ShuttleProvider, useShuttles } from "../../context/ShuttleContext";
import { useAuth } from "../../context/AuthContext";

const OverviewMap = dynamic(() => import("../../components/OverviewMap"), { ssr: false });

function DashboardContent() {
  const { user } = useAuth();
  const { shuttles, routes, loading, lastSync } = useShuttles();
  const router = useRouter();

  const activeCount = useMemo(() => shuttles.filter((s) => s.status === "active").length, [shuttles]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
        <div>
          <h1 className="font-display font-semibold text-2xl">
            Hi {user?.name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="text-sm text-muted mt-1">
            {activeCount} shuttle{activeCount !== 1 ? "s" : ""} active right now
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono text-muted">
          <span className="w-2 h-2 rounded-full bg-teal animate-pulse-live" />
           {lastSync ? `Synced ${lastSync.toLocaleTimeString()}` : "Syncing..."}
        </div>
      </div>

      <OverviewMap
        shuttles={shuttles}
        routes={routes}
        height={340}
        onSelectShuttle={(id) => router.push(`/shuttle/${id}`)}
      />

      <h2 className="font-display font-semibold text-lg mt-8 mb-3">All shuttles</h2>
      {loading && shuttles.length === 0 ? (
         <p className="text-sm text-muted">Loading shuttles...</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {shuttles.map((shuttle) => (
            <ShuttleCard key={shuttle.id} shuttle={shuttle} onClick={() => router.push(`/shuttle/${shuttle.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <ShuttleProvider>
        <DashboardContent />
      </ShuttleProvider>
    </AuthGuard>
  );
}
