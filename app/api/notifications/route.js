import { NextResponse } from "next/server";
import db, { uuid } from "../../../lib/db";
import { getAuthUser } from "../../../lib/auth";

export async function GET(request) {
  const auth = getAuthUser(request);
  if (!auth) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });

  const mine = db.notifications
    .filter((n) => n.userId === auth.id || n.userId === null)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return NextResponse.json({ notifications: mine });
}

export async function POST(request) {
  const auth = getAuthUser(request);
  if (!auth) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });

  const { title, message, userId } = await request.json();
  if (!title || !message) {
    return NextResponse.json({ message: "title and message are required" }, { status: 400 });
  }

  const note = {
    id: uuid(),
    title,
    message,
    userId: userId || null,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.push(note);

  return NextResponse.json({ notification: note }, { status: 201 });
}
