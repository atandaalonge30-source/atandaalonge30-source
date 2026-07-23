import { NextResponse } from "next/server";
import db from "../../../lib/db";
import { getAuthUser, publicUser } from "../../../lib/auth";

export async function GET(request) {
  const auth = getAuthUser(request);
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ message: "Forbidden: admin only" }, { status: 403 });
  }
  return NextResponse.json({ users: db.users.map(publicUser) });
}
