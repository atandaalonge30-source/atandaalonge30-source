import { NextResponse } from "next/server";
import db, { uuid } from "../../../lib/db";
import { getAuthUser } from "../../../lib/auth";
import { serializeShuttle } from "../../../lib/serialize";

export async function GET() {
  const shuttles = db.shuttles.map(serializeShuttle);
  return NextResponse.json({ shuttles });
}

export async function POST(request) {
  const auth = getAuthUser(request);
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ message: "Forbidden: admin only" }, { status: 403 });
  }
  const { name, plateNumber, capacity, routeId } = await request.json();
  if (!name || !plateNumber) {
    return NextResponse.json({ message: "name and plateNumber are required" }, { status: 400 });
  }
  const route = routeId ? db.routes.find((r) => r.id === routeId) : null;
  const newShuttle = {
    id: uuid(),
    name,
    plateNumber,
    capacity: capacity || 30,
    routeId: route ? route.id : null,
    driverId: null,
    status: "idle",
    manualLocation: null,
    lastUpdated: new Date().toISOString(),
    simOffsetSeconds: Math.floor(Math.random() * 200),
  };
  db.shuttles.push(newShuttle);
  return NextResponse.json({ shuttle: serializeShuttle(newShuttle) }, { status: 201 });
}
