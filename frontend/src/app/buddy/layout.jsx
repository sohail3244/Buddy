
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import BuddyHeader from "@/components/buddy/BuddyHeader";
import BuddyFooter from "@/components/buddy/BuddyFooter";
import BuddyBottomNav from "@/components/buddy/BuddyBottomNav";
import BuddyLoader from "@/components/buddy/BuddyLoader";

import { useCurrentUser } from "@/hooks/useAuth";

export default function BuddyLayout({ children }) {
  const router = useRouter();

  const {
    data,
    isLoading,
  } = useCurrentUser();

  const user =
    data?.data?.user ||
    data?.user ||
    data?.data ||
    null;

  useEffect(() => {
    if (isLoading) return;

    if (user?.role === "SUPER_ADMIN") {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  // ==========================================
  // CUSTOM BUDDY LOADER
  // ==========================================

  if (isLoading || user?.role === "SUPER_ADMIN") {
    return (
      <BuddyLoader
        message={
          user?.role === "SUPER_ADMIN"
            ? "Redirecting to dashboard..."
            : "Loading your experience..."
        }
      />
    );
  }

  // ==========================================
  // BUDDY LAYOUT
  // ==========================================

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">

      <BuddyHeader />

      <main className="w-full flex-1 pb-20 md:pb-0">
        {children}
      </main>

      <BuddyFooter />

      <BuddyBottomNav />

    </div>
  );
}
