"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InputField from "../../components/InputField";
import PrimaryButton from "../../components/PrimaryButton";
import { useAuth } from "../../context/AuthContext";

export default function SignupPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    const result = await register({ name, email, password, role });
    setSubmitting(false);
    if (!result.success) setError(result.error || "Signup failed.");
    else router.replace("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-display font-semibold text-2xl">Create account</h1>
          <p className="text-sm text-muted mt-1">Join your campus shuttle network</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-line rounded-card p-6">
          <InputField label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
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
            placeholder="At least 6 characters"
          />

          <span className="block text-xs font-semibold text-ink mb-2">I am a</span>
          <div className="flex gap-2 mb-5">
            {["student", "driver"].map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRole(r)}
                className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                  role === r ? "bg-teal text-white border-teal" : "border-line text-muted"
                }`}
              >
                {r === "student" ? "Student" : "Driver"}
              </button>
            ))}
          </div>

          {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
          <PrimaryButton type="submit" loading={submitting} className="w-full">
            Create account
          </PrimaryButton>
        </form>

        <p className="text-center text-sm text-muted mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-teal font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
