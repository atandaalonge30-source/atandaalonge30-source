/**
 * In-memory data store.
 *
  * IMPORTANT - read this before deploying to Vercel:
 * Vercel serverless functions are stateless and can spin up multiple
 * instances, so a plain JS module-level variable is NOT reliably shared
 * across requests in production (each cold start resets it, and traffic
 * may be split across instances). This is fine for local development
 * (`npm run dev`) and for demoing on a single Vercel instance under light
 * traffic, but for a real production deployment swap this file's storage
  * calls for a real database - Vercel Postgres, Vercel KV, Supabase, or
 * MongoDB Atlas all work well and require minimal changes here since every
 * other file only talks to the functions exported below.
 */
import bcrypt from "bcryptjs";
import crypto from "crypto";

function uuid() {
  return crypto.randomUUID();
}

const globalStore = globalThis;

if (!globalStore.__campusShuttleDB) {
  const stops = [
    { id: uuid(), name: "Main Gate", lat: 6.5244, lng: 3.3792 },
    { id: uuid(), name: "Library", lat: 6.5261, lng: 3.3812 },
    { id: uuid(), name: "Engineering Faculty", lat: 6.5279, lng: 3.3834 },
    { id: uuid(), name: "Student Hostel A", lat: 6.5295, lng: 3.3856 },
    { id: uuid(), name: "Sports Complex", lat: 6.5308, lng: 3.3879 },
    { id: uuid(), name: "Admin Block", lat: 6.5251, lng: 3.3801 },
  ];

  const routeA = {
    id: uuid(),
    name: "Route A - North Loop",
    color: "#0F6B5C",
    stopIds: [stops[0].id, stops[1].id, stops[2].id, stops[3].id],
    path: [
      { lat: 6.5244, lng: 3.3792 },
      { lat: 6.5261, lng: 3.3812 },
      { lat: 6.5279, lng: 3.3834 },
      { lat: 6.5295, lng: 3.3856 },
      { lat: 6.5279, lng: 3.3834 },
      { lat: 6.5261, lng: 3.3812 },
    ],
    schedule: ["07:00", "07:30", "08:00", "08:30", "09:00", "12:00", "16:00", "18:00"],
    cycleSeconds: 240, // full loop duration used by the position simulator
  };

  const routeB = {
    id: uuid(),
    name: "Route B - South Circuit",
    color: "#D98F1F",
    stopIds: [stops[0].id, stops[5].id, stops[4].id],
    path: [
      { lat: 6.5244, lng: 3.3792 },
      { lat: 6.5251, lng: 3.3801 },
      { lat: 6.5308, lng: 3.3879 },
      { lat: 6.5251, lng: 3.3801 },
    ],
    schedule: ["07:15", "07:45", "08:15", "08:45", "09:15", "13:00", "17:00", "19:00"],
    cycleSeconds: 180,
  };

  const routes = [routeA, routeB];

  const shuttles = [
    {
      id: uuid(),
      name: "Shuttle 01",
      plateNumber: "CUS-101",
      capacity: 30,
      routeId: routeA.id,
      driverId: null,
      status: "active",
      manualLocation: null, // set once a real driver pushes GPS; overrides simulation
      lastUpdated: new Date().toISOString(),
      simOffsetSeconds: 0,
    },
    {
      id: uuid(),
      name: "Shuttle 02",
      plateNumber: "CUS-102",
      capacity: 25,
      routeId: routeB.id,
      driverId: null,
      status: "active",
      manualLocation: null,
      lastUpdated: new Date().toISOString(),
      simOffsetSeconds: 60,
    },
    {
      id: uuid(),
      name: "Shuttle 03",
      plateNumber: "CUS-103",
      capacity: 30,
      routeId: routeA.id,
      driverId: null,
      status: "idle",
      manualLocation: null,
      lastUpdated: new Date().toISOString(),
      simOffsetSeconds: 120,
    },
  ];

  const passwordHash = bcrypt.hashSync("password123", 10);
  const users = [
    { id: uuid(), name: "Admin User", email: "admin@campus.edu", password: passwordHash, role: "admin", favoriteRouteIds: [] },
    { id: uuid(), name: "David Driver", email: "driver1@campus.edu", password: passwordHash, role: "driver", favoriteRouteIds: [] },
    { id: uuid(), name: "Sarah Student", email: "student@campus.edu", password: passwordHash, role: "student", favoriteRouteIds: [routeA.id] },
  ];
  shuttles[0].driverId = users[1].id;

  const notifications = [
    {
      id: uuid(),
      title: "Welcome to Campus Shuttle Tracker",
      message: "Track every shuttle on campus in real time, right from your browser.",
      userId: null,
      read: false,
      createdAt: new Date().toISOString(),
    },
  ];

  globalStore.__campusShuttleDB = { stops, routes, shuttles, users, notifications };
}

const db = globalStore.__campusShuttleDB;

export default db;
export { uuid };
