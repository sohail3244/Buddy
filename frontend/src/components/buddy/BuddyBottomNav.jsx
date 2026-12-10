
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Search,
  CalendarDays,
  UserRound,
  Heart,
  PhoneCallIcon,
} from "lucide-react";

const navigation = [
  {
    label: "Home",
    href: "/buddy",
    icon: House,
  },
  // {
  //   label: "Availability",
  //   href: "/buddy/availability",
  //   icon: Heart,
  // },
  {
    label: "Bookings",
    href: "/buddy/booking",
    icon: CalendarDays,
  },
  {
    label: "Connect",
    href: "/buddy/connect",
    icon: PhoneCallIcon,
  },
  {
    label: "Profile",
    href: "/buddy/profile",
    icon: UserRound,
  },
];

export default function BuddyBottomNav() {
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === "/buddy") {
      return pathname === "/buddy";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur-xl md:hidden">

      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pb-[env(safe-area-inset-bottom)] pt-2">

        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14.5 flex-col items-center justify-center gap-1 rounded-xl transition ${
                active
                  ? "text-blue-600"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 1.8}
                className={active ? "fill-blue-50" : ""}
              />

              <span
                className={`text-[10px] ${
                  active ? "font-bold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
