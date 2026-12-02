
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

  // Adjust this according to your actual /auth/me response structure.
  const user =
    data?.data?.user ||
    data?.user ||
    data?.data ||
    data ||
    null;

  const isUnauthorized = error?.response?.status === 401;

  useEffect(() => {
    if (isLoading) return;

    if (isUnauthorized || (!isError && !user)) {
      router.replace("/login");
    }
  }, [isLoading, isUnauthorized, isError, user, router]);

  const closeSidebar = () => setIsSidebarOpen(false);

  // Show loader while checking authentication.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm font-medium text-slate-500">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  // Prevent dashboard content from rendering for unauthenticated users.
  if (isUnauthorized || (!isError && !user)) {
    return null;
  }

  // Handle server or network errors separately.
  if (isError) {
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
