import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "../../../../lib/db";
import { signToken, publicUser } from "../../../../lib/auth";

export async function POST(request) {
  const { email, password } = await request.json();
  if (!email || !password) {
    return NextResponse.json({ message: "email and password are required" }, { status: 400 });
  }

  const user = db.users.find((u) => u.email === email.toLowerCase());
  if (!user) return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });

  const token = signToken(user);
  return NextResponse.json({ token, user: publicUser(user) });
}
