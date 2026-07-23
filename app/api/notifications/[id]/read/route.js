import { NextResponse } from "next/server";
import db from "../../../../../lib/db";
import { getAuthUser } from "../../../../../lib/auth";

export async function PATCH(request, { params }) {
  const auth = getAuthUser(request);
  if (!auth) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });

  const note = db.notifications.find((n) => n.id === params.id);
  if (!note) return NextResponse.json({ message: "Notification not found" }, { status: 404 });

  note.read = true;
  return NextResponse.json({ message: "Marked as read" });
}
