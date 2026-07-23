"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

const LINKS = [
  { href: "/dashboard", label: "Live Map", roles: ["student", "driver", "admin"] },
  { href: "/schedule", label: "Schedules", roles: ["student", "driver", "admin"] },
  { href: "/notifications", label: "Alerts", roles: ["student", "driver", "admin"] },
  { href: "/driver", label: "Driver Console", roles: ["driver"] },
  { href: "/admin", label: "Admin", roles: ["admin"] },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper">
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-xl">🚌</span>
          <span className="font-display font-semibold text-lg tracking-tight">
            Campus Shuttle
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.filter((l) => l.roles.includes(user.role)).map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active ? "bg-amber text-ink" : "text-paper/80 hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/profile" className="text-sm text-paper/80 hover:text-paper hidden sm:block">
            {user.name}
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm font-semibold px-3 py-1.5 rounded-md border border-paper/30 hover:bg-white/10"
          >
            Log out
          </button>
        </div>
      </div>

      {/* mobile nav */}
      <nav className="md:hidden flex overflow-x-auto gap-1 px-4 pb-3">
        {LINKS.filter((l) => l.roles.includes(user.role)).map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-medium ${
                active ? "bg-amber text-ink" : "text-paper/80 bg-white/5"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
