
"use client";

import { Menu, Bell, Search } from "lucide-react";

export default function DashboardHeader({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-40 flex h-18 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open dashboard navigation"
          aria-controls="dashboard-sidebar"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">
            My Dashboard
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            Manage your account and bookings
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Search"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
        >
          <Search size={20} />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
        >
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-blue-600 to-violet-600 text-sm font-bold text-white">
          U
        </div>
      </div>
    </header>
  );
}
