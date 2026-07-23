import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db, { uuid } from "../../../../lib/db";
import { signToken, publicUser } from "../../../../lib/auth";

export async function POST(request) {
  const { name, email, password, role } = await request.json();
  if (!name || !email || !password) {
    return NextResponse.json({ message: "name, email and password are required" }, { status: 400 });
  }
  const allowedRoles = ["student", "driver"];
  const finalRole = allowedRoles.includes(role) ? role : "student";

  const existing = db.users.find((u) => u.email === email.toLowerCase());
  if (existing) {
    return NextResponse.json({ message: "An account with this email already exists" }, { status: 409 });
  }

  const newUser = {
    id: uuid(),
    name,
    email: email.toLowerCase(),
    password: bcrypt.hashSync(password, 10),
    role: finalRole,
    favoriteRouteIds: [],
  };
  db.users.push(newUser);

  const token = signToken(newUser);
  return NextResponse.json({ token, user: publicUser(newUser) }, { status: 201 });
}
