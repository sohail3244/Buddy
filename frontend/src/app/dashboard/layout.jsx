
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import DashboardHeader from "@/components/DashboardHeader";
import Sidebar from "@/components/Sidebar";
import { useCurrentUser } from "@/hooks/useAuth";

export default function DashboardLayout({ children }) {
  const router = useRouter();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const {
    data,
    isLoading,
    isError,
    error,
  } = useCurrentUser();

  const user =
    data?.data?.user ||
    data?.user ||
    data?.data ||
    null;

  const isUnauthorized = error?.response?.status === 401;

  useEffect(() => {
    if (isLoading) return;

    if (isUnauthorized) {
      router.replace("/login");
      return;
    }

    if (isError) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "CUSTOMER") {
      router.replace("/buddy");
      return;
    }

    if (user.role !== "SUPER_ADMIN") {
      router.replace("/login");
    }
  }, [isLoading, isError, isUnauthorized, user, router]);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  if (isLoading || isUnauthorized || !user || user.role !== "SUPER_ADMIN") {
    if (isError && !isUnauthorized) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="text-center">
            <h2 className="text-lg font-semibold text-slate-800">
              Unable to verify your account
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Please check your connection and try again.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="text-sm font-medium text-slate-500">
            Checking admin access...
          </p>
        </div>
      </div>
    );
  }

  if (isError) return null;

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      <div className="min-w-0 flex-1">
        <DashboardHeader
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
