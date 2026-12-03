
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
} from "lucide-react";

import { useLogin } from "@/hooks/useAuth";
import apiClient from "@/lib/apiClient";

export default function LoginPage() {
  const router = useRouter();

  const {
    mutateAsync: login,
    isPending: isLoggingIn,
  } = useLogin();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      // Fetch the authenticated user's details.
      const { data } = await apiClient.get("/auth/me");

      const user =
        data?.data?.user ||
        data?.user ||
        data?.data;

      if (user?.role === "SUPER_ADMIN") {
        router.replace("/dashboard");
        return;
      }

      if (user?.role === "CUSTOMER") {
        router.replace("/buddy");
        return;
      }

      setError("Your account does not have a valid role.");
    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        "Invalid email or password. Please try again."
      );
    }
  };


  return (
    <main className="min-h-dvh w-full bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 px-0 py-0 sm:px-5 sm:py-5 lg:flex lg:items-center lg:justify-center">
      <div className="mx-auto grid min-h-dvh w-full max-w-6xl grid-cols-1 overflow-hidden border-0 bg-white shadow-xl shadow-slate-900/10 sm:min-h-[calc(100dvh-40px)] sm:rounded-2xl sm:border sm:border-white/30 lg:min-h-170 lg:grid-cols-[0.8fr_1.2fr] lg:rounded-3xl">

        {/* Left Side */}
        <div className="relative hidden overflow-hidden bg-linear-to-br from-blue-700 via-indigo-700 to-violet-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-40 border-white/10" />

          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border-50 border-white/10" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <Heart size={25} fill="white" />
              </div>

              <span className="text-2xl font-extrabold">
                Rental<span className="text-blue-200">GF</span>
                <span className="text-violet-200">BF</span>
              </span>
            </div>
          </div>

          <div className="relative z-10 my-16">
            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider">
              WELCOME BACK
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight xl:text-5xl">
              Good connections
              <br />
              start with
              <br />
              <span className="text-blue-200">good company.</span>
            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-blue-100">
              Sign in to discover meaningful companionship, explore profiles
              and manage your bookings in one place.
            </p>

            <div className="mt-10 flex flex-wrap gap-6">
              <div className="flex items-center gap-2 text-sm text-blue-100">
                <ShieldCheck size={19} />
                Safe environment
              </div>

              <div className="flex items-center gap-2 text-sm text-blue-100">
                <Users size={19} />
                Verified profiles
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-blue-200">
            A respectful, non-sexual companionship platform for adults 18+.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center px-5 py-5 sm:px-8 sm:py-7 lg:p-12 xl:p-14">
          <div className="w-full max-w-md">

            {/* Heading */}
            <div className="mb-5 text-center lg:mb-7 lg:text-left">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 lg:hidden">
                <Heart size={28} />
              </div>

              <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
                Welcome back
              </p>

              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Login to your account
              </h2>

              <p className="mt-3 text-sm text-slate-500">
                Enter your details to access your account.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    disabled={isLoggingIn}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={isLoggingIn}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                />
                Remember me
              </label>

              {/* API Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isLoggingIn ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Login to account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Register Link */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs text-slate-400">NEW HERE?</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <p className="text-center text-sm text-slate-600">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-blue-600 hover:text-violet-600"
              >
                Create account
              </Link>
            </p>

            {/* Terms */}
            <p className="mt-5 text-center text-xs leading-5 text-slate-400 sm:mt-7 sm:leading-6">
              By continuing, you agree to our{" "}
              <Link
                href="/terms"
                className="font-semibold text-slate-600 hover:text-blue-600"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-semibold text-slate-600 hover:text-blue-600"
              >
                Privacy Policy
              </Link>.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
