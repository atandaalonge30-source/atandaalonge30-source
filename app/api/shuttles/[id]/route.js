import { NextResponse } from "next/server";
import db from "../../../../lib/db";
import { getAuthUser } from "../../../../lib/auth";
import { serializeShuttle } from "../../../../lib/serialize";

export async function GET(request, { params }) {
  const shuttle = db.shuttles.find((s) => s.id === params.id);
  if (!shuttle) return NextResponse.json({ message: "Shuttle not found" }, { status: 404 });
  return NextResponse.json({ shuttle: serializeShuttle(shuttle) });
}

export async function DELETE(request, { params }) {
  const auth = getAuthUser(request);
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ message: "Forbidden: admin only" }, { status: 403 });
  }
  const index = db.shuttles.findIndex((s) => s.id === params.id);
  if (index === -1) return NextResponse.json({ message: "Shuttle not found" }, { status: 404 });
  db.shuttles.splice(index, 1);
  return NextResponse.json({ message: "Shuttle removed" });
}
