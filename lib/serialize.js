import db from "./db";
import { getShuttlePosition } from "./simulate";

export function serializeShuttle(shuttle) {
  const route = db.routes.find((r) => r.id === shuttle.routeId) || null;
  const position = getShuttlePosition(shuttle, route);
  return {
    id: shuttle.id,
    name: shuttle.name,
    plateNumber: shuttle.plateNumber,
    capacity: shuttle.capacity,
    routeId: shuttle.routeId,
    routeName: route?.name || null,
    routeColor: route?.color || "#0F6B5C",
    driverId: shuttle.driverId,
    status: shuttle.status,
    currentLocation: position,
    lastUpdated: shuttle.lastUpdated,
  };
}

export function serializeRoute(route) {
  const stops = route.stopIds.map((id) => db.stops.find((s) => s.id === id)).filter(Boolean);
  return { ...route, stops };
}
