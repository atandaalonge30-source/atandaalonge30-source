import { NextResponse } from "next/server";
import db from "../../../../lib/db";
import { getAuthUser, publicUser } from "../../../../lib/auth";

export async function GET(request) {
  const auth = getAuthUser(request);
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ message: "Forbidden: admin only" }, { status: 403 });
  }
  const drivers = db.users.filter((u) => u.role === "driver").map(publicUser);
  return NextResponse.json({ drivers });
}
