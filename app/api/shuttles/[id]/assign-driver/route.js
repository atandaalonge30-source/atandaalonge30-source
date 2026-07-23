import { NextResponse } from "next/server";
import db from "../../../../../lib/db";
import { getAuthUser } from "../../../../../lib/auth";

export async function PATCH(request, { params }) {
  const auth = getAuthUser(request);
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ message: "Forbidden: admin only" }, { status: 403 });
  }

  const { driverId } = await request.json();
  const driver = db.users.find((u) => u.id === driverId && u.role === "driver");
  if (!driver) return NextResponse.json({ message: "Driver not found" }, { status: 404 });

  const shuttle = db.shuttles.find((s) => s.id === params.id);
  if (!shuttle) return NextResponse.json({ message: "Shuttle not found" }, { status: 404 });

  shuttle.driverId = driverId;
  return NextResponse.json({ message: "Driver assigned" });
}
