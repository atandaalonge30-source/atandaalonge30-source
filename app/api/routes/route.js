import { NextResponse } from "next/server";
import db, { uuid } from "../../../lib/db";
import { getAuthUser } from "../../../lib/auth";
import { serializeRoute } from "../../../lib/serialize";

export async function GET() {
  const routes = db.routes.map(serializeRoute);
  return NextResponse.json({ routes });
}

export async function POST(request) {
  const auth = getAuthUser(request);
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ message: "Forbidden: admin only" }, { status: 403 });
  }
  const { name, color, stopIds, path, schedule, cycleSeconds } = await request.json();
  if (!name || !path || !Array.isArray(path)) {
    return NextResponse.json({ message: "name and path[] are required" }, { status: 400 });
  }
  const newRoute = {
    id: uuid(),
    name,
    color: color || "#0F6B5C",
    stopIds: stopIds || [],
    path,
    schedule: schedule || [],
    cycleSeconds: cycleSeconds || 240,
  };
  db.routes.push(newRoute);
  return NextResponse.json({ route: serializeRoute(newRoute) }, { status: 201 });
}
