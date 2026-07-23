/**
 * Deterministic position simulator.
 *
 * Instead of running a setInterval loop to "move" shuttles (which cannot
 * survive across separate serverless invocations on Vercel), we compute
 * each active shuttle's position as a pure function of the current time.
  * Any server instance, at any moment, computes the exact same answer -
 * no shared mutable state required. This is what makes live tracking work
 * correctly on serverless hosting.
 *
 * If a shuttle has a `manualLocation` (a real driver pushed real GPS via
 * POST /api/shuttles/:id/location within the last 30s), that takes
 * priority over the simulation.
 */

function bearingBetween(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const y = Math.sin(toRad(b.lng - a.lng)) * Math.cos(toRad(b.lat));
  const x =
    Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
    Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lng - a.lng));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

const MANUAL_LOCATION_TTL_MS = 30000;

export function getShuttlePosition(shuttle, route) {
  // Prefer a fresh real GPS push from an actual driver.
  if (shuttle.manualLocation) {
    const age = Date.now() - new Date(shuttle.manualLocation.updatedAt).getTime();
    if (age < MANUAL_LOCATION_TTL_MS) {
      return {
        lat: shuttle.manualLocation.lat,
        lng: shuttle.manualLocation.lng,
        heading: shuttle.manualLocation.heading || 0,
        speedKmh: shuttle.manualLocation.speedKmh || 0,
        source: "driver",
      };
    }
  }

  if (shuttle.status !== "active" || !route || !route.path || route.path.length < 2) {
    const parkedAt = route?.path?.[0] || { lat: 6.5244, lng: 3.3792 };
    return { lat: parkedAt.lat, lng: parkedAt.lng, heading: 0, speedKmh: 0, source: "parked" };
  }

  const cycleSeconds = route.cycleSeconds || 240;
  const offset = shuttle.simOffsetSeconds || 0;
  const nowSeconds = Date.now() / 1000;
  const t = (((nowSeconds + offset) % cycleSeconds) / cycleSeconds) * route.path.length;

  const index = Math.floor(t) % route.path.length;
  const nextIndex = (index + 1) % route.path.length;
  const frac = t - Math.floor(t);

  const from = route.path[index];
  const to = route.path[nextIndex];

  const lat = lerp(from.lat, to.lat, frac);
  const lng = lerp(from.lng, to.lng, frac);
  const heading = bearingBetween(from, to);
  const speedKmh = 18 + Math.round(10 * Math.sin(nowSeconds / 7)); // gentle variation, 8-28 km/h

  return { lat, lng, heading, speedKmh, source: "simulated" };
}

export function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
