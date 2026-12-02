
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserRound,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { label: "Home", href: "/buddy" },
  { label: "Explore", href: "/companions" },
  { label: "Bookings", href: "/buddy/bookings" },
  { label: "Profile", href: "/buddy/profile" },
];

export default function BuddyHeader() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Mobile Header */}
        <div className="flex w-full items-center justify-between md:hidden">

          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowLeft size={22} />
          </button>

          <Link href="/buddy" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              B
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Buddy
            </span>
          </Link>

          <Link
            href="/buddy/profile"
            aria-label="My profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
          >
            <UserRound size={21} />
          </Link>
        </div>

        {/* Desktop Header */}
        <div className="hidden w-full items-center justify-between md:flex">

          <Link href="/buddy" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
              B
            </div>

            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Buddy
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/buddy/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-blue-200 hover:text-blue-600"
            aria-label="My profile"
          >
            <UserRound size={20} />
          </Link>
        </div>
      </div>

      {/* Optional Mobile Menu */}
      {menuOpen && (
        <div className="absolute left-0 top-full w-full border-t border-slate-100 bg-white p-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
