import { NextResponse } from "next/server";
import db from "../../../../../lib/db";
import { getAuthUser } from "../../../../../lib/auth";

export async function PATCH(request, { params }) {
  const auth = getAuthUser(request);
  if (!auth || !["driver", "admin"].includes(auth.role)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { status } = await request.json();
  const allowed = ["active", "idle", "offline"];
  if (!allowed.includes(status)) {
    return NextResponse.json({ message: `status must be one of ${allowed.join(", ")}` }, { status: 400 });
  }

  const shuttle = db.shuttles.find((s) => s.id === params.id);
  if (!shuttle) return NextResponse.json({ message: "Shuttle not found" }, { status: 404 });

  if (auth.role === "driver" && shuttle.driverId !== auth.id) {
    return NextResponse.json({ message: "You are not assigned to this shuttle" }, { status: 403 });
  }

  shuttle.status = status;
  if (status !== "active") shuttle.manualLocation = null; // stop location no longer counts as live
  shuttle.lastUpdated = new Date().toISOString();

  return NextResponse.json({ message: "Status updated" });
}
