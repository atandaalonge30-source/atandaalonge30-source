const API_BASE = ""; // same-origin: works automatically on Vercel and localhost

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && typeof window !== "undefined") {
    const token = window.localStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // no JSON body
  }

  if (!res.ok) {
    throw new Error((data && data.message) || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  login: (email, password) => request("/api/auth/login", { method: "POST", body: { email, password }, auth: false }),
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload, auth: false }),
  me: () => request("/api/auth/me"),

  getShuttles: () => request("/api/shuttles", { auth: false }),
  getShuttle: (id) => request(`/api/shuttles/${id}`, { auth: false }),
  getEta: (id, stopId) => request(`/api/shuttles/${id}/eta?stopId=${stopId}`, { auth: false }),
  pushLocation: (id, payload) => request(`/api/shuttles/${id}/location`, { method: "POST", body: payload }),
  setShuttleStatus: (id, status) => request(`/api/shuttles/${id}/status`, { method: "PATCH", body: { status } }),
  createShuttle: (payload) => request("/api/shuttles", { method: "POST", body: payload }),
  assignDriver: (id, driverId) => request(`/api/shuttles/${id}/assign-driver`, { method: "PATCH", body: { driverId } }),
  deleteShuttle: (id) => request(`/api/shuttles/${id}`, { method: "DELETE" }),

  getRoutes: () => request("/api/routes", { auth: false }),
  getRoute: (id) => request(`/api/routes/${id}`, { auth: false }),

  getUsers: () => request("/api/users"),
  getDrivers: () => request("/api/users/drivers"),
  toggleFavorite: (routeId) => request("/api/users/favorites", { method: "PATCH", body: { routeId } }),

  getNotifications: () => request("/api/notifications"),
  createNotification: (payload) => request("/api/notifications", { method: "POST", body: payload }),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: "PATCH" }),
};
