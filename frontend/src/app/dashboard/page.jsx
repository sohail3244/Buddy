
import {
  CalendarDays,
  Heart,
  Clock,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

const stats = [
  {
    title: "Total Bookings",
    value: "0",
    icon: CalendarDays,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Upcoming Bookings",
    value: "0",
    icon: Clock,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Favorite Companions",
    value: "0",
    icon: Heart,
    color: "bg-pink-50 text-pink-600",
  },
  {
    title: "Account Status",
    value: "Active",
    icon: UserRound,
    color: "bg-green-50 text-green-600",
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">

      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          Welcome back!
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Here's an overview of your account.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon size={23} />
                </div>

                <ArrowUpRight size={18} className="text-slate-300" />
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
                {stat.value}
              </h3>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900">
          Get Started
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Explore companions, manage your bookings and create your own
          companion profile.
        </p>
      </div>

    </div>
  );
}
