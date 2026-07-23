import { NextResponse } from "next/server";
import db from "../../../../../lib/db";
import { getShuttlePosition, haversineKm } from "../../../../../lib/simulate";

// GET /api/shuttles/:id/eta?stopId=xxx
export async function GET(request, { params }) {
  const shuttle = db.shuttles.find((s) => s.id === params.id);
  if (!shuttle) return NextResponse.json({ message: "Shuttle not found" }, { status: 404 });

  const { searchParams } = new URL(request.url);
  const stopId = searchParams.get("stopId");
  const stop = db.stops.find((s) => s.id === stopId);
  if (!stop) return NextResponse.json({ message: "Valid stopId query param required" }, { status: 400 });

  const route = db.routes.find((r) => r.id === shuttle.routeId);
  const position = getShuttlePosition(shuttle, route);

  const distanceKm = haversineKm(position, stop);
  const assumedSpeedKmh = position.speedKmh > 2 ? position.speedKmh : 20;
  const etaMinutes = Math.max(1, Math.round((distanceKm / assumedSpeedKmh) * 60));

  return NextResponse.json({ distanceKm: Number(distanceKm.toFixed(2)), etaMinutes });
}
