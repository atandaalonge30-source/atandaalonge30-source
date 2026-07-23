"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InputField from "../../components/InputField";
import PrimaryButton from "../../components/PrimaryButton";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("student@campus.edu");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [user, loading, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.success) setError(result.error || "Login failed. Check your credentials.");
    else router.replace("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🚌</div>
          <h1 className="font-display font-semibold text-2xl">Campus Shuttle Tracker</h1>
          <p className="text-sm text-muted mt-1">Track every shuttle on campus, live.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-line rounded-card p-6">
          <InputField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@campus.edu"
          />
          <InputField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
          <PrimaryButton type="submit" loading={submitting} className="w-full">
            Log in
          </PrimaryButton>
        </form>

        <div className="mt-5 text-xs font-mono text-muted bg-teal-light/60 rounded-lg p-3 leading-relaxed">
          Demo accounts (password: password123)
          <br />
          Student: student@campus.edu
          <br />
          Driver: driver1@campus.edu
          <br />
          Admin: admin@campus.edu
        </div>

        <p className="text-center text-sm text-muted mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-teal font-semibold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
