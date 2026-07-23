const STATUS_META = {
  active: { label: "Active", dot: "bg-teal", text: "text-teal-dark", bg: "bg-teal-light" },
  idle: { label: "Idle", dot: "bg-amber", text: "text-amber-dark", bg: "bg-amber-light" },
  offline: { label: "Offline", dot: "bg-muted", text: "text-muted", bg: "bg-line/50" },
};

export default function ShuttleCard({ shuttle, onClick }) {
  const status = STATUS_META[shuttle.status] || STATUS_META.offline;

  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-stretch bg-white rounded-card border border-line overflow-hidden hover:border-teal/50 hover:shadow-sm transition-all"
    >
      <div className="w-1.5" style={{ backgroundColor: shuttle.routeColor || "#0F6B5C" }} />
      <div className="flex-1 p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="font-display font-semibold text-base">{shuttle.name}</span>
          <span className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-full ${status.bg} ${status.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot} ${shuttle.status === "active" ? "animate-pulse-live" : ""}`} />
            {status.label}
          </span>
        </div>
        <p className="text-sm text-muted">{shuttle.routeName || "Unassigned route"}</p>
        <p className="text-xs font-mono text-muted mt-2">
          {shuttle.plateNumber} · {Math.round(shuttle.currentLocation?.speedKmh ?? 0)} km/h
        </p>
      </div>
    </button>
  );
}
