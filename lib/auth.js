import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "campus_shuttle_super_secret_change_me";

export function signToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return null;
  }
}

/** Extract + verify the bearer token from a Next.js Request. Returns decoded payload or null. */
export function getAuthUser(request) {
  const header = request.headers.get("authorization");
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.split(" ")[1];
  return verifyToken(token);
}

export function publicUser(user) {
  const { password, ...rest } = user;
  return rest;
}
