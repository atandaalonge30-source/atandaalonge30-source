import { NextResponse } from "next/server";
import db from "../../../../../lib/db";
import { getAuthUser } from "../../../../../lib/auth";
import { serializeShuttle } from "../../../../../lib/serialize";

// POST /api/shuttles/:id/location - a driver's browser pushes real GPS coordinates.
// This takes priority over the deterministic simulation for ~30 seconds (see lib/simulate.js).
export async function POST(request, { params }) {
  const auth = getAuthUser(request);
  if (!auth || !["driver", "admin"].includes(auth.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { lat, lng, heading, speedKmh } = await request.json();
  if (typeof lat !== "number" || typeof lng !== "number") {
    return NextResponse.json({ message: "lat and lng (numbers) are required" }, { status: 400 });
  }

  const shuttle = db.shuttles.find((s) => s.id === params.id);
  if (!shuttle) return NextResponse.json({ message: "Shuttle not found" }, { status: 404 });

  if (auth.role === "driver" && shuttle.driverId !== auth.id) {
    return NextResponse.json({ message: "You are not assigned to this shuttle" }, { status: 403 });
  }

  shuttle.manualLocation = {
    lat,
    lng,
    heading: heading || 0,
    speedKmh: speedKmh || 0,
    updatedAt: new Date().toISOString(),
  };
  shuttle.lastUpdated = new Date().toISOString();

  return NextResponse.json({ message: "Location updated", shuttle: serializeShuttle(shuttle) });
}
