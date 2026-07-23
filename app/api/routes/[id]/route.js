import { NextResponse } from "next/server";
import db from "../../../../lib/db";
import { serializeRoute } from "../../../../lib/serialize";

export async function GET(request, { params }) {
  const route = db.routes.find((r) => r.id === params.id);
  if (!route) return NextResponse.json({ message: "Route not found" }, { status: 404 });
  return NextResponse.json({ route: serializeRoute(route) });
}
