
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import BuddyHeader from "@/components/buddy/BuddyHeader";
import BuddyFooter from "@/components/buddy/BuddyFooter";
import BuddyBottomNav from "@/components/buddy/BuddyBottomNav";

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

  if (isLoading || user?.role === "SUPER_ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="text-sm font-medium text-slate-500">
            Loading Buddy...
          </p>
        </div>
      </div>
    );
  }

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
