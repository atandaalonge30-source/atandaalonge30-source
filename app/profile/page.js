"use client";

import { useRouter } from "next/navigation";
import AuthGuard from "../../components/AuthGuard";
import PrimaryButton from "../../components/PrimaryButton";
import { useAuth } from "../../context/AuthContext";

const ROLE_LABEL = { student: "Student", driver: "Driver", admin: "Administrator" };

function ProfileContent() {
  const { user, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div className="max-w-md mx-auto px-6 py-10 text-center">
      <div className="w-20 h-20 rounded-full bg-teal text-white flex items-center justify-center text-3xl font-display font-semibold mx-auto">
        {user?.name?.[0]?.toUpperCase() || "?"}
      </div>
      <h1 className="font-display font-semibold text-xl mt-4">{user?.name}</h1>
      <p className="text-sm text-muted">{user?.email}</p>
      <span className="inline-block mt-3 text-xs font-semibold bg-teal-light text-teal-dark px-3 py-1 rounded-full">
        {ROLE_LABEL[user?.role] || user?.role}
      </span>

      <div className="mt-8 bg-white border border-line rounded-card divide-y divide-line text-left">
         <Row label="Role" value={ROLE_LABEL[user?.role] || "-"} />
        <Row label="Favorite routes" value={String(user?.favoriteRouteIds?.length || 0)} />
      </div>

      <div className="mt-8">
        <PrimaryButton variant="danger" onClick={handleLogout} className="w-full">
          Log out
        </PrimaryButton>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-sm font-semibold font-mono">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileContent />
    </AuthGuard>
  );
}
