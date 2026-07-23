import { NextResponse } from "next/server";
import db from "../../../../lib/db";
import { getAuthUser } from "../../../../lib/auth";

export async function PATCH(request) {
  const auth = getAuthUser(request);
  if (!auth) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });

  const { routeId } = await request.json();
  const user = db.users.find((u) => u.id === auth.id);
  if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

  const favorites = user.favoriteRouteIds || [];
  const exists = favorites.includes(routeId);
  user.favoriteRouteIds = exists ? favorites.filter((id) => id !== routeId) : [...favorites, routeId];

  return NextResponse.json({ favoriteRouteIds: user.favoriteRouteIds });
}
