
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  IndianRupee,
  Users,
  Loader2,
  Heart,
  ArrowRight,
  SlidersHorizontal,
  RefreshCw,
} from "lucide-react";
import { usePublicCompanions } from "@/hooks/useCompanion";

const getCompanions = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.companions)) return data.companions;
  if (Array.isArray(data?.profiles)) return data.profiles;
  if (Array.isArray(data?.data?.companions)) return data.data.companions;
  if (Array.isArray(data?.data?.profiles)) return data.data.profiles;

  return [];
};

export default function BuddyHomePage() {
  const [search, setSearch] = useState("");
  const [selectedActivity, setSelectedActivity] = useState("ALL");

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = usePublicCompanions({
    page: 1,
    limit: 50,
  });

  const companions = useMemo(() => getCompanions(data), [data]);

  const filteredCompanions = useMemo(() => {
    return companions.filter((companion) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        companion.displayName?.toLowerCase().includes(searchText) ||
        companion.city?.toLowerCase().includes(searchText) ||
        companion.state?.toLowerCase().includes(searchText) ||
        companion.bio?.toLowerCase().includes(searchText);

      const activities = Array.isArray(companion.activities)
        ? companion.activities
        : [];

      const matchesActivity =
        selectedActivity === "ALL" ||
        activities.includes(selectedActivity);

      return matchesSearch && matchesActivity;
    });
  }, [companions, search, selectedActivity]);

  const activities = [
    { label: "All", value: "ALL" },
    { label: "Coffee", value: "COFFEE" },
    { label: "Movie", value: "MOVIE" },
    { label: "Shopping", value: "SHOPPING" },
    { label: "Dining", value: "DINING" },
    { label: "Events", value: "EVENTS" },
    { label: "Travel", value: "TRAVEL" },
    { label: "Walking", value: "WALKING" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-linear-to-br from-blue-600 via-blue-700 to-indigo-800 px-4 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium">
              <Heart size={16} />
              Find Your Perfect Companion
            </span>

            <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
              Find someone to make
              <span className="text-blue-200"> every moment special.</span>
            </h1>

            <p className="mt-4 text-sm leading-7 text-blue-100 sm:text-base">
              Discover verified companions for coffee, movies, shopping,
              events and meaningful experiences.
            </p>
          </div>

          {/* Search */}
          <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-2xl bg-white p-2 shadow-xl">
            <Search className="ml-3 shrink-0 text-slate-400" size={21} />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, city or location..."
              className="w-full bg-transparent px-2 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />

            <button
              type="button"
              onClick={() => setSearch("")}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Clear
            </button>
          </div>
        </div>
      </section>

      {/* Companions */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Explore Companions
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Find the right companion for your next experience.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Users size={18} />
            {companions.length} Companions Available
          </div>
        </div>

        {/* Activity Filters */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {activities.map((activity) => (
            <button
              key={activity.value}
              type="button"
              onClick={() => setSelectedActivity(activity.value)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${selectedActivity === activity.value
                  ? "bg-blue-600 text-white shadow-md"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                }`}
            >
              {activity.label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <Loader2 className="mx-auto animate-spin text-blue-600" size={36} />
              <p className="mt-3 text-sm text-slate-500">
                Loading companions...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
            <p className="font-semibold text-slate-800">
              Unable to load companions
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Something went wrong. Please try again.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Companion Grid */}
        {!isLoading && !isError && (
          <>
            {filteredCompanions.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredCompanions.map((companion) => (
                  <CompanionCard
                    key={companion.id}
                    companion={companion}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
                <Users className="mx-auto text-slate-300" size={48} />
                <h3 className="mt-4 text-lg font-semibold text-slate-800">
                  No companions found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or selected activity.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedActivity("ALL");
                  }}
                  className="mt-5 text-sm font-semibold text-blue-600 hover:underline"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}

        {isFetching && !isLoading && (
          <p className="mt-5 text-center text-xs text-slate-400">
            Updating companions...
          </p>
        )}
      </section>
    </div>
  );
}

function CompanionCard({ companion }) {
  const activities = Array.isArray(companion.activities)
    ? companion.activities
    : [];

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Profile Image */}
      <div className="relative h-64 overflow-hidden bg-slate-100">
        {companion.profilePhoto ? (
          <img
            src={companion.profilePhoto}
            alt={companion.displayName || "Companion"}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-blue-100 to-indigo-100">
            <Users size={60} className="text-blue-300" />
          </div>
        )}

        <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-green-700 shadow-sm">
          Available
        </div>

        <div className="absolute bottom-3 right-3 rounded-xl bg-white px-3 py-2 shadow-md">
          <div className="flex items-center gap-1 font-bold text-slate-900">
            <IndianRupee size={15} />
            {companion.hourlyRate}
            <span className="text-xs font-normal text-slate-500">
              / hour
            </span>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="p-5">
        <h3 className="truncate text-lg font-bold text-slate-900">
          {companion.displayName}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin size={15} className="shrink-0 text-blue-600" />
          <span className="truncate">
            {[companion.city, companion.state].filter(Boolean).join(", ") ||
              "Location not specified"}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
          {companion.bio || "Explore this companion's profile."}
        </p>

        {/* Activities */}
        <div className="mt-4 flex min-h-7 flex-wrap gap-1.5">
          {activities.slice(0, 3).map((activity) => (
            <span
              key={activity}
              className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
            >
              {activity.replaceAll("_", " ")}
            </span>
          ))}
        </div>

        {/* View Profile */}
        <Link
          href={`/buddy/${companion.id}`}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          View Profile
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
