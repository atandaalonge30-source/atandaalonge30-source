import { NextResponse } from "next/server";
import db from "../../../../lib/db";
import { getAuthUser, publicUser } from "../../../../lib/auth";

export async function GET(request) {
  const auth = getAuthUser(request);
  if (!auth) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });

  const user = db.users.find((u) => u.id === auth.id);
  if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

  return NextResponse.json({ user: publicUser(user) });
}
